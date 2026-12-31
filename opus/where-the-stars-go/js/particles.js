/*
 * particles.js: deterministic static vertex buffer for the whale point cloud,
 * sea motes, spout stars, hero falling stars, kept star and user stars.
 *
 * 4 vec4 attributes per vertex (STRIDE_FLOATS = 16):
 *   a0 = (kind, seed, tA, tB)
 *   a1 = (seaPos.xyz, size)
 *   a2 = (whaleLocal.xyz, flag)
 *   a3 = (skyDir.xyz, extra)
 */
(function (root) {
  'use strict';

  const makeRng = (root.Tide && root.Tide.rng) || (typeof require !== 'undefined' ? require('./rng.js') : null);
  const TL = (root.Tide && root.Tide.Timeline) || (typeof require !== 'undefined' ? require('./timeline.js') : null);

  const L = TL ? TL.WHALE_L : 48;
  const ANCHOR = TL ? TL.ANCHOR : [0, 6, 30];
  const DEG = Math.PI / 180;
  const STRIDE = 16;

  const COUNTS = {
    surface: 1800,
    spout: 600,
    stay: 400,
    falling: 40 * 4, // 40 heads + 3 trail vertices each = 160
    kept: 1,
    user: 24
  };
  const OFFSETS = {
    surface: 0,
    spout: COUNTS.surface,
    stay: COUNTS.surface + COUNTS.spout,
    falling: COUNTS.surface + COUNTS.spout + COUNTS.stay,
    kept: COUNTS.surface + COUNTS.spout + COUNTS.stay + COUNTS.falling,
    user: COUNTS.surface + COUNTS.spout + COUNTS.stay + COUNTS.falling + COUNTS.kept
  };
  const TOTAL = OFFSETS.user + COUNTS.user; // 2985

  const bodyR = (u) => L * 0.085 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, u)), 0.75))), 0.9);

  function buildWhaleSurface(rand) {
    const pts = [];
    const pushPt = (x, y, z, flag, sizeScale) => {
      pts.push({ x, y, z, flag: flag || 0, sizeScale: sizeScale || 1.0 });
    };

    // 1. Body shell (850 points, density proportional to radius)
    const bodyTarget = 850;
    while (pts.length < bodyTarget) {
      const u = rand();
      const r = bodyR(u);
      const rNorm = r / (L * 0.085);
      if (rand() > rNorm * 0.92 + 0.08) continue;
      const th = rand() * Math.PI * 2;
      const x = (u - 0.5) * L;
      const y = r * 0.85 * Math.sin(th);
      const z = r * Math.cos(th);
      pushPt(x, y, z, 0, 0.85 + rand() * 0.45);
    }

    // 2. Throat pleats (250 points on 10 lines along underside, u 0.65..0.98)
    const lines = 10;
    const perLine = 25;
    for (let li = 0; li < lines; li++) {
      const frac = li / (lines - 1);
      const th = (-150 + frac * 120) * DEG;
      for (let pi = 0; pi < perLine; pi++) {
        const u = 0.65 + (pi / (perLine - 1)) * 0.33 + (rand() - 0.5) * 0.008;
        const r = bodyR(u) * 1.03;
        const x = (u - 0.5) * L;
        const y = r * 0.85 * Math.sin(th);
        const z = r * Math.cos(th);
        pushPt(x, y, z, 0.5, 0.92 + rand() * 0.25);
      }
    }

    // 3. Humpback pectoral fins (2 × 200 points rooted at u=0.72, length 0.30L)
    const finRootX = (0.72 - 0.5) * L;
    const finRootR = bodyR(0.72);
    const finLen = 0.30 * L;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 200; i++) {
        const s = Math.pow(rand(), 0.72); // 0 root -> 1 tip
        const width = finLen * 0.14 * Math.sin(Math.PI * Math.pow(s, 0.7));
        const chord = (rand() * 2 - 1) * width;
        // Sweep back (-x), outward (side * z), and down (-y) ~35°
        const back = -s * finLen * 0.58 + chord * 0.75;
        const out = side * (finRootR * 0.82 + s * finLen * 0.78);
        const down = -finRootR * 0.35 - s * finLen * 0.52;
        const thick = (rand() - 0.5) * 0.35;
        pushPt(finRootX + back, down + thick, out, 0.3, 0.85 + rand() * 0.35);
      }
    }

    // 4. Tail flukes (260 points on a graceful crescent at tail, span 0.45L along z)
    const halfSpan = 0.225 * L;
    const tailX = -0.49 * L;
    for (let i = 0; i < 260; i++) {
      const sz = rand() * 2 - 1; // -1..1 across span
      const az = Math.abs(sz);
      const chordHalf = 0.04 * L * Math.pow(Math.max(0.05, 1 - az * az), 0.55);
      const lead = -az * 0.095 * L; // swept backward crescent
      const notch = (1 - Math.min(1, az * 4.5)) * -0.025 * L; // tail notch at center
      const x = tailX + lead + notch + (rand() * 2 - 1) * chordHalf;
      const z = sz * halfSpan;
      const y = (rand() - 0.5) * 0.32 + az * az * 0.65; // gentle wingtip curl
      pushPt(x, y, z, 0.4, 0.90 + rand() * 0.38);
    }

    // 5. Dorsal ridge/fin + eye (40 points, last one is bright eye at u=0.93)
    for (let i = 0; i < 38; i++) {
      const s = i / 37;
      const u = 0.32 + s * 0.14;
      const r = bodyR(u);
      const h = Math.sin(Math.PI * Math.pow(s, 0.7)) * 2.1;
      const x = (u - 0.5) * L - s * 1.2;
      const y = r * 0.85 + h * (0.25 + 0.75 * rand());
      const z = (rand() - 0.5) * 0.5;
      pushPt(x, y, z, 0.4, 0.95);
    }
    // Pair of subtle glowing eyes (flag=2.0 for extra brightness), keeping total exact 1800
    const eyeU = 0.92;
    const eyeR = bodyR(eyeU);
    pushPt((eyeU - 0.5) * L, eyeR * 0.20, -eyeR * 0.96, 2.0, 2.2);
    pushPt((eyeU - 0.5) * L, eyeR * 0.20, eyeR * 0.96, 2.0, 2.2);

    return pts;
  }

  function buildData() {
    const rand = makeRng(20261231);
    const data = new Float32Array(TOTAL * STRIDE);
    const setV = (i, a0, a1, a2, a3) => {
      const o = i * STRIDE;
      data[o + 0] = a0[0]; data[o + 1] = a0[1]; data[o + 2] = a0[2]; data[o + 3] = a0[3];
      data[o + 4] = a1[0]; data[o + 5] = a1[1]; data[o + 6] = a1[2]; data[o + 7] = a1[3];
      data[o + 8] = a2[0]; data[o + 9] = a2[1]; data[o + 10] = a2[2]; data[o + 11] = a2[3];
      data[o + 12] = a3[0]; data[o + 13] = a3[1]; data[o + 14] = a3[2]; data[o + 15] = a3[3];
    };

    const seaPosSample = () => {
      const r = rand();
      return [
        (rand() * 2 - 1) * 90,
        -0.6 - 8.4 * r * r,
        30 + rand() * 190
      ];
    };

    const gatherTimeFor = (sx, sz) => {
      // Earlier for motes closer to the whale's underwater rise path around (-30..-2, 104)
      const dx = sx - (-18);
      const dz = sz - 104;
      const distNorm = Math.min(1, Math.hypot(dx, dz) / 135);
      return 104 + distNorm * 14.5 + rand() * 5.0;
    };

    // 1. Surface motes (1800)
    const whalePts = buildWhaleSurface(rand);
    for (let i = 0; i < COUNTS.surface; i++) {
      const sp = seaPosSample();
      const wp = whalePts[i];
      const landT = 14 + rand() * 26;
      const gatherT = gatherTimeFor(sp[0], sp[2]);
      const size = (wp.flag > 1.5 ? 2.6 : 1.05 + rand() * 0.95) * wp.sizeScale;
      setV(
        OFFSETS.surface + i,
        [0, rand(), landT, gatherT],
        [sp[0], sp[1], sp[2], size],
        [wp.x, wp.y, wp.z, wp.flag],
        [0, 1, 0, rand()]
      );
    }

    // 2. Spout motes (600): gather inside whale near blowhole, erupt in [132, 138] into sky dome
    for (let i = 0; i < COUNTS.spout; i++) {
      const sp = seaPosSample();
      const landT = 14 + rand() * 26;
      const gatherT = gatherTimeFor(sp[0], sp[2]);
      const spoutT = 132.0 + (i / COUNTS.spout) * 6.0 + (rand() - 0.5) * 0.16;
      const clampedSpoutT = Math.max(132.0, Math.min(138.0, spoutT));
      const bx = (0.28 + (rand() - 0.5) * 0.08) * L;
      const by = (rand() - 0.5) * 1.4 + bodyR(0.8) * 0.45;
      const bz = (rand() - 0.5) * 1.6;
      const az = (rand() * 2 - 1) * 70 * DEG;
      const el = (8 + rand() * 62) * DEG;
      const skyDir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
      const temp = rand(); // 0 blue-white, 0.5 white, 1 pale gold
      setV(
        OFFSETS.spout + i,
        [1, rand(), landT, gatherT],
        [sp[0], sp[1], sp[2], 1.25 + rand() * 1.05],
        [bx, by, bz, clampedSpoutT],
        [skyDir[0], skyDir[1], skyDir[2], temp]
      );
    }

    // 3. Stay motes (400): remain sleeping in the sea, fading out over 158..164
    for (let i = 0; i < COUNTS.stay; i++) {
      const sp = seaPosSample();
      const landT = 14 + rand() * 26;
      setV(
        OFFSETS.stay + i,
        [2, rand(), landT, 999],
        [sp[0], sp[1], sp[2], 0.95 + rand() * 1.1],
        [0, 0, 0, 0],
        [0, 1, 0, rand()]
      );
    }

    // 4. Hero falling stars (40 × 4 vertices = 160), sorted fall times in [14, 33]
    const heroRaw = [];
    for (let s = 0; s < 40; s++) {
      // Gentle natural clustering
      const base = 14 + (s / 40) * 18.0;
      const jitter = (rand() - 0.5) * 1.4;
      const fallT = Math.max(14.0, Math.min(32.5, base + jitter));
      const dur = 2.2 + rand() * 1.0;
      heroRaw.push({ fallT, dur, seed: rand() });
    }
    heroRaw.sort((a, b) => a.fallT - b.fallT);

    const RIPPLES = [];
    const RIPPLE_VECS = new Float32Array(40 * 4);
    for (let s = 0; s < 40; s++) {
      const h = heroRaw[s];
      const az = (rand() * 2 - 1) * 58 * DEG;
      const el = (15 + rand() * 35) * DEG;
      const skyDir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
      const tx = (rand() * 2 - 1) * 50;
      const tz = 50 + rand() * 120;
      const curveSide = (rand() * 2 - 1) * 28;
      const touchT = h.fallT + h.dur;
      RIPPLES.push({ x: tx, z: tz, t: touchT });
      RIPPLE_VECS[s * 4 + 0] = tx;
      RIPPLE_VECS[s * 4 + 1] = tz;
      RIPPLE_VECS[s * 4 + 2] = touchT;
      RIPPLE_VECS[s * 4 + 3] = 0;

      for (let k = 0; k < 4; k++) {
        const idx = OFFSETS.falling + s * 4 + k;
        setV(
          idx,
          [k === 0 ? 3 : 4, h.seed, h.fallT, h.dur],
          [tx, 0, tz, k === 0 ? 3.2 : 2.3 - k * 0.4],
          [curveSide, 0, 0, k],
          [skyDir[0], skyDir[1], skyDir[2], 1.15 + rand() * 0.35]
        );
      }
    }

    // 5. Kept star (1 vertex at (6, -1.5, 46), visible from 156)
    setV(
      OFFSETS.kept,
      [5, 0.42, 156, 0],
      [6, -1.5, 46, 4.2],
      [0, 0, 0, 0],
      [0, 1, 0, 1]
    );

    // 6. User stars (24 dynamic slots controlled by uUser[24])
    for (let u = 0; u < COUNTS.user; u++) {
      setV(
        OFFSETS.user + u,
        [6, u, 0, 0],
        [0, 0, 0, 3.6],
        [0, 0, 0, 0],
        [0, 1, 0, (u * 0.37) % 1]
      );
    }

    return { data, RIPPLES, RIPPLE_VECS };
  }

  const built = buildData();

  // Deterministic spout launch velocity derived from seed (matches vertex shader exactly)
  function spoutLaunchVel(seed) {
    const h1 = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(seed * 269.5 + 183.3) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const ang = r1 * Math.PI * 2;
    const cone = Math.sqrt(r2) * (18 * DEG);
    const spd = 20 + seed * 14;
    return [
      Math.sin(cone) * Math.cos(ang) * spd,
      Math.cos(cone) * spd,
      Math.sin(cone) * Math.sin(ang) * spd
    ];
  }

  // JS mirror of vertex shader position math (used by check2.js)
  function positionAt(i, t) {
    const o = i * STRIDE;
    const d = built.data;
    const kind = d[o + 0], seed = d[o + 1], tA = d[o + 2], tB = d[o + 3];
    const sx = d[o + 4], sy = d[o + 5], sz = d[o + 6];
    const wx = d[o + 8], wy = d[o + 9], wz = d[o + 10], flag = d[o + 11];
    const dx = d[o + 12], dy = d[o + 13], dz = d[o + 14];
    const smooth = (e0, e1, x) => {
      const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return u * u * (3 - 2 * u);
    };

    if (kind === 1 && t >= flag) {
      const tau = t - flag;
      const v0 = spoutLaunchVel(seed);
      const drag = (1 - Math.exp(-0.6 * tau)) / 0.6;
      const so = TL.SPOUT_ORIGIN;
      const sv = TL.SPOUT_VEL;
      const dtS = flag - 132.0;
      const px = so[0] + sv[0] * dtS + v0[0] * drag;
      const py = so[1] + sv[1] * dtS + v0[1] * drag;
      const pz = so[2] + sv[2] * dtS + v0[2] * drag;
      const tx = ANCHOR[0] + dx * 700;
      const ty = ANCHOR[1] + dy * 700;
      const tz = ANCHOR[2] + dz * 700;
      const k = Math.pow(smooth(1, 9, tau), 2);
      return [px + (tx - px) * k, py + (ty - py) * k, pz + (tz - pz) * k];
    }
    if (kind === 0 || kind === 1 || kind === 2) {
      const sink = Math.min(1, Math.max(0, (t - tA) / 4.0));
      let x = sx + Math.sin(t * 0.31 + seed * 6.28) * 0.8;
      let y = sy * sink;
      let z = sz + Math.cos(t * 0.27 + seed * 5.1) * 0.8;
      if (kind !== 2 && t >= tB && TL) {
        const u = smooth(tB, tB + 5.0, t);
        const w = TL.whaleAt(t);
        const flex = wx < 0 ? 1.2 * Math.pow(-wx / (L * 0.5), 2) * Math.sin(w.flexPhase - 0.12 * wx) : 0;
        const m = w.matrix;
        const tx = m[0] * wx + m[4] * (wy + flex) + m[8] * wz + m[12];
        const ty = m[1] * wx + m[5] * (wy + flex) + m[9] * wz + m[13];
        const tz = m[2] * wx + m[6] * (wy + flex) + m[10] * wz + m[14];
        x = x + (tx - x) * u;
        y = y + (ty - y) * u + Math.sin(u * Math.PI) * 3.5;
        z = z + (tz - z) * u;
      }
      return [x, y, z];
    }
    if (kind === 5) return [sx, sy, sz];
    return [sx, sy, sz];
  }

  const Particles = {
    L, ANCHOR, STRIDE, COUNTS, OFFSETS, TOTAL,
    data: built.data,
    RIPPLES: built.RIPPLES,
    RIPPLE_VECS: built.RIPPLE_VECS,
    spoutLaunchVel,
    positionAt
  };

  root.Tide = root.Tide || {};
  root.Tide.Particles = Particles;
  if (typeof module !== 'undefined') module.exports = Particles;
})(typeof window !== 'undefined' ? window : globalThis);
