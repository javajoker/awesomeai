/*
 * timeline.js: pure time-to-state functions for camera, sun, palette, whale pose,
 * spout origin/velocity, sky/sea channels and captions.
 */
(function (root) {
  'use strict';

  const LENGTH = 186;
  const EIGHTH = 0.4;
  const BAR = 2.4;
  const BREACH_T = 124.8; // bar 52
  const SPOUT_T = 132.0;  // bar 55
  const WHALE_L = 48;
  const ANCHOR = [0, 6, 30];
  const DEG = Math.PI / 180;

  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function interpScalar(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    const last = keys[keys.length - 1];
    if (t >= last[0]) return last[1];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a[0] && t <= b[0]) {
        return lerp(a[1], b[1], smoothstep(a[0], b[0], t));
      }
    }
    return last[1];
  }

  // Centripetal Catmull-Rom over vec3 with clamped endpoints (smooth velocity, no overshoot)
  function catmullRomVec3(p0, p1, p2, p3, u) {
    const distPow = (a, b) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      return Math.max(1e-4, Math.sqrt(d));
    };
    const t0 = 0;
    const t1 = t0 + distPow(p0, p1);
    const t2 = t1 + distPow(p1, p2);
    const t3 = t2 + distPow(p2, p3);
    const t = t1 + u * (t2 - t1);

    const mixP = (a, b, ta, tb, tt) => {
      const w = (tt - ta) / (tb - ta);
      return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
    };
    const A1 = mixP(p0, p1, t0, t1, t);
    const A2 = mixP(p1, p2, t1, t2, t);
    const A3 = mixP(p2, p3, t2, t3, t);
    const B1 = mixP(A1, A2, t0, t2, t);
    const B2 = mixP(A2, A3, t1, t3, t);
    return mixP(B1, B2, t1, t2, t);
  }

  function sampleCR(keys, field, t) {
    const n = keys.length;
    if (t <= keys[0].t) return keys[0][field].slice();
    if (t >= keys[n - 1].t) return keys[n - 1][field].slice();
    let i = 0;
    while (i < n - 2 && t > keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1];
    const u = clamp((t - a.t) / (b.t - a.t), 0, 1);
    const p0 = keys[Math.max(0, i - 1)][field];
    const p1 = a[field];
    const p2 = b[field];
    const p3 = keys[Math.min(n - 1, i + 2)][field];
    return catmullRomVec3(p0, p1, p2, p3, u);
  }

  /* ---------------------------------------------------------------- camera */

  const CAM_KEYS = [
    { t: 0,   pos: [0, 4, 0],      target: [0, 18, 100],  fov: 50 },
    { t: 14,  pos: [0, 4, 0],      target: [0, 14, 100],  fov: 50 },
    { t: 30,  pos: [0, 3.5, 8],    target: [-6, 6, 100],  fov: 50 },
    { t: 40,  pos: [0, 2.4, 20],   target: [-4, 2.5, 160],fov: 50 },
    { t: 60,  pos: [0, 2.2, 52],   target: [-2, 2.2, 170],fov: 50 },
    { t: 72,  pos: [2, 4.5, 62],   target: [24, 5, 200],  fov: 50 },
    { t: 92,  pos: [6, 7, 70],     target: [40, 6, 200],  fov: 50 },
    { t: 100, pos: [0, 9, 20],     target: [0, -2, 110],  fov: 50 },
    { t: 120, pos: [-4, 8, 26],    target: [-4, -1, 104], fov: 46 },
    { t: 128, pos: [-10, 7, 32],   target: [0, 3, 104],   fov: 46 },
    { t: 136, pos: [-8, 6, 30],    target: [2, 30, 110],  fov: 48 },
    { t: 146, pos: [-4, 6, 28],    target: [4, 52, 140],  fov: 50 },
    { t: 152, pos: [0, 7, 30],     target: [18, 6, 104],  fov: 50 },
    { t: 160, pos: [0, 6, 30],     target: [8, 9, 130],   fov: 50 },
    { t: 186, pos: [0, 6, 32],     target: [0, 11, 130],  fov: 50 }
  ];

  function cameraAt(t) {
    const tt = clamp(t, 0, LENGTH);
    const pos = sampleCR(CAM_KEYS, 'pos', tt);
    const target = sampleCR(CAM_KEYS, 'target', tt);
    const fov = interpScalar(CAM_KEYS.map((k) => [k.t, k.fov]), tt);
    return { pos, target, fov };
  }

  /* ------------------------------------------------------------------- sun */

  const SUN_AZ = [
    [0, -25], [26, -25], [32, -24], [46, -10], [58, 0], [70, 12],
    [80, 22], [88, 28], [94, 30], [100, 30], [140, 30], [186, -20]
  ];
  const SUN_EL = [
    [0, -10], [26, -3], [32, 2], [46, 9], [58, 13], [70, 10],
    [80, 4], [88, 0], [94, -4], [100, -14], [140, -16], [186, -9]
  ];

  function sunDirAt(t) {
    const az = interpScalar(SUN_AZ, t) * DEG;
    const el = interpScalar(SUN_EL, t) * DEG;
    const ce = Math.cos(el);
    return [Math.sin(az) * ce, Math.sin(el), Math.cos(az) * ce];
  }

  /* --------------------------------------------------------------- palette */

  const PAL_KEYS = [
    {
      t: 0,
      zenith: [0.002, 0.004, 0.022], horizon: [0.045, 0.032, 0.078],
      sunGlow: [0.22, 0.10, 0.18], sunCol: [0.8, 0.35, 0.22],
      cloudLit: [0.16, 0.10, 0.22], cloudDark: [0.02, 0.02, 0.05],
      waterDeep: [0.003, 0.009, 0.022], ambient: 0.18, exposure: 1.45
    },
    {
      t: 26,
      zenith: [0.022, 0.036, 0.13], horizon: [0.62, 0.24, 0.22],
      sunGlow: [1.15, 0.42, 0.22], sunCol: [1.4, 0.52, 0.24],
      cloudLit: [1.05, 0.42, 0.34], cloudDark: [0.10, 0.07, 0.14],
      waterDeep: [0.006, 0.018, 0.038], ambient: 0.32, exposure: 1.0
    },
    {
      t: 34,
      zenith: [0.045, 0.12, 0.34], horizon: [0.92, 0.52, 0.30],
      sunGlow: [1.55, 0.72, 0.32], sunCol: [1.8, 0.72, 0.28],
      cloudLit: [1.35, 0.72, 0.44], cloudDark: [0.18, 0.15, 0.24],
      waterDeep: [0.008, 0.032, 0.064], ambient: 0.48, exposure: 0.84
    },
    {
      t: 52,
      zenith: [0.06, 0.24, 0.72], horizon: [0.92, 0.72, 0.48],
      sunGlow: [1.35, 0.92, 0.54], sunCol: [2.4, 1.45, 0.75],
      cloudLit: [1.35, 1.18, 0.98], cloudDark: [0.34, 0.40, 0.54],
      waterDeep: [0.008, 0.046, 0.095], ambient: 0.70, exposure: 0.72
    },
    {
      t: 80,
      zenith: [0.055, 0.11, 0.34], horizon: [1.18, 0.48, 0.20],
      sunGlow: [1.75, 0.65, 0.20], sunCol: [2.2, 0.95, 0.35],
      cloudLit: [1.55, 0.65, 0.34], cloudDark: [0.14, 0.10, 0.18],
      waterDeep: [0.008, 0.026, 0.052], ambient: 0.48, exposure: 0.80
    },
    {
      t: 88,
      zenith: [0.025, 0.035, 0.14], horizon: [1.25, 0.22, 0.08],
      sunGlow: [1.85, 0.28, 0.12], sunCol: [2.0, 0.36, 0.12],
      cloudLit: [1.65, 0.26, 0.36], cloudDark: [0.06, 0.03, 0.09],
      waterDeep: [0.006, 0.012, 0.032], ambient: 0.28, exposure: 0.85
    },
    {
      t: 94,
      zenith: [0.006, 0.010, 0.044], horizon: [0.22, 0.07, 0.16],
      sunGlow: [0.48, 0.14, 0.24], sunCol: [0.8, 0.22, 0.24],
      cloudLit: [0.28, 0.10, 0.22], cloudDark: [0.02, 0.016, 0.042],
      waterDeep: [0.003, 0.009, 0.026], ambient: 0.16, exposure: 1.25
    },
    {
      t: 100,
      zenith: [0.001, 0.003, 0.015], horizon: [0.010, 0.018, 0.048],
      sunGlow: [0.02, 0.03, 0.07], sunCol: [0.2, 0.2, 0.3],
      cloudLit: [0.03, 0.045, 0.09], cloudDark: [0.005, 0.008, 0.020],
      waterDeep: [0.001, 0.006, 0.018], ambient: 0.14, exposure: 1.55
    },
    {
      t: 164,
      zenith: [0.001, 0.003, 0.016], horizon: [0.014, 0.022, 0.056],
      sunGlow: [0.03, 0.04, 0.08], sunCol: [0.3, 0.25, 0.32],
      cloudLit: [0.04, 0.055, 0.10], cloudDark: [0.005, 0.008, 0.022],
      waterDeep: [0.001, 0.006, 0.020], ambient: 0.15, exposure: 1.55
    },
    {
      t: 186,
      zenith: [0.003, 0.006, 0.026], horizon: [0.14, 0.05, 0.09],
      sunGlow: [0.30, 0.11, 0.14], sunCol: [0.7, 0.32, 0.22],
      cloudLit: [0.18, 0.08, 0.14], cloudDark: [0.015, 0.015, 0.035],
      waterDeep: [0.003, 0.009, 0.024], ambient: 0.19, exposure: 1.45
    }
  ];

  function paletteAt(t) {
    const tt = clamp(t, 0, LENGTH);
    let i = 0;
    while (i < PAL_KEYS.length - 2 && tt > PAL_KEYS[i + 1].t) i++;
    const a = PAL_KEYS[i], b = PAL_KEYS[i + 1];
    const u = smoothstep(a.t, b.t, tt);
    return {
      zenith: lerp3(a.zenith, b.zenith, u),
      horizon: lerp3(a.horizon, b.horizon, u),
      sunGlow: lerp3(a.sunGlow, b.sunGlow, u),
      sunCol: lerp3(a.sunCol, b.sunCol, u),
      cloudLit: lerp3(a.cloudLit, b.cloudLit, u),
      cloudDark: lerp3(a.cloudDark, b.cloudDark, u),
      waterDeep: lerp3(a.waterDeep, b.waterDeep, u),
      ambient: lerp(a.ambient, b.ambient, u),
      exposure: lerp(a.exposure, b.exposure, u)
    };
  }

  /* ----------------------------------------------------------------- whale */

  const WHALE_KEYS = [
    { t: 100, center: [-46, -44, 104], pitch: 12,  glow: 0.0 },
    { t: 112, center: [-30, -26, 104], pitch: 14,  glow: 0.5 },
    { t: 124, center: [-12, -7, 104],  pitch: 16,  glow: 1.0 },
    { t: 130, center: [-2, 1.5, 104],  pitch: 18,  glow: 1.0 },
    { t: 134, center: [6, 3.0, 104],   pitch: 4,   glow: 1.0 },
    { t: 142, center: [16, 0.5, 104],  pitch: -10, glow: 1.0 },
    { t: 150, center: [26, -4.0, 104], pitch: -28, glow: 1.0 },
    { t: 156, center: [34, -14, 104],  pitch: -40, glow: 0.9 },
    { t: 164, center: [42, -36, 104],  pitch: -35, glow: 0.0 }
  ];

  function bodyR(u) {
    const cu = clamp(u, 0, 1);
    return WHALE_L * 0.085 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(cu, 0.75))), 0.9);
  }

  const BLOW_LOCAL = [0.30 * WHALE_L, 0.85 * bodyR(0.80) + 0.4, 0];

  function whaleTransformPoint(p, center, pitchRad) {
    const cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);
    return [
      center[0] + p[0] * cp - p[1] * sp,
      center[1] + p[0] * sp + p[1] * cp,
      center[2] + p[2]
    ];
  }

  function whaleAt(t) {
    const tt = clamp(t, 0, LENGTH);
    const active = tt >= 100 && tt <= 164;
    const center = sampleCR(WHALE_KEYS, 'center', clamp(tt, 100, 164));
    const pitch = interpScalar(WHALE_KEYS.map((k) => [k.t, k.pitch]), tt);
    const glow = (tt < 100 || tt > 164) ? 0 : interpScalar(WHALE_KEYS.map((k) => [k.t, k.glow]), tt);
    const pr = pitch * DEG;
    const cp = Math.cos(pr), sp = Math.sin(pr);

    // Column-major 4x4 matrix: rotate about Z by pitch, then translate by center
    const matrix = new Float32Array([
      cp,  sp, 0, 0,
      -sp, cp, 0, 0,
      0,   0,  1, 0,
      center[0], center[1], center[2], 1
    ]);

    return {
      active,
      center,
      pitch,
      glow,
      flexPhase: 1.3 * tt,
      matrix,
      axisTail: whaleTransformPoint([-WHALE_L * 0.5, 0, 0], center, pr),
      axisHead: whaleTransformPoint([WHALE_L * 0.5, 0, 0], center, pr),
      blowhole: whaleTransformPoint(BLOW_LOCAL, center, pr)
    };
  }

  const _w132 = whaleAt(SPOUT_T);
  const _w138 = whaleAt(SPOUT_T + 6.0);
  const SPOUT_ORIGIN = _w132.blowhole.slice();
  const SPOUT_VEL = [
    (_w138.blowhole[0] - _w132.blowhole[0]) / 6.0,
    (_w138.blowhole[1] - _w132.blowhole[1]) / 6.0,
    (_w138.blowhole[2] - _w132.blowhole[2]) / 6.0
  ];

  /* -------------------------------------------------------------- captions */

  const CAPTIONS = [
    [5, 11, 'l1'],
    [13, 19, 'l2'],
    [22, 30, 'l3'],
    [40, 47, 'l4'],
    [49, 57, 'l5'],
    [64, 71, 'l6'],
    [76, 85, 'l7'],
    [98, 104, 'l8'],
    [112, 119, 'l9'],
    [134, 141, 'l10'],
    [146, 153, 'l11'],
    [158, 165, 'l12'],
    [167, 175, 'l13'],
    [176, 186, 'title-card']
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

  const STAR_AMT = [[0, 1.0], [14, 1.0], [40, 0.0], [96, 0.06], [100, 0.08], [138, 0.08], [160, 1.0], [186, 0.92]];
  const MOTE_VIS = [[0, 0.0], [14, 0.0], [18, 0.8], [32, 0.35], [44, 0.18], [76, 0.22], [96, 1.0], [186, 1.0]];
  const GLITTER  = [[0, 0.0], [38, 0.2], [44, 1.4], [48, 1.4], [62, 0.6], [86, 0.3], [96, 0.0], [186, 0.0]];
  const SEA_GLOW = [[0, 0.08], [14, 0.10], [40, 0.0], [94, 0.0], [104, 1.0], [160, 0.95], [186, 0.30]];
  const AURORA   = [[0, 0.0], [138, 0.0], [146, 1.0], [168, 1.0], [186, 0.40]];
  const CLOUD_CV = [[0, 0.22], [28, 0.38], [52, 0.45], [84, 0.55], [96, 0.26], [104, 0.15], [164, 0.15], [186, 0.22]];
  const SPOUT_GL = [[0, 0.0], [131.6, 0.0], [132.4, 1.0], [136.5, 0.85], [140.5, 0.0], [186, 0.0]];

  function frame(t) {
    const tt = clamp(t, 0, LENGTH);
    const palette = paletteAt(tt);
    return {
      t: tt,
      cam: cameraAt(tt),
      sunDir: sunDirAt(tt),
      palette,
      starAmt: interpScalar(STAR_AMT, tt),
      moteVis: interpScalar(MOTE_VIS, tt),
      glitter: interpScalar(GLITTER, tt),
      seaGlow: interpScalar(SEA_GLOW, tt),
      aurora: interpScalar(AURORA, tt),
      cloudCov: interpScalar(CLOUD_CV, tt),
      exposure: palette.exposure,
      fade: smoothstep(0, 3.0, tt),
      letterbox: smoothstep(0, 3.0, tt),
      whale: whaleAt(tt),
      spoutGlow: interpScalar(SPOUT_GL, tt),
      caption: captionAt(tt)
    };
  }

  const Timeline = {
    LENGTH, EIGHTH, BAR, BREACH_T, SPOUT_T, WHALE_L, ANCHOR,
    SPOUT_ORIGIN, SPOUT_VEL, BLOW_LOCAL,
    CAM_KEYS, WHALE_KEYS, CAPTIONS,
    clamp, lerp, lerp3, smoothstep, bodyR,
    cameraAt, sunDirAt, paletteAt, whaleAt, captionAt, frame
  };

  root.Tide = root.Tide || {};
  root.Tide.Timeline = Timeline;
  if (typeof module !== 'undefined') module.exports = Timeline;
})(typeof window !== 'undefined' ? window : globalThis);
