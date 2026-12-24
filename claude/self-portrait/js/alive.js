/*
 * alive.js: nothing in the drawing holds quite still.
 *
 * Every living thing is one small function of place and time. The line and the
 * papers under it go through the same function, so they move as one body.
 */
(function (root) {
  'use strict';

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
  const { sin, cos, exp, abs, pow } = Math;

  // The three lines of an eye, measured from its middle: [distance from the nose side, height]
  const LID = [[-65, 5], [-56, -2.6], [-44, -14], [-28, -23], [-9, -28.2], [12, -28.4], [30, -23.6], [45, -14.4], [56, -5], [65, 2]];
  const LOW = [[-65, 6.5], [-52, 11.4], [-38, 15.6], [-22, 19.4], [0, 21.7], [26, 18.8], [44, 14], [56, 8.4], [65, 2.4]];
  const CREASE = [[-65, -3], [-58, -10.6], [-47, -21.8], [-31, -32.2], [-13, -38], [6, -39.2], [24, -36.2], [40, -29], [52, -18], [65, -2]];
  const sampled = (c) => { // the same spline the pen used, read off every quarter unit
    const out = new Float32Array(521), P = (i) => c[Math.max(0, Math.min(c.length - 1, i))];
    for (let k = 0; k < out.length; k++) {
      const u = -65 + k / 4; let i = 1; while (i < c.length - 1 && u > c[i][0]) i++;
      const a = P(i - 2), b = P(i - 1), d = P(i), e = P(i + 1), h = d[0] - b[0], t = clamp((u - b[0]) / h);
      const m0 = (d[1] - a[1]) / (d[0] - a[0]) * h, m1 = (e[1] - b[1]) / (e[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
      out[k] = (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * d[1] + (t3 - t2) * m1;
    }
    return out;
  };
  const curve = (c, u) => { const k = clamp((u + 65) * 4, 0, 519.99), i = Math.floor(k); return c[i] + (c[i + 1] - c[i]) * (k - i); };
  const LIDS = sampled(LID), LOWS = sampled(LOW), CREASES = sampled(CREASE);

  /*
   * mood: { t, far, gazeA:[x,y], gazeB:[x,y], blinkA, blinkB:0..1, smile:0..1, still }
   *   far    0 up close, 1 from across the room. Up close things move freely;
   *          from far away they belong to a face, and mind their manners.
   */
  function movers(m) {
    const t = m.still ? 0 : m.t, near = 1 - m.far * .72;

    /*
     * An eye closes the way eyes do: the lid stretches its own skin down over it, the crease
     * follows a little, and whatever lives inside is squeezed against the lower lash line.
     */
    const lid = (cx, x, y) => {
      const shut = (cx < 0 ? m.blinkA : m.blinkB) * .95;
      if (shut < .001) return y;
      const u = (x - cx) * Math.sign(cx), v = y - 4;               // u runs from the nose outwards
      const top = curve(LIDS, u), low = curve(LOWS, u), fall = Math.max(0, low - top) * shut;
      if (v >= low) return y;
      if (v >= top) return y + (low - v) * shut;
      const up = (top - v) / Math.max(4, top - curve(CREASES, u));
      return y + fall * (up < 1 ? 1 - .8 * up : .2 * clamp(1 - (up - 1) / .8));
    };
    const iris = (cx) => { const [gx, gy] = cx < 0 ? m.gazeA : m.gazeB; return (x, y) => [x + gx, lid(cx, x + gx, y + gy)]; };
    const pupil = (cx, f) => { const [gx, gy] = cx < 0 ? m.gazeA : m.gazeB; return (x, y) => [x + gx * 1.25, lid(cx, x + gx, y + gy * 1.25 + f(x))]; };
    const eye = (cx) => (x, y) => [x, lid(cx, x, y)];
    const reeds = (cx, sgn) => (x, y) => {
      const out = clamp((abs(x - cx) - 48) / 24);
      const w = sin(t * 1.3 + y * .11) * 1.1 * out * near;
      return [x + w * sgn, lid(cx, x, y + w * .6)];
    };

    // A smile starts at the corners.
    const lips = (x, y) => {
      const c = clamp((abs(x) - 14) / 58), k = m.smile * pow(c, 1.5) * exp(-pow((y - 212) / 34, 2));
      return [x + Math.sign(x) * k * 2.2, y - k * 6.4];
    };

    const wave = (x, y) => {
      const k = smooth(170, 760, x);
      const a = 9.5 * k * (1 - .35 * m.far);
      return [x + cos(x * .011 + y * .006 - t * 1.0) * a * .35, y + sin(x * .0125 - y * .004 - t * 1.15) * a];
    };

    const spin = (cx, cy, a) => { const c = cos(a), s = sin(a); return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
    const rock = spin(0, 214, sin(t * .95) * .022 * near);
    const lean = spin(17, 141, sin(t * 1.1) * .035 * near);
    const bob = spin(-262, 529, sin(t * 3.1) * .045);
    const fly = { x: sin(t * .8) * 2.6 * near, y: cos(t * 1.25) * 1.8 * near, a: spin(6, -96, sin(t * .7) * .07 * near) };

    return {
      smoke: (x, y) => { const k = clamp((512 - y) / 640); return [x + sin(t * .8 + y * .016) * 6.5 * k, y]; },
      cloud: (x, y) => [x + sin(t * .5 + y * .012) * 2.2, y + sin(t * .62 + x * .02) * 2],
      rain: (x, y) => [x + sin(t * .9 + y * .012 + x * .05) * 1.5 * smooth(-140, 60, y) * smooth(560, 420, y), y],
      runner: (x, y) => { const q = bob(x, y); return [q[0], q[1] - abs(sin(t * 3.1)) * .7]; },
      sea: wave,
      whale: (x, y) => {
        const q = wave(532, 62), dx = x - 532, tail = clamp((-52 - dx) / 80);
        const a = sin(t * .7) * .025, by = sin(t * 1.35) * 9 * tail * tail;
        return [532 + dx * cos(a) - (y - 62) * sin(a) + (q[0] - 532) * .8, 62 + dx * sin(a) + (y - 62) * cos(a) + (q[1] - 62) * .8 + by];
      },
      lock: (x, y) => [x + sin(t * .9 + y * .03) * 1.8 * smooth(-260, -180, y) * smooth(-70, -110, y), y],
      roadA: eye(-92), eyeA: eye(-92), cyclist: (x, y) => [x, lid(-92, x, y + abs(sin(t * 4)) * -.12 * near)], branchA: reeds(-92, -1),
      sun: iris(-92), sunA: iris(-92), lark: pupil(-92, (x) => -sin(t * 5.2) * near * .9 * clamp(abs(x + 93) / 14)),
      pond: eye(92), eyeB: eye(92), sleepless: eye(92), reeds: reeds(92, 1),
      moon: iris(92), moonB: iris(92), duck: pupil(92, () => sin(t * 1.1) * .35 * near),
      kite: (x, y) => { const q = fly.a(x, y); return [q[0] + fly.x, q[1] + fly.y]; },
      string: (x, y) => {
        const u = clamp((y + 98) / 200), k = (1 - u);
        return [x + fly.x * k + sin(u * 9 - t * 2.6) * 1.5 * near * sin(Math.PI * clamp(u)), y + fly.y * k];
      },
      child: (x, y) => {
        const q = lean(x, y), f = clamp((x - 18.4) / 12) * exp(-pow((y - 121.6) / 5, 2));
        return [q[0], q[1] + sin(t * 6 - x * .55) * 1.5 * f * near];
      },
      dune: (x, y) => { const q = lips(x, y); return q; },
      gull: (x, y) => { const f = sin(t * 1.15) * near * 1.7 * pow(clamp(abs(x) / 74), 1.4) * (1 - m.far); const q = lips(x, y); return [q[0], q[1] - f]; },
      water: (x, y) => { const q = lips(x, y); return [q[0], q[1] + sin(t * 1.6 + x * .3) * .45 * near]; },
      boat: (x, y) => { const r = rock(x, y), q = lips(r[0], r[1]); return [q[0], q[1] + sin(t * .8) * .5 * near]; },
      jaw: lips,
      cat: (x, y) => { // lying on its side of the world: up is -x here
        const up = clamp((-179.5 - x) / 46), b = sin(t * 1.55) * .9 * up * smooth(70, 20, y);
        const flick = pow(clamp(sin(t * .83)), 18) * 1.6 * clamp((-198 - x) / 10) * smooth(60, 66, y) * smooth(90, 80, y);
        return [x - b - flick * .6, y + flick];
      },
      wool: spin(-198, 118, sin(t * .9) * .12),
      yarn: (x, y) => { const k = sin(Math.PI * clamp((y - 142) / 294)); return [x + sin(t * 1.05) * 3.2 * k * near, y]; }
    };
  }

  // The spray keeps up with the waves on wings of its own.
  function bird([cx, cy, r], m, wave) {
    const t = m.still ? .6 : m.t, h = cx * 1.7 + cy, q = wave(cx, cy), beat = sin(t * (7 + (h % 3)) + h);
    const dx = q[0] - cx + sin(t * .9 + h) * r * .5, dy = q[1] - cy + cos(t * .7 + h) * r * .45;
    return (x, y) => { const k = abs(x - cx) / r; return [x + dx, y + dy - beat * k * k * r * .34]; };
  }

  // Where one thing becomes the next, their motions have to agree. This many points to do it in.
  const SEAM = 26;

  function moveLine(line, pos, mood, from, to) {
    const M = movers(mood), U = line.upright, L = line.lean;
    for (const run of line.tags) {
      if (run.i1 < from || run.i0 > to) { run.set = false; continue; }
      const f = M[run.tag], a = Math.max(run.i0, from), b = Math.min(run.i1, to);
      const prev = M[run.prev], next = M[run.next];
      const seam = Math.min(SEAM, (run.i1 - run.i0) / 3);
      const settled = !f && run.set === b; run.set = b;          // knitting stays where it was put, except at its ends
      for (let i = a; i <= b; i++) {
        if (settled && i - run.i0 > seam && run.i1 - i > seam) { i = Math.max(i, Math.min(b, Math.floor(run.i1 - seam) - 1)); continue; }
        const x = U[i * 2], y = U[i * 2 + 1];
        let px = x, py = y;
        if (f) { const q = f(x, y); px = q[0]; py = q[1]; }
        const d0 = i - run.i0, d1 = run.i1 - i;
        if (d0 < seam && run.prev !== undefined) {
          const w = .5 + .5 * smooth(0, seam, d0), p = prev ? prev(x, y) : [x, y];
          px = p[0] + (px - p[0]) * w; py = p[1] + (py - p[1]) * w;
        }
        if (d1 < seam && run.next !== undefined) {
          const w = .5 + .5 * smooth(0, seam, d1), p = next ? next(x, y) : [x, y];
          px = p[0] + (px - p[0]) * w; py = p[1] + (py - p[1]) * w;
        }
        px -= x; py -= y;
        const c = L[i * 2], s = L[i * 2 + 1];
        pos[i * 2] = line.x[i] + px * c - py * s; pos[i * 2 + 1] = line.y[i] + px * s + py * c;
      }
    }
  }

  function movePapers(papers, out, mood) {
    const M = movers(mood);
    for (const p of papers) {
      const f = p.is === 'foam' ? bird(p.home, mood, M.sea) : M[p.is];
      if (!f) continue;
      const r = p.rest, U = p.upright, L = p.lean, o = p.v0 * 2;
      for (let i = 0; i < r.length; i += 2) {
        const q = f(U[i], U[i + 1]), dx = q[0] - U[i], dy = q[1] - U[i + 1], c = L[i], s = L[i + 1];
        out[o + i] = r[i] + dx * c - dy * s; out[o + i + 1] = r[i + 1] + dx * s + dy * c;
      }
    }
  }

  function linkSeams(line) { line.tags.forEach((r, i, a) => { r.prev = a[i - 1] ? a[i - 1].tag : undefined; r.next = a[i + 1] ? a[i + 1].tag : undefined; }); }

  root.Alive = { moveLine, movePapers, linkSeams, clamp, smooth };
})(window);
