/*
 * pattern.js: weave structure and silk damask motif for Flowers and Leaves.
 * Pure JS (no DOM/canvas), 144 warp threads × 276 weft rows, 4×4 supersampled mask.
 */
(function (root) {
  'use strict';

  const W = 144;
  const H = 276;
  const FIELD = { x0: 4, y0: 52, w: 136, h: 216 };
  const FW = FIELD.w;
  const FH = FIELD.h;
  const CX = FW / 2; // 68

  const mod = (a, n) => ((a % n) + n) % n;
  const RAD = Math.PI / 180;

  /* --------------------------------------------------- geometry primitives */

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function makePolylineMask(pts, width) {
    const half = width * 0.5;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    minX -= half + 1; maxX += half + 1;
    minY -= half + 1; maxY += half + 1;
    return function (x, y) {
      if (x < minX || x > maxX || y < minY || y > maxY) return false;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (distToSegment(x, y, a[0], a[1], b[0], b[1]) <= half) return true;
      }
      return false;
    };
  }

  function disc(cx, cy, r) {
    const r2 = r * r;
    return (x, y) => {
      const dx = x - cx, dy = y - cy;
      return dx * dx + dy * dy <= r2;
    };
  }

  function ring(cx, cy, r0, r1) {
    const r02 = r0 * r0, r12 = r1 * r1;
    return (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d2 = dx * dx + dy * dy;
      return d2 >= r02 && d2 <= r12;
    };
  }

  function polarRosette(cx, cy, R, fn) {
    return (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R * 1.05) return false;
      const theta = Math.atan2(dy, dx);
      return r <= R * fn(theta);
    };
  }

  function radialVeins(cx, cy, count, r0, r1, width, offsetDeg) {
    const half = width * 0.5;
    const off = (offsetDeg || 0) * RAD;
    const segs = [];
    for (let k = 0; k < count; k++) {
      const a = off + (k * Math.PI * 2) / count;
      segs.push([
        cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
        cx + Math.cos(a) * r1, cy + Math.sin(a) * r1
      ]);
    }
    return (x, y) => {
      const r = Math.hypot(x - cx, y - cy);
      if (r < r0 - half || r > r1 + half) return false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (distToSegment(x, y, s[0], s[1], s[2], s[3]) <= half) return true;
      }
      return false;
    };
  }

  function strokeBezier(p0, p1, p2, p3, width, steps) {
    const n = steps || 48;
    const pts = new Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const mt = 1 - t;
      const a = mt * mt * mt;
      const b = 3 * mt * mt * t;
      const c = 3 * mt * t * t;
      const d = t * t * t;
      pts[i] = [
        a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
        a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]
      ];
    }
    return makePolylineMask(pts, width);
  }

  function spiral(cx, cy, r0, r1, turns, startDeg, dir, width) {
    const n = Math.max(48, Math.round(turns * 56));
    const start = startDeg * RAD;
    const pts = new Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = r0 + (r1 - r0) * t;
      const a = start + dir * turns * Math.PI * 2 * t;
      pts[i] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    return makePolylineMask(pts, width);
  }

  function leafShape(bx, by, angleDeg, len, wid, bend) {
    const ang = angleDeg * RAD;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bAmt = bend || 0;
    const pad = Math.max(len, wid) + Math.abs(bAmt) + 4;
    return (x, y) => {
      if (Math.abs(x - bx) > pad || Math.abs(y - by) > pad) return false;
      const dx = x - bx, dy = y - by;
      const u = dx * ca + dy * sa;
      if (u < 0 || u > len) return false;
      const t = u / len;
      const v = -dx * sa + dy * ca - bAmt * t * (1 - t) * 4;
      const halfW = (wid * 0.5) * Math.sin(Math.PI * Math.pow(t, 0.8));
      return Math.abs(v) <= halfW;
    };
  }

  function leafMidrib(bx, by, angleDeg, len, bend, width) {
    const ang = angleDeg * RAD;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bAmt = bend || 0;
    const half = (width || 1.8) * 0.5;
    const pad = len + Math.abs(bAmt) + 4;
    return (x, y) => {
      if (Math.abs(x - bx) > pad || Math.abs(y - by) > pad) return false;
      const dx = x - bx, dy = y - by;
      const u = dx * ca + dy * sa;
      if (u < len * 0.14 || u > len * 0.78) return false;
      const t = u / len;
      const v = -dx * sa + dy * ca - bAmt * t * (1 - t) * 4;
      return Math.abs(v) <= half;
    };
  }

  /* --------------------------------------------------- damask composition */

  function buildOps() {
    const ops = [];
    const add = (fn) => ops.push({ op: 'add', fn });
    const cut = (fn) => ops.push({ op: 'cut', fn });
    const mirX = (x) => FW - x;
    const mirP = (p) => [FW - p[0], p[1]];

    function pairBezier(p0, p1, p2, p3, width) {
      add(strokeBezier(p0, p1, p2, p3, width));
      add(strokeBezier(mirP(p0), mirP(p1), mirP(p2), mirP(p3), width));
    }

    function pairLeaf(bx, by, angleDeg, len, wid, bend, ribW) {
      const b = bend || 0;
      const rw = ribW == null ? 1.9 : ribW;
      add(leafShape(bx, by, angleDeg, len, wid, b));
      add(leafShape(mirX(bx), by, 180 - angleDeg, len, wid, -b));
      if (rw > 0) {
        cut(leafMidrib(bx, by, angleDeg, len, b, rw));
        cut(leafMidrib(mirX(bx), by, 180 - angleDeg, len, -b, rw));
      }
    }

    function pairSpiral(cx, cy, r0, r1, turns, startDeg, dir, width) {
      add(spiral(cx, cy, r0, r1, turns, startDeg, dir, width));
      add(spiral(mirX(cx), cy, r0, r1, turns, 180 - startDeg, -dir, width));
    }

    function pairRosette(cx, cy, R, fn, cutRing, petalCount, veinRange) {
      add(polarRosette(cx, cy, R, fn));
      add(polarRosette(mirX(cx), cy, R, (t) => fn(Math.PI - t)));
      if (cutRing) {
        cut(ring(cx, cy, cutRing[0], cutRing[1]));
        cut(ring(mirX(cx), cy, cutRing[0], cutRing[1]));
      }
      if (petalCount && veinRange) {
        cut(radialVeins(cx, cy, petalCount, veinRange[0], veinRange[1], 2.0, 90));
        cut(radialVeins(mirX(cx), cy, petalCount, veinRange[0], veinRange[1], 2.0, 90));
      }
    }

    // 1. Central great rosette at (68, 124) — bold Renaissance medallion
    add(polarRosette(CX, 124, 34.5, (t) => 0.72 + 0.28 * Math.pow(Math.abs(Math.cos(4 * t)), 0.62)));
    cut(ring(CX, 124, 22.0, 24.4));
    add(polarRosette(CX, 124, 21.8, (t) => 0.72 + 0.28 * Math.pow(Math.abs(Math.sin(4 * t)), 0.62)));
    cut(ring(CX, 124, 11.2, 13.5));
    add(polarRosette(CX, 124, 10.6, (t) => 0.80 + 0.20 * Math.abs(Math.cos(4 * t))));
    cut(radialVeins(CX, 124, 8, 24.4, 31.0, 2.2, 22.5));
    cut(disc(CX, 124, 3.0));

    // 2. Medium rosette below (68, 46) and crown rosette above (68, 194)
    add(polarRosette(CX, 46, 20.0, (t) => 0.68 + 0.32 * Math.pow(Math.abs(Math.sin(3 * t)), 0.65)));
    cut(ring(CX, 46, 9.2, 11.5));
    add(disc(CX, 46, 7.6));
    cut(radialVeins(CX, 46, 6, 11.5, 17.5, 2.1, 0));
    cut(disc(CX, 46, 2.2));

    add(polarRosette(CX, 194, 14.5, (t) => 0.66 + 0.34 * Math.pow(Math.abs(Math.sin(3 * t)), 0.65)));
    cut(ring(CX, 194, 5.8, 8.0));
    add(disc(CX, 194, 4.6));
    cut(radialVeins(CX, 194, 6, 8.0, 12.6, 2.0, 0));

    // 3. Ogee frame around the great rosette (lush damask arch, symmetric)
    pairBezier([CX, 66], [62, 74], [24, 84], [21, 124], 4.8);
    pairBezier([21, 124], [18, 156], [42, 171], [CX, 179], 4.8);
    // Inner delicate bead pearls on the cardinal points of the ogee arch
    add(disc(CX, 77, 2.6));
    add(disc(CX, 169, 2.6));

    // 4. Lush acanthus leaves flanking the outside of the ogee (keeping inside airy)
    pairLeaf(42, 75, 208, 26, 11.6, -2.6, 2.1);
    pairLeaf(21, 102, 184, 21, 10.6, 1.8, 2.0);
    pairLeaf(22, 125, 178, 16, 8.4, 0.0, 1.9);
    pairLeaf(23, 147, 152, 22, 10.8, -1.8, 2.0);
    pairLeaf(44, 170, 124, 20, 9.6, 1.4, 2.0);
    // Small secondary buds tucked between the flanking leaves
    pairLeaf(28, 88, 164, 12, 6.2, 0.8, 0);
    pairLeaf(33, 161, 134, 12, 6.0, -0.6, 0);

    // 5. Lower stem, calyx, & sweeping basal fronds
    add(strokeBezier([CX, 6], [CX, 14], [CX, 22], [CX, 29], 4.4));
    pairLeaf(CX - 1.5, 21, 194, 38, 13.8, -3.5, 2.3);
    pairLeaf(CX - 2.0, 11, 202, 26, 11.0, 2.2, 2.0);
    pairLeaf(CX - 2.0, 30, 168, 20, 8.8, -1.4, 0);
    // Cradling leaves between lower rosette and ogee waist
    pairLeaf(52, 54, 150, 22, 10.0, -1.4, 2.0);
    pairLeaf(48, 40, 204, 18, 8.6, 1.4, 0);

    // 6. Upper stem, crown buds & mirrored spiral tendrils
    add(strokeBezier([CX, 179], [CX, 181], [CX, 183], [CX, 185], 4.0));
    pairSpiral(43, 196, 13.8, 3.0, 1.32, 26, 1, 3.4);
    pairLeaf(31, 186, 156, 17, 8.2, -1.2, 1.9);
    pairLeaf(56, 206, 126, 14, 6.8, 0.8, 0);
    // Delicate top finial bud above crown rosette
    add(leafShape(CX, 207, 90, 8, 5.2, 0));

    // 7. Corner 5-petal flowers (lower & upper) with mirror-exact petals
    const fivePetal = (t) => 0.64 + 0.36 * Math.pow(0.5 + 0.5 * Math.sin(5 * t), 0.72);
    pairRosette(16, 26, 12.6, fivePetal, [3.6, 5.8], 5, [5.8, 9.8]);
    add(disc(16, 26, 2.4));
    add(disc(mirX(16), 26, 2.4));

    pairRosette(16, 190, 12.0, fivePetal, [3.4, 5.6], 5, [5.6, 9.2]);
    add(disc(16, 190, 2.2));
    add(disc(mirX(16), 190, 2.2));

    // 8. Graceful marginal S-vines connecting lower & upper corners with small leaves
    pairBezier([24, 38], [13, 56], [8, 72], [11, 90], 3.0);
    pairBezier([11, 158], [8, 170], [11, 176], [15, 180], 3.0);
    pairLeaf(10, 58, 118, 14, 6.8, -0.8, 0);
    pairLeaf(11, 78, 108, 12, 6.0, 0.6, 0);
    pairLeaf(10, 166, 232, 13, 6.2, 0.6, 0);

    // Side margin flourishes flanking the widest belly of the ogee
    pairLeaf(11, 116, -78, 15, 7.6, -1.0, 0);
    pairLeaf(11, 132, 78, 15, 7.6, 1.0, 0);
    add(disc(11, 124, 4.0));
    add(disc(mirX(11), 124, 4.0));

    // Subtle basal corner tendrils hugging bottom border
    pairLeaf(34, 8, 176, 18, 7.8, 1.2, 0);

    return ops;
  }

  function buildFieldMask() {
    const ops = buildOps();
    const mask = new Uint8Array(FW * FH);
    const sub = [0.125, 0.375, 0.625, 0.875];

    for (let fy = 0; fy < FH; fy++) {
      for (let fx = 0; fx < FW; fx++) {
        // Keep 1-cell quiet margin inside the field border
        if (fx === 0 || fx === FW - 1 || fy === 0 || fy === FH - 1) continue;
        let hits = 0;
        for (let sy = 0; sy < 4; sy++) {
          const y = fy + sub[sy];
          for (let sx = 0; sx < 4; sx++) {
            const x = fx + sub[sx];
            let v = false;
            for (let k = 0; k < ops.length; k++) {
              const o = ops[k];
              if (o.op === 'add') {
                if (!v && o.fn(x, y)) v = true;
              } else if (v && o.fn(x, y)) {
                v = false;
              }
            }
            if (v) hits++;
          }
        }
        if (hits >= 8) mask[fy * FW + fx] = 1;
      }
    }

    // Cleanup: remove isolated single figure pixels & fill isolated single ground holes
    const cleaned = new Uint8Array(mask);
    for (let fy = 1; fy < FH - 1; fy++) {
      for (let fx = 1; fx < FW - 1; fx++) {
        const idx = fy * FW + fx;
        const n = mask[idx - 1] + mask[idx + 1] + mask[idx - FW] + mask[idx + FW];
        if (mask[idx] === 1 && n === 0) cleaned[idx] = 0;
        else if (mask[idx] === 0 && n === 4) cleaned[idx] = 1;
      }
    }
    return cleaned;
  }

  const FIELD_MASK = buildFieldMask();
  const WARP_TOP = new Uint8Array(W * H);
  const FIGURE = new Uint8Array(W * H);
  let texCache = null;

  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const idx = j * W + i;
      let wt = 0;
      let fig = 0;

      if (i < 4 || i >= 140) {
        wt = (i + j) % 2 === 0 ? 1 : 0; // selvedge: plain weave
      } else if (j < 24) {
        wt = (i + j) % 2 === 0 ? 1 : 0; // plain start
      } else if (j < 36) {
        wt = mod(i + j, 4) < 2 ? 1 : 0; // 2/2 twill Z
      } else if (j < 48) {
        wt = mod(i - j, 4) < 2 ? 1 : 0; // 2/2 twill S
      } else if (j < 52) {
        wt = (i + j) % 2 === 0 ? 1 : 0; // plain divider
      } else if (j < 268) {
        const fx = i - 4;
        const fy = j - 52;
        fig = FIELD_MASK[fy * FW + fx];
        const s = mod(j - 2 * i, 5) === 0;
        wt = fig ? (s ? 0 : 1) : (s ? 1 : 0);
      } else if (j < 272) {
        wt = (i + j) % 2 === 0 ? 1 : 0; // plain divider
      } else {
        wt = mod(i - j, 4) < 2 ? 1 : 0; // twill S finish
      }

      WARP_TOP[idx] = wt;
      FIGURE[idx] = fig;
    }
  }

  function warpTop(i, j) {
    if (i < 0 || i >= W || j < 0 || j >= H) return 0;
    return WARP_TOP[j * W + i];
  }

  function figure(i, j) {
    if (i < 0 || i >= W || j < 0 || j >= H) return 0;
    return FIGURE[j * W + i];
  }

  function texture() {
    if (texCache) return texCache;
    const data = new Uint8Array(W * H * 4);
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        let sum = 0;
        for (let dj = -2; dj <= 2; dj++) {
          const jj = j + dj < 0 ? 0 : j + dj >= H ? H - 1 : j + dj;
          const row = jj * W;
          for (let di = -2; di <= 2; di++) {
            const ii = i + di < 0 ? 0 : i + di >= W ? W - 1 : i + di;
            sum += WARP_TOP[row + ii];
          }
        }
        const idx = j * W + i;
        const p = idx * 4;
        data[p] = WARP_TOP[idx] * 255;
        data[p + 1] = FIGURE[idx] * 255;
        data[p + 2] = Math.round((sum / 25) * 255);
        data[p + 3] = 255;
      }
    }
    texCache = data;
    return data;
  }

  function coverage() {
    let ones = 0;
    for (let i = 0; i < FIELD_MASK.length; i++) ones += FIELD_MASK[i];
    return ones / FIELD_MASK.length;
  }

  function ascii(stepX, stepY) {
    const sx = stepX || 2;
    const sy = stepY || 4;
    const lines = [];
    for (let fy = FH - 1; fy >= 0; fy -= sy) {
      let row = '';
      for (let fx = 0; fx < FW; fx += sx) {
        row += FIELD_MASK[fy * FW + fx] ? '#' : '.';
      }
      lines.push(row);
    }
    return lines.join('\n');
  }

  const Pattern = { W, H, FIELD, warpTop, figure, texture, coverage, ascii };
  root.Loom = root.Loom || {};
  root.Loom.Pattern = Pattern;
  if (typeof module !== 'undefined') module.exports = Pattern;
})(typeof window !== 'undefined' ? window : globalThis);
