/*
 * timeline.js: pure time-to-state functions for picks, shuttle, stringing, camera, light and captions.
 */
(function (root) {
  'use strict';

  const W = 144;
  const H = 276;
  const BEAT = 2 / 3;   // 90 BPM
  const BAR = 2.0;      // 3/4 time: exactly 2.0 s per bar
  const LENGTH = 186;
  const DEG = Math.PI / 180;

  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* --------------------------------------------------------- pick schedule */

  const SEGMENTS = [
    [24, 56, 1],
    [56, 88, 2],
    [88, 104, 1],
    [104, 136, 2],
    [136, 144, 1]
  ];

  const PICKS = [];
  let pickIdx = 0;
  for (let s = 0; s < SEGMENTS.length; s++) {
    const [t0, t1, ppb] = SEGMENTS[s];
    const d = BEAT / ppb;
    const count = Math.round((t1 - t0) / d);
    for (let k = 0; k < count; k++) {
      const tk = t0 + (k + 1) * d;
      const start = tk - 0.8 * d;
      const dir = pickIdx % 2 === 0 ? 1 : -1;
      PICKS.push({ index: pickIdx, t0: start, tk, d, dir });
      pickIdx++;
    }
  }
  const TOTAL_PICKS = PICKS.length; // 276

  // Binary search for completed picks (tk <= t)
  function rowsAt(t) {
    if (t < PICKS[0].tk) return 0;
    if (t >= PICKS[TOTAL_PICKS - 1].tk) return TOTAL_PICKS;
    let lo = 0, hi = TOTAL_PICKS - 1, ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (PICKS[mid].tk <= t) {
        ans = mid + 1;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }

  function shuttleAt(t) {
    const last = PICKS[TOTAL_PICKS - 1];
    if (t < PICKS[0].t0) {
      return { x: -8, dir: 1, vis: smoothstep(21.5, 23.4, t), progress: 0, active: false };
    }
    if (t >= last.tk) {
      const fadeOut = 1 - smoothstep(146, 150, t);
      const parkX = last.dir > 0 ? 152 : -8;
      return { x: parkX, dir: last.dir, vis: fadeOut, progress: 0, active: false };
    }
    const r = rowsAt(t);
    const p = PICKS[r];
    if (!p) return { x: -8, dir: -1, vis: 1, progress: 0, active: false };
    if (t >= p.t0 && t < p.tk) {
      const u = clamp((t - p.t0) / (p.tk - p.t0), 0, 1);
      const x = p.dir > 0 ? lerp(-8, 152, u) : lerp(152, -8, u);
      return { x, dir: p.dir, vis: 1, progress: u, active: true };
    }
    // Resting briefly at the side it just arrived at before starting the next pick
    const prev = PICKS[r - 1];
    const parkX = prev.dir > 0 ? 152 : -8;
    return { x: parkX, dir: p.dir, vis: 1, progress: 0, active: false };
  }

  function fellSmooth(t) {
    const r = rowsAt(t);
    if (r >= TOTAL_PICKS) return TOTAL_PICKS;
    const p = PICKS[r];
    if (t >= p.t0 && t < p.tk) {
      return r + clamp((t - p.t0) / (p.tk - p.t0), 0, 1);
    }
    return r;
  }

  /* ------------------------------------------------------------- stringing */

  const COURSES = 24;
  function stringingTime(g) {
    return 4 + g * (2 / 3);
  }

  function strungAt(t) {
    if (t <= 4 - 0.3) return 0;
    const last = stringingTime(COURSES - 1);
    if (t >= last) return COURSES;
    let total = 0;
    for (let g = 0; g < COURSES; g++) {
      const tg = stringingTime(g);
      if (t >= tg) total += 1;
      else if (t > tg - 0.3) {
        total += (t - (tg - 0.3)) / 0.3;
        break;
      } else {
        break;
      }
    }
    return clamp(total, 0, COURSES);
  }

  /* ---------------------------------------------------------------- camera */

  const KEYS = [
    { t: 0,   x0: -8,  x1: 152, y0: -24,  y1: 56,  rel: true },
    { t: 20,  x0: -8,  x1: 152, y0: -24,  y1: 56,  rel: true },
    { t: 27,  x0: 46,  x1: 98,  y0: -10,  y1: 10,  rel: true },
    { t: 40,  x0: 40,  x1: 104, y0: -14,  y1: 12,  rel: true },
    { t: 54,  x0: 20,  x1: 124, y0: -26,  y1: 18,  rel: true },
    { t: 62,  x0: -6,  x1: 150, y0: -60,  y1: 34,  rel: true },
    { t: 86,  x0: -6,  x1: 150, y0: -80,  y1: 30,  rel: true },
    { t: 92,  x0: 44,  x1: 100, y0: -22,  y1: 12,  rel: true },
    { t: 103, x0: 40,  x1: 104, y0: -26,  y1: 14,  rel: true },
    { t: 112, x0: -6,  x1: 150, y0: -90,  y1: 30,  rel: true },
    { t: 140, x0: -6,  x1: 150, y0: -100, y1: 26,  rel: true },
    { t: 152, x0: -26, x1: 170, y0: -14,  y1: 300, rel: false },
    { t: 176, x0: -20, x1: 164, y0: -8,   y1: 292, rel: false },
    { t: 186, x0: -20, x1: 164, y0: -8,   y1: 292, rel: false }
  ];

  function resolveKey(k, fell) {
    return k.rel
      ? [k.x0, k.x1, k.y0 + fell, k.y1 + fell]
      : [k.x0, k.x1, k.y0, k.y1];
  }

  function cameraAt(t) {
    const fell = fellSmooth(t);
    if (t <= KEYS[0].t) return resolveKey(KEYS[0], fell);
    const last = KEYS[KEYS.length - 1];
    if (t >= last.t) return resolveKey(last, fell);
    for (let i = 0; i < KEYS.length - 1; i++) {
      const a = KEYS[i], b = KEYS[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = smoothstep(a.t, b.t, t);
        const ra = resolveKey(a, fell);
        const rb = resolveKey(b, fell);
        return [
          lerp(ra[0], rb[0], u),
          lerp(ra[1], rb[1], u),
          lerp(ra[2], rb[2], u),
          lerp(ra[3], rb[3], u)
        ];
      }
    }
    return resolveKey(last, fell);
  }

  /* ----------------------------------------------------------------- light */

  function lightAt(t) {
    const basePhi = 42 + 5 * Math.sin(0.11 * Math.min(t, 152));
    if (t < 152) {
      return { phi: basePhi, el: 35 };
    }
    if (t < 160) {
      const u = smoothstep(152, 160, t);
      return { phi: lerp(basePhi, 4, u), el: lerp(35, 14, u) };
    }
    if (t < 167) {
      const u = smoothstep(160, 167, t);
      return { phi: lerp(4, 86, u), el: 14 };
    }
    if (t < 176) {
      const u = smoothstep(167, 176, t);
      return { phi: lerp(86, 18, u), el: lerp(14, 22, u) };
    }
    return { phi: 18 + 3 * Math.sin(0.2 * (t - 176)), el: 22 };
  }

  function lightVec(phiDeg, elDeg) {
    const p = phiDeg * DEG;
    const e = elDeg * DEG;
    const ce = Math.cos(e);
    return [Math.cos(p) * ce, Math.sin(p) * ce, Math.sin(e)];
  }

  /* -------------------------------------------------------------- captions */

  const CAPTIONS = [
    [5, 10.5, 'l1'],
    [12, 18, 'l2'],
    [26, 32, 'l3'],
    [41, 48, 'l4'],
    [57, 65, 'l5'],
    [73, 80, 'l6'],
    [89, 95, 'l7'],
    [96, 104, 'l8'],
    [108, 114, 'l9'],
    [119, 127, 'l10'],
    [131, 139, 'l11'],
    [146, 151, 'l12'],
    [164, 171, 'l13'],
    [175, 186, 'title-card']
  ];

  function captionAt(t) {
    for (let i = 0; i < CAPTIONS.length; i++) {
      const [from, to, key] = CAPTIONS[i];
      if (t >= from && t <= to) {
        const fin = smoothstep(from, from + 0.6, t);
        const fout = key === 'title-card' ? 1 : (1 - smoothstep(to - 0.6, to, t));
        return { key, alpha: Math.min(fin, fout) };
      }
    }
    return null;
  }

  /* ----------------------------------------------------------------- frame */

  function cardAlpha(t) {
    if (t < 56) return 0;
    if (t < 60) return smoothstep(56, 60, t);
    if (t < 88) return 1;
    if (t < 92) return 1 - smoothstep(88, 92, t);
    if (t < 104) return 0;
    if (t < 108) return 0.6 * smoothstep(104, 108, t);
    if (t < 144) return 0.6 * (1 - smoothstep(108, 144, t));
    return 0;
  }

  function frame(t) {
    const tt = clamp(t, 0, LENGTH);
    const l = lightAt(tt);
    return {
      rect: cameraAt(tt),
      rows: rowsAt(tt),
      shuttle: shuttleAt(tt),
      strung: strungAt(tt),
      lightAngles: l,
      light: lightVec(l.phi, l.el),
      card: cardAlpha(tt),
      hum: 1 - smoothstep(140, 146, tt),
      fade: smoothstep(0, 2.5, tt),
      beam: smoothstep(1, 3, tt),
      caption: captionAt(tt)
    };
  }

  const Timeline = {
    W, H, LENGTH, BEAT, BAR, COURSES, PICKS, TOTAL_PICKS, CAPTIONS,
    clamp, lerp, smoothstep,
    stringingTime, rowsAt, shuttleAt, fellSmooth, strungAt,
    cameraAt, lightAt, lightVec, cardAlpha, captionAt, frame
  };

  root.Loom = root.Loom || {};
  root.Loom.Timeline = Timeline;
  if (typeof module !== 'undefined') module.exports = Timeline;
})(typeof window !== 'undefined' ? window : globalThis);
