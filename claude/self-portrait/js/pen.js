/*
 * pen.js: a pen that is never lifted, and a pair of scissors.
 *
 * Pen      collects knots in any local frame and turns them into ONE polyline.
 * Scissors collects knots the same way and turns them into a closed, triangulated piece of paper.
 *
 * Every scene is drawn in its own comfortable 1920x1080 "screen" space and then
 * set down, small, somewhere on the portrait. frame(cx, cy, zoom, turn) does the setting down.
 */
(function (root) {
  'use strict';

  const RAD = Math.PI / 180;

  // The head leans a little. Everything is drawn (and moves) upright, and is bent afterwards, line and paper alike.
  const LEAN = { x: 0, y: 452, angle: -3.2 * RAD, from: 470, to: 250 };
  function lean(x, y) {
    let k = (LEAN.from - y) / (LEAN.from - LEAN.to);
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    const a = LEAN.angle * k * k * (3 - 2 * k);
    const c = Math.cos(a), s = Math.sin(a), dx = x - LEAN.x, dy = y - LEAN.y;
    return [LEAN.x + dx * c - dy * s, LEAN.y + dx * s + dy * c, a];
  }

  // Centripetal Catmull-Rom between b and c.
  function catmull(a, b, c, d, u, out) {
    const t0 = 0;
    const t1 = t0 + Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)) || 1e-4;
    const t2 = t1 + (Math.sqrt(Math.hypot(c.x - b.x, c.y - b.y)) || 1e-4);
    const t3 = t2 + (Math.sqrt(Math.hypot(d.x - c.x, d.y - c.y)) || 1e-4);
    const t = t1 + (t2 - t1) * u;
    const L = (p, q, ta, tb) => (tb - ta < 1e-9 ? q : p + (q - p) * ((t - ta) / (tb - ta)));
    for (const k of ['x', 'y']) {
      const A1 = L(a[k], b[k], t0, t1), A2 = L(b[k], c[k], t1, t2), A3 = L(c[k], d[k], t2, t3);
      const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      out[k] = L(B1, B2, t1, t2);
    }
    return out;
  }

  const mirror = (p, q) => ({ x: 2 * p.x - q.x, y: 2 * p.y - q.y });

  class Hand {
    constructor() {
      this.knots = [];
      this.m = [1, 0, 0, 1, 0, 0];
      this.zoom = 1;
      this.fine = 1;
      this.bold = 1;
      this.quiet = 1;
      this.tag = null;
    }
    /** Work directly in portrait units. */
    world() { this.m = [1, 0, 0, 1, 0, 0]; this.zoom = 1; return this; }
    /** Work in a scene: (0,0) is the middle of a 1920x1080 screen looking at (cx,cy). */
    frame(cx, cy, zoom, turn = 0, flip = 1) {
      const k = 1 / zoom, c = Math.cos(turn * RAD) * k, s = Math.sin(turn * RAD) * k;
      this.m = [c * flip, s * flip, -s, c, cx, cy];
      this.zoom = zoom;
      return this;
    }
    put(x, y, corner) {
      const m = this.m;
      this.knots.push({
        x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5],
        corner: !!corner, fine: this.fine, bold: this.bold, quiet: this.quiet, tag: this.tag, zoom: this.zoom
      });
      return this;
    }
    /** Smooth knots: s(x,y, x,y, ...) */
    s(...v) { for (let i = 0; i < v.length; i += 2) this.put(v[i], v[i + 1], false); return this; }
    /** Corners: the pen changes its mind here. */
    c(...v) { for (let i = 0; i < v.length; i += 2) this.put(v[i], v[i + 1], true); return this; }
    /** Elliptical arc, degrees, any direction, optional spiral via r1. */
    arc(cx, cy, rx, ry, a0, a1, { step = 24, tilt = 0, k1 = 1, open = false } = {}) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step)), ct = Math.cos(tilt * RAD), st = Math.sin(tilt * RAD);
      for (let i = open ? 1 : 0; i <= n; i++) {
        const u = i / n, a = (a0 + (a1 - a0) * u) * RAD, k = 1 + (k1 - 1) * u;
        const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
        this.put(cx + x * ct - y * st, cy + x * st + y * ct, false);
      }
      return this;
    }
    /** Pressure: how heavy the mark is up close, how heavy from across the room, and how much it speaks up there. */
    w(fine, bold = fine, quiet = 1) { this.fine = fine; this.bold = bold; this.quiet = quiet; return this; }
    /** Everything from here belongs to a named, living thing. */
    is(tag) { this.tag = tag; return this; }

    /** Knots -> dense points. spacing is measured in scene pixels. */
    trace(spacing, closed, unit = 5) {
      const K = this.knots, n = K.length, out = [], tmp = { x: 0, y: 0 };
      const at = (i) => (closed ? K[(i + n) % n] : K[i]);
      const last = closed ? n : n - 1;
      const index = new Array(n);
      for (let i = 0; i < last; i++) {
        const b = at(i), c = at(i + 1);
        let a = at(i - 1), d = at(i + 2);
        if (!a || b.corner) a = mirror(b, c);
        if (!d || c.corner) d = mirror(c, b);
        index[i] = out.length;
        const len = Math.hypot(c.x - b.x, c.y - b.y);
        const z = Math.max(b.zoom, c.zoom) === 1 ? unit : Math.max(b.zoom, c.zoom);   // unscaled frames are seen close up too
        const steps = closed && b.corner && c.corner && len * z > 900 ? 1 : Math.max(1, Math.ceil((len * z) / spacing));
        for (let j = 0; j < steps; j++) {
          const u = j / steps;
          catmull(a, b, c, d, u, tmp);
          out.push({
            x: tmp.x, y: tmp.y, tag: b.tag,
            fine: b.fine + (c.fine - b.fine) * u, bold: b.bold + (c.bold - b.bold) * u, quiet: b.quiet + (c.quiet - b.quiet) * u
          });
        }
      }
      if (!closed) {
        const e = K[n - 1];
        index[n - 1] = out.length;
        out.push({ x: e.x, y: e.y, tag: e.tag, fine: e.fine, bold: e.bold, quiet: e.quiet });
      }
      return { points: out, index };
    }
  }

  class Pen extends Hand {
    constructor() { super(); this.marks = {}; }
    /** Remember this place, so the film can say "be here at that beat". */
    mark(name) { this.marks[name] = this.knots.length - 1; return this; }
    last() { const k = this.knots[this.knots.length - 1]; return [k.x, k.y]; }

    finish() {
      const { points, index } = this.trace(5, false);
      const n = points.length;
      const line = {
        n, x: new Float32Array(n), y: new Float32Array(n), s: new Float32Array(n),
        upright: new Float32Array(n * 2), lean: new Float32Array(n * 2),
        fine: new Float32Array(n), bold: new Float32Array(n), quiet: new Float32Array(n), effort: new Float32Array(n),
        marks: {}, tags: []
      };
      let run = null;
      for (let i = 0; i < n; i++) {
        const p = points[i], q = lean(p.x, p.y);
        line.x[i] = q[0]; line.y[i] = q[1];
        line.upright[i * 2] = p.x; line.upright[i * 2 + 1] = p.y; line.lean[i * 2] = Math.cos(q[2]); line.lean[i * 2 + 1] = Math.sin(q[2]);
        line.fine[i] = p.fine; line.bold[i] = p.bold; line.quiet[i] = p.quiet;
        if (i) line.s[i] = line.s[i - 1] + Math.hypot(line.x[i] - line.x[i - 1], line.y[i] - line.y[i - 1]);
        if (!run || run.tag !== p.tag) { run = { tag: p.tag, i0: i, i1: i }; line.tags.push(run); }
        run.i1 = i;
      }
      for (const k in this.marks) line.marks[k] = index[this.marks[k]];
      line.marks.start = 0; line.marks.end = n - 1;

      /*
       * Hands slow down in curves. For real handwriting, speed goes with radius^(1/3):
       * the "two-thirds power law". effort is the time that hand would need, so moving
       * evenly through effort makes the line look drawn and not plotted.
       */
      for (let i = 1; i < n - 1; i++) {
        const ax = line.x[i] - line.x[i - 1], ay = line.y[i] - line.y[i - 1];
        const bx = line.x[i + 1] - line.x[i], by = line.y[i + 1] - line.y[i];
        const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
        const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
        const kappa = turn / Math.max(1e-4, (la + lb) * 0.5);
        line.effort[i] = line.effort[i - 1] + la * Math.cbrt(Math.min(kappa, 3) + 0.012);
      }
      line.effort[n - 1] = line.effort[n - 2] + 0.01;
      return line;
    }
  }

  function area(p) {
    let a = 0;
    for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) a += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1];
    return a / 2;
  }

  /** Ear clipping. Small and honest; our papers have a few hundred points at most. */
  function triangulate(p) {
    const n = p.length / 2, idx = [], tri = [];
    if (area(p) > 0) for (let i = 0; i < n; i++) idx.push(i); else for (let i = n - 1; i >= 0; i--) idx.push(i);
    const X = (i) => p[i * 2], Y = (i) => p[i * 2 + 1];
    const cross = (a, b, c) => (X(b) - X(a)) * (Y(c) - Y(a)) - (Y(b) - Y(a)) * (X(c) - X(a));
    let guard = 0;
    while (idx.length > 3 && guard++ < 20000) {
      let cut = false;
      for (let i = 0; i < idx.length; i++) {
        const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
        if (cross(a, b, c) <= 1e-9) continue;
        let ear = true;
        for (const q of idx) {
          if (q === a || q === b || q === c) continue;
          if (cross(a, b, q) >= -1e-9 && cross(b, c, q) >= -1e-9 && cross(c, a, q) >= -1e-9) { ear = false; break; }
        }
        if (!ear) continue;
        tri.push(a, b, c); idx.splice(i, 1); cut = true; break;
      }
      if (!cut) { idx.splice(0, 1); }
    }
    if (idx.length === 3) tri.push(idx[0], idx[1], idx[2]);
    return new Uint16Array(tri);
  }

  /** Papers that open and close like eyes are cut in upright slices, so each slice can fold flat. */
  function slice(p) {
    const n = p.length / 2; let a = 0, b = 0;
    for (let i = 1; i < n; i++) { if (p[i * 2] < p[a * 2]) a = i; if (p[i * 2] > p[b * 2]) b = i; }
    const one = [], two = [], tri = [];
    for (let i = a; ; i = (i + 1) % n) { one.push(i); if (i === b) break; }
    for (let i = a; ; i = (i + n - 1) % n) { two.push(i); if (i === b) break; }
    let i = 0, j = 0;
    while (i < one.length - 1 || j < two.length - 1) {
      const onward = j >= two.length - 1 || (i < one.length - 1 && p[one[i + 1] * 2] <= p[two[j + 1] * 2]);
      if (onward) { tri.push(one[i], one[i + 1], two[j]); i++; } else { tri.push(two[j], two[j + 1], one[i]); j++; }
    }
    return new Uint16Array(tri);
  }

  class Scissors extends Hand {
    constructor(color, opts) { super(); this.color = color; this.opts = opts || {}; }
    finish() {
      const { points } = this.trace(10, true, this.opts.flat ? .5 : 4.6);
      const p = new Float32Array(points.length * 2), up = new Float32Array(p.length), ln = new Float32Array(p.length);
      let cx = 0, cy = 0;
      points.forEach((q, i) => {
        const w = this.opts.flat ? [q.x, q.y, 0] : lean(q.x, q.y);
        up[i * 2] = q.x; up[i * 2 + 1] = q.y; ln[i * 2] = Math.cos(w[2]); ln[i * 2 + 1] = Math.sin(w[2]);
        p[i * 2] = w[0]; p[i * 2 + 1] = w[1]; cx += w[0]; cy += w[1];
      });
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
      return { ...this.opts, color: this.color, rest: p, upright: up, lean: ln, tri: this.opts.sliced ? slice(up) : triangulate(p), cx: cx / points.length, cy: cy / points.length, box: [x0, y0, x1, y1] };
    }
  }

  root.Pencil = { Pen, Scissors, lean, RAD };
})(window);
