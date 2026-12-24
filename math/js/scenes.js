(function (global) {
  'use strict';

  const MathCinema = (global.MathCinema = global.MathCinema || {});

  // ---------- Mathematical Utilities & Precomputed Datasets ----------

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Deterministic starfield for the cosmic math observatory backdrop
  const STARS = Array.from({ length: 140 }, (_, i) => {
    const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const s3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
    return {
      x: s1 - Math.floor(s1),
      y: s2 - Math.floor(s2),
      r: 0.5 + (s3 - Math.floor(s3)) * 1.4,
      phase: i * 1.37
    };
  });

  // Prime sieve up to 900 for Number Theory movement
  const MAX_N = 900;
  const IS_PRIME = new Uint8Array(MAX_N + 1);
  IS_PRIME.fill(1);
  IS_PRIME[0] = IS_PRIME[1] = 0;
  for (let p = 2; p * p <= MAX_N; p++) {
    if (IS_PRIME[p]) {
      for (let m = p * p; m <= MAX_N; m += p) IS_PRIME[m] = 0;
    }
  }
  const PRIME_PI = new Uint16Array(MAX_N + 1);
  for (let i = 1; i <= MAX_N; i++) PRIME_PI[i] = PRIME_PI[i - 1] + IS_PRIME[i];

  // Precompute Lorenz dual trajectories (starting 1e-4 apart) via RK4
  const LORENZ_STEPS = 1600;
  const LORENZ_A = new Float32Array(LORENZ_STEPS * 3);
  const LORENZ_B = new Float32Array(LORENZ_STEPS * 3);
  (function buildLorenz() {
    const sigma = 10, rho = 28, beta = 8 / 3, dt = 0.0085;
    function step(s) {
      const f = ([x, y, z]) => [sigma * (y - x), x * (rho - z) - y, x * y - beta * z];
      const k1 = f(s);
      const k2 = f([s[0] + 0.5 * dt * k1[0], s[1] + 0.5 * dt * k1[1], s[2] + 0.5 * dt * k1[2]]);
      const k3 = f([s[0] + 0.5 * dt * k2[0], s[1] + 0.5 * dt * k2[1], s[2] + 0.5 * dt * k2[2]]);
      const k4 = f([s[0] + dt * k3[0], s[1] + dt * k3[1], s[2] + dt * k3[2]]);
      return [
        s[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
        s[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
        s[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
      ];
    }
    let a = [1.0, 1.0, 20.0];
    let b = [1.0001, 1.0, 20.0];
    for (let i = 0; i < LORENZ_STEPS; i++) {
      LORENZ_A[i * 3] = a[0]; LORENZ_A[i * 3 + 1] = a[1]; LORENZ_A[i * 3 + 2] = a[2] - 25;
      LORENZ_B[i * 3] = b[0]; LORENZ_B[i * 3 + 1] = b[1]; LORENZ_B[i * 3 + 2] = b[2] - 25;
      a = step(a);
      b = step(b);
    }
  })();

  // Precompute deterministic Galton Board particle paths (binomial n=12 bins -> 13 slots)
  const GALTON_ROWS = 12;
  const GALTON_PARTICLES = Array.from({ length: 340 }, (_, i) => {
    const dirs = [];
    let bin = 0;
    let seed = (i + 1) * 9301 + 49297;
    for (let r = 0; r < GALTON_ROWS; r++) {
      seed = (seed * 16807) % 2147483647;
      const right = (seed / 2147483647) > 0.5 ? 1 : 0;
      dirs.push(right);
      bin += right;
    }
    return {
      spawnT: (i / 340) * 10.8,
      dirs,
      bin
    };
  });

  // Precompute 3D Icosahedron vertices & edges for Abstract Algebra
  const PHI = (1 + Math.sqrt(5)) / 2;
  const ICO_VERTS = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const ICO_EDGES = [];
  for (let i = 0; i < ICO_VERTS.length; i++) {
    for (let j = i + 1; j < ICO_VERTS.length; j++) {
      const d = Math.hypot(
        ICO_VERTS[i][0] - ICO_VERTS[j][0],
        ICO_VERTS[i][1] - ICO_VERTS[j][1],
        ICO_VERTS[i][2] - ICO_VERTS[j][2]
      );
      if (d < 1.15) ICO_EDGES.push([i, j]);
    }
  }

  // Approximate Riemann Zeta along critical line ζ(1/2 + it) via Dirichlet eta (Euler-accelerated)
  function zetaCritical(t) {
    let re = 0, im = 0;
    const N = 42;
    for (let n = 1; n <= N; n++) {
      const sign = (n & 1) ? 1 : -1;
      const amp = sign / Math.sqrt(n);
      const ang = -t * Math.log(n);
      re += amp * Math.cos(ang);
      im += amp * Math.sin(ang);
    }
    // Divide by (1 - 2^(1 - (1/2 + it))) = 1 - sqrt(2)*e^(-it ln 2)
    const dAng = -t * Math.LN2;
    const dRe = 1 - Math.SQRT2 * Math.cos(dAng);
    const dIm = -Math.SQRT2 * Math.sin(dAng);
    const denom = dRe * dRe + dIm * dIm + 1e-6;
    return [(re * dRe + im * dIm) / denom, (im * dRe - re * dIm) / denom];
  }

  function rot3D(x, y, z, rx, ry, rz) {
    // Rotate X
    let y1 = y * Math.cos(rx) - z * Math.sin(rx);
    let z1 = y * Math.sin(rx) + z * Math.cos(rx);
    // Rotate Y
    let x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
    let z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    // Rotate Z
    let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
    let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    return [x3, y3, z2];
  }

  function drawBackdrop(ctx, w, h, globalT, accent, accent2) {
    // Deep observatory gradient
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bg.addColorStop(0, '#0d1429');
    bg.addColorStop(0.55, '#070b17');
    bg.addColorStop(1, '#04060d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle colored nebula glow matching current branch
    const glow1 = ctx.createRadialGradient(w * 0.28, h * 0.32, 0, w * 0.28, h * 0.32, w * 0.42);
    glow1.addColorStop(0, accent + '1c');
    glow1.addColorStop(1, 'transparent');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, w, h);

    const glow2 = ctx.createRadialGradient(w * 0.76, h * 0.68, 0, w * 0.76, h * 0.68, w * 0.42);
    glow2.addColorStop(0, accent2 + '18');
    glow2.addColorStop(1, 'transparent');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling mathematical starfield
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const twinkle = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(globalT * 0.8 + s.phase));
      ctx.fillStyle = `rgba(210, 224, 255, ${twinkle.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFormulaWatermark(ctx, w, h, text, accent, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.94;
    ctx.font = `italic 600 ${Math.round(w * 0.0175)}px "Iowan Old Style", Georgia, serif`;
    ctx.shadowColor = 'rgba(4, 6, 14, 0.95)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'right';
    ctx.fillText(text, w * 0.96, h * 0.08);
    ctx.restore();
  }

  // =========================================================================
  // MOVEMENT I — FOUNDATIONS & MATHEMATICAL LOGIC
  // =========================================================================
  function renderFoundations(ctx, w, h, p, lt, globalT) {
    const cx = w * 0.5, cy = h * 0.5;
    const minD = Math.min(w, h);

    // Phase 1 (0..0.38): Von Neumann nested ordinals expanding from ∅
    const ordCount = Math.min(6, Math.floor(1 + p * 12));
    const vennShift = smoothstep(0.28, 0.52, p);
    const treeReveal = smoothstep(0.38, 0.62, p);
    const godelReveal = smoothstep(0.68, 0.92, p);

    const setCenterX = lerp(cx, w * 0.30, vennShift);
    const setCenterY = lerp(cy, h * 0.52, vennShift);
    const baseR = lerp(minD * 0.34, minD * 0.23, vennShift);

    // Nested von Neumann ordinal rings
    for (let k = ordCount; k >= 1; k--) {
      const frac = k / 6;
      const r = baseR * frac * smoothstep(0, 0.25, p + (6 - k) * 0.03);
      const pulse = 1 + 0.025 * Math.sin(lt * 2.2 - k * 0.7);
      ctx.save();
      ctx.strokeStyle = k === 1 ? '#6ee7f9' : `rgba(110, 231, 249, ${(0.22 + (1 - frac) * 0.45).toFixed(2)})`;
      ctx.lineWidth = k === 1 ? 2.5 : 1.4;
      ctx.fillStyle = `rgba(99, 102, 241, ${(0.04 + (1 - frac) * 0.05).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(setCenterX, setCenterY, r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Center empty set symbol
    ctx.save();
    ctx.font = `600 ${Math.round(minD * 0.075)}px "Iowan Old Style", Georgia, serif`;
    ctx.fillStyle = '#e0f2fe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#6ee7f9';
    ctx.shadowBlur = 18;
    ctx.fillText('∅', setCenterX, setCenterY);
    ctx.restore();

    // Intersecting Venn sets A, B when shifted
    if (vennShift > 0.05) {
      ctx.save();
      ctx.globalAlpha = vennShift * 0.85;
      const vr = minD * 0.14;
      const vx1 = setCenterX - vr * 0.55;
      const vx2 = setCenterX + vr * 0.55;
      const vy = setCenterY - baseR * 0.92;
      ctx.strokeStyle = '#6ee7f9';
      ctx.lineWidth = 1.8;
      ctx.fillStyle = 'rgba(110, 231, 249, 0.09)';
      ctx.beginPath(); ctx.arc(vx1, vy, vr * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.fillStyle = 'rgba(192, 132, 252, 0.09)';
      ctx.beginPath(); ctx.arc(vx2, vy, vr * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.font = `600 ${Math.round(minD * 0.024)}px ui-monospace, monospace`;
      ctx.fillStyle = '#cbd5f5';
      ctx.textAlign = 'center';
      ctx.fillText('A ∩ B', setCenterX, vy + 4);
      ctx.restore();
    }

    // Phase 2: Radiant Deductive Proof Tree on right half
    if (treeReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = treeReveal;
      const rootX = w * 0.67, rootY = h * 0.24;
      const nodes = [
        { x: rootX, y: rootY, label: 'ZFC', depth: 0 },
        { x: rootX - w * 0.12, y: rootY + h * 0.17, label: 'P → Q', depth: 1, parent: 0 },
        { x: rootX + w * 0.12, y: rootY + h * 0.17, label: '∀x (x=x)', depth: 1, parent: 0 },
        { x: rootX - w * 0.18, y: rootY + h * 0.35, label: 'ℕ (Peano)', depth: 2, parent: 1 },
        { x: rootX - w * 0.05, y: rootY + h * 0.35, label: '⊢ Q', depth: 2, parent: 1 },
        { x: rootX + w * 0.06, y: rootY + h * 0.35, label: 'Choice', depth: 2, parent: 2 },
        { x: rootX + w * 0.19, y: rootY + h * 0.35, label: 'Cardinals', depth: 2, parent: 2 },
        { x: rootX - w * 0.11, y: rootY + h * 0.52, label: 'Theorem ⊤', depth: 3, parent: 4 },
        { x: rootX + w * 0.12, y: rootY + h * 0.52, label: 'Continuum', depth: 3, parent: 6 }
      ];

      // Edges with animated truth pulses
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i], par = nodes[n.parent];
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(par.x, par.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();

        // Travelling truth spark
        const spark = (lt * 0.8 + i * 0.27) % 1;
        const sx = lerp(par.x, n.x, spark);
        const sy = lerp(par.y, n.y, spark);
        ctx.fillStyle = '#6ee7f9';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle = '#0c1328';
        ctx.strokeStyle = i === 0 ? '#6ee7f9' : '#818cf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(n.x - 48, n.y - 16, 96, 32, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#eef2ff';
        ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.label, n.x, n.y);
      }
      ctx.restore();
    }

    // Phase 3: Gödel Incompleteness Golden Boundary Ring
    if (godelReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = godelReveal;
      const gx = w * 0.67, gy = h * 0.50;
      const rx = w * 0.27, ry = h * 0.34;
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -lt * 22;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(gx, gy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting unprovable-yet-true Gödel sentence G outside boundary
      const gAng = -0.55 + Math.sin(lt * 0.7) * 0.18;
      const starX = gx + Math.cos(gAng) * (rx + 28);
      const starY = gy + Math.sin(gAng) * (ry + 18);
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(starX, starY, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.font = `600 ${Math.round(minD * 0.023)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.fillText('G (True, ⊬ T)', starX + 12, starY + 4);
      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, '∅ ⊂ {∅} ⊂ … ⊢ ⊤', '#6ee7f9', 0.9);

    return {
      stepIdx: p < 0.35 ? 0 : p < 0.7 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Ordinal', `ω_${ordCount} (${Math.pow(2, ordCount - 1)} sets)`],
        ['Truth State', 'P → Q  [⊤]'],
        ['Provable Nodes', `${Math.round(1 + treeReveal * 8)} / 9`],
        ['Gödel G', godelReveal > 0.3 ? 'True & Undecidable' : 'Inside T']
      ],
      logicState: { p, lt, ordCount, godelReveal }
    };
  }

  // =========================================================================
  // MOVEMENT II — NUMBER THEORY & PRIMES
  // =========================================================================
  function renderNumberTheory(ctx, w, h, p, lt) {
    const minD = Math.min(w, h);
    const spiralAlpha = 1 - smoothstep(0.62, 0.78, p);
    const modAlpha = smoothstep(0.32, 0.46, p) * (1 - smoothstep(0.75, 0.88, p));
    const zetaAlpha = smoothstep(0.65, 0.80, p);

    const activeN = Math.min(MAX_N, Math.max(12, Math.floor(15 + smoothstep(0, 0.6, p) * 780)));
    let latestPrime = 2;
    for (let k = activeN; k >= 2; k--) { if (IS_PRIME[k]) { latestPrime = k; break; } }

    // 1. Sacks Prime Spiral (left-center)
    if (spiralAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = spiralAlpha;
      const sx = lerp(w * 0.5, w * 0.30, smoothstep(0.28, 0.45, p));
      const sy = h * 0.51;
      const scale = minD * 0.0135;

      // Subtle Archimedean spiral guide
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let n = 1; n <= activeN; n += 2) {
        const r = Math.sqrt(n) * scale;
        const a = Math.sqrt(n) * Math.PI * 2;
        const x = sx + r * Math.cos(a);
        const y = sy + r * Math.sin(a);
        if (n === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Plot integers, glowing primes
      for (let n = 1; n <= activeN; n++) {
        const r = Math.sqrt(n) * scale;
        const a = Math.sqrt(n) * Math.PI * 2 + lt * 0.06;
        const x = sx + r * Math.cos(a);
        const y = sy + r * Math.sin(a);
        if (IS_PRIME[n]) {
          const isTwin = (n > 2 && IS_PRIME[n - 2]) || (n + 2 <= MAX_N && IS_PRIME[n + 2]);
          ctx.fillStyle = isTwin ? '#fde047' : '#fb923c';
          ctx.beginPath();
          ctx.arc(x, y, isTwin ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(148, 163, 214, 0.14)';
          ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
      }
      ctx.restore();
    }

    // 2. Modular Multiplication Circle (Times Table Cardioid/Nephroid)
    const modMult = 2 + smoothstep(0.32, 0.80, p) * 3.2;
    if (modAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = modAlpha;
      const mx = w * 0.69, my = h * 0.51, mr = minD * 0.30;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.stroke();

      const M = 144;
      ctx.lineWidth = 1.05;
      for (let k = 0; k < M; k++) {
        const a1 = (k / M) * Math.PI * 2 - Math.PI / 2;
        const a2 = ((k * modMult) % M) / M * Math.PI * 2 - Math.PI / 2;
        const hue = 32 + (k / M) * 28;
        ctx.strokeStyle = `hsla(${hue}, 95%, 64%, 0.42)`;
        ctx.beginPath();
        ctx.moveTo(mx + mr * Math.cos(a1), my + mr * Math.sin(a1));
        ctx.lineTo(mx + mr * Math.cos(a2), my + mr * Math.sin(a2));
        ctx.stroke();
      }

      ctx.font = `600 ${Math.round(minD * 0.023)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(`k ↦ ${modMult.toFixed(2)}·k (mod ${M})`, mx, my + mr + 28);
      ctx.restore();
    }

    // 3. Riemann Zeta Critical Line Spiral ζ(1/2 + it)
    const zetaT = 8 + smoothstep(0.65, 1.0, p) * 27; // passes zeros at 14.13, 21.02, 25.01, 30.42
    if (zetaAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = zetaAlpha;
      const zx = w * 0.50, zy = h * 0.52, zScale = minD * 0.14;

      // Crosshair axes (Re, Im)
      ctx.strokeStyle = 'rgba(148, 163, 214, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(zx - zScale * 2.6, zy); ctx.lineTo(zx + zScale * 2.6, zy);
      ctx.moveTo(zx, zy - zScale * 2.2); ctx.lineTo(zx, zy + zScale * 2.2);
      ctx.stroke();

      // Origin zero highlight ring
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(zx, zy, 8, 0, Math.PI * 2);
      ctx.stroke();

      // Trace ζ(1/2 + it)
      ctx.beginPath();
      let tipX = zx, tipY = zy;
      const steps = 280;
      for (let i = 0; i <= steps; i++) {
        const ti = 0.5 + (i / steps) * zetaT;
        const [re, im] = zetaCritical(ti);
        const px = zx + re * zScale;
        const py = zy - im * zScale;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        tipX = px; tipY = py;
      }
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Glowing tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(`ζ(½ + ${zetaT.toFixed(2)}i)  — Non-trivial Zeros Pass Through 0`, zx, h * 0.16);
      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, 'π(N) ~ N / ln N', '#fbbf24', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.66 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Integers N', `${activeN}`],
        ['Primes π(N)', `${PRIME_PI[activeN]} (last: ${latestPrime})`],
        ['Mod Factor', `m = ${modMult.toFixed(2)}`],
        ['Critical t', `½ + ${zetaT.toFixed(2)}i`]
      ],
      logicState: { p, activeN, piN: PRIME_PI[activeN], zetaT }
    };
  }

  // =========================================================================
  // MOVEMENT III — ABSTRACT ALGEBRA & SYMMETRY
  // =========================================================================
  function renderAlgebra(ctx, w, h, p, lt) {
    const minD = Math.min(w, h);
    const leftX = w * 0.32, rightX = w * 0.70, cy = h * 0.52;

    // 1. Rotating 3D Icosahedral Symmetry Group (A₅) on left
    const rad = minD * 0.24;
    const rx = lt * 0.55, ry = lt * 0.78, rz = lt * 0.25;
    const proj = ICO_VERTS.map(([x, y, z]) => {
      const [x1, y1, z1] = rot3D(x, y, z, rx, ry, rz);
      const persp = 3.2 / (3.2 - z1);
      return [leftX + x1 * rad * persp, cy + y1 * rad * persp, z1];
    });

    // Draw edges sorted by depth
    for (let i = 0; i < ICO_EDGES.length; i++) {
      const [a, b] = ICO_EDGES[i];
      const depth = (proj[a][2] + proj[b][2]) * 0.5;
      const alpha = clamp(0.2 + (depth + 1) * 0.42, 0.14, 0.95);
      ctx.strokeStyle = `rgba(192, 132, 252, ${alpha.toFixed(2)})`;
      ctx.lineWidth = depth > 0 ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(proj[a][0], proj[a][1]);
      ctx.lineTo(proj[b][0], proj[b][1]);
      ctx.stroke();
    }
    for (let i = 0; i < proj.length; i++) {
      const [px, py, pz] = proj[i];
      ctx.fillStyle = pz > 0 ? '#f0abfc' : 'rgba(192,132,252,0.45)';
      ctx.beginPath();
      ctx.arc(px, py, pz > 0 ? 4.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
    ctx.fillStyle = '#e9d5ff';
    ctx.textAlign = 'center';
    ctx.fillText('Icosahedral Group I ≅ A₅  (|G| = 60)', leftX, cy + rad + 42);

    // 2. Dihedral D₆ + Complex Roots of Unity / Galois Permutation Orbits on right
    const gr = minD * 0.24;
    const nRoots = p > 0.6 ? 12 : 6;
    const galoisMult = p > 0.6 ? (Math.floor(lt * 0.8) % 2 === 0 ? 5 : 7) : 1;
    const activeRot = Math.floor(lt * 1.4) % 6;
    const activeRef = Math.floor(lt * 0.7) % 2;

    // Outer symmetry ring
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rightX, cy, gr, 0, Math.PI * 2);
    ctx.stroke();

    // Reflection axis line when s is active
    if (activeRef === 1) {
      const axisAng = (activeRot * Math.PI) / 6;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rightX - Math.cos(axisAng) * gr * 1.18, cy - Math.sin(axisAng) * gr * 1.18);
      ctx.lineTo(rightX + Math.cos(axisAng) * gr * 1.18, cy + Math.sin(axisAng) * gr * 1.18);
      ctx.stroke();
      ctx.restore();
    }

    // Vertices ω_k = e^(2πik/n)
    const pts = [];
    for (let k = 0; k < nRoots; k++) {
      const ang = (k / nRoots) * Math.PI * 2 - Math.PI / 2 + lt * 0.18;
      pts.push([rightX + Math.cos(ang) * gr, cy + Math.sin(ang) * gr]);
    }

    // Polygon & Galois permutation chords
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let k = 0; k <= nRoots; k++) {
      const pt = pts[k % nRoots];
      if (k === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();

    for (let k = 0; k < nRoots; k++) {
      const target = (k * galoisMult + activeRot) % nRoots;
      ctx.strokeStyle = `hsla(${285 + k * (75 / nRoots)}, 90%, 70%, 0.58)`;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(pts[k][0], pts[k][1]);
      ctx.quadraticCurveTo(rightX, cy, pts[target][0], pts[target][1]);
      ctx.stroke();
    }

    for (let k = 0; k < nRoots; k++) {
      const [px, py] = pts[k];
      ctx.fillStyle = k === activeRot ? '#fde047' : '#ec4899';
      ctx.beginPath();
      ctx.arc(px, py, k === activeRot ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#fbcfe8';
    ctx.fillText(
      p > 0.6 ? `Cyclotomic Roots ωₖ (k ↦ ${galoisMult}k mod 12)` : `Dihedral D₆ · Element r^${activeRot}${activeRef ? 's' : ''}`,
      rightX, cy + gr + 42
    );

    drawFormulaWatermark(ctx, w, h, 'D₆ = ⟨r, s | r⁶ = s² = e⟩', '#c084fc', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.66 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Active Group', p > 0.6 ? 'Gal(ℚ(ω₁₂)/ℚ)' : 'Dihedral D₆'],
        ['Order |G|', p > 0.6 ? 'φ(12) = 4' : '12 (6 rot, 6 ref)'],
        ['Generator Op', `g = r^${activeRot}${activeRef ? '·s' : ''}`],
        ['Inverse g⁻¹', activeRef ? `r^${activeRot}·s` : `r^${(6 - activeRot) % 6}`]
      ],
      logicState: { p, activeRot, activeRef }
    };
  }

  // =========================================================================
  // MOVEMENT IV — LINEAR ALGEBRA & VECTOR SPACES
  // =========================================================================
  function renderLinearAlgebra(ctx, w, h, p, lt) {
    const cx = w * 0.5, cy = h * 0.52;
    const unit = Math.min(w, h) * 0.135;

    // Smoothly evolving 2x2 matrix A(t) with guaranteed real eigenvectors for visual clarity
    const phase = p * Math.PI * 2;
    const a = 1.25 + 0.45 * Math.cos(phase);
    const b = 0.55 * Math.sin(phase * 1.1);
    const c = 0.35 * Math.sin(phase * 0.9);
    const d = 0.95 + 0.42 * Math.sin(phase + 0.6);

    const tr = a + d;
    const det = a * d - b * c;
    const disc = tr * tr - 4 * det;
    const realEigs = disc >= 0;
    const sqrtDisc = realEigs ? Math.sqrt(disc) : Math.sqrt(-disc);
    const l1 = realEigs ? (tr + sqrtDisc) / 2 : tr / 2;
    const l2 = realEigs ? (tr - sqrtDisc) / 2 : sqrtDisc / 2;

    const toScreen = (x, y) => [cx + x * unit, cy - y * unit];
    const applyA = (x, y) => [a * x + b * y, c * x + d * y];

    // Faint reference Euclidean grid
    ctx.strokeStyle = 'rgba(148, 163, 214, 0.12)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      const [x1, y1] = toScreen(i, -4); const [x2, y2] = toScreen(i, 4);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const [x3, y3] = toScreen(-6, i); const [x4, y4] = toScreen(6, i);
      ctx.beginPath(); ctx.moveTo(x3, y3); ctx.lineTo(x4, y4); ctx.stroke();
    }

    // Transformed glowing grid A(v)
    for (let i = -5; i <= 5; i++) {
      ctx.strokeStyle = i === 0 ? 'rgba(56, 189, 248, 0.72)' : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = i === 0 ? 2 : 1.15;
      const p1 = toScreen(...applyA(i, -4));
      const p2 = toScreen(...applyA(i, 4));
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();

      const p3 = toScreen(...applyA(-5, i));
      const p4 = toScreen(...applyA(5, i));
      ctx.beginPath(); ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.stroke();
    }

    // Unit square -> Determinant Parallelogram
    const o = toScreen(0, 0);
    const e1 = toScreen(...applyA(1, 0));
    const e2 = toScreen(...applyA(0, 1));
    const e12 = toScreen(...applyA(1, 1));
    ctx.fillStyle = det >= 0 ? 'rgba(45, 212, 191, 0.22)' : 'rgba(251, 113, 133, 0.24)';
    ctx.strokeStyle = det >= 0 ? '#2dd4bf' : '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o[0], o[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e12[0], e12[1]); ctx.lineTo(e2[0], e2[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Unit circle (dashed) -> Transformed SVD Ellipse
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, unit, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let k = 0; k <= 96; k++) {
      const ang = (k / 96) * Math.PI * 2;
      const [tx, ty] = applyA(Math.cos(ang), Math.sin(ang));
      const [sx, sy] = toScreen(tx, ty);
      if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.stroke();

    // Eigenvector span lines (invariant directions in blazing gold!)
    if (realEigs) {
      const eigs = [l1, l2];
      eigs.forEach((lam, idx) => {
        let vx = b, vy = lam - a;
        if (Math.hypot(vx, vy) < 1e-3) { vx = lam - d; vy = c; }
        if (Math.hypot(vx, vy) < 1e-3) { vx = idx === 0 ? 1 : 0; vy = idx === 0 ? 0 : 1; }
        const len = Math.hypot(vx, vy);
        vx /= len; vy /= len;

        const [x1, y1] = toScreen(-vx * 3.5, -vy * 3.5);
        const [x2, y2] = toScreen(vx * 3.5, vy * 3.5);
        ctx.save();
        ctx.strokeStyle = idx === 0 ? 'rgba(253, 224, 71, 0.78)' : 'rgba(251, 146, 60, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 5]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.setLineDash([]);

        // Scaled eigenvector arrow A*v = lam*v
        const [ax, ay] = toScreen(vx * lam, vy * lam);
        ctx.strokeStyle = idx === 0 ? '#fde047' : '#fb923c';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(ax, ay); ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();

        ctx.font = `600 ${Math.round(Math.min(w, h) * 0.022)}px ui-monospace, monospace`;
        ctx.fillText(`λ${idx + 1}=${lam.toFixed(2)}`, ax + 10, ay - 8);
        ctx.restore();
      });
    }

    // Basis vectors î and ĵ after transformation
    function drawArrow(from, to, color, label) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(to[0], to[1]); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(to[0], to[1], 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 ${Math.round(Math.min(w, h) * 0.023)}px ui-monospace, monospace`;
      ctx.fillText(label, to[0] + 8, to[1] - 6);
    }
    drawArrow(o, e1, '#38bdf8', 'Aî');
    drawArrow(o, e2, '#2dd4bf', 'Aĵ');

    drawFormulaWatermark(ctx, w, h, `det(A) = ${det.toFixed(2)}`, '#38bdf8', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.66 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Matrix A', `${a.toFixed(2)}, ${b.toFixed(2)} / ${c.toFixed(2)}, ${d.toFixed(2)}`],
        ['det(A)', `${det.toFixed(3)} (area)`],
        ['tr(A)', `${tr.toFixed(3)}`],
        ['Eigenvalues', realEigs ? `${l1.toFixed(2)}, ${l2.toFixed(2)}` : `${l1.toFixed(2)} ± ${l2.toFixed(2)}i`]
      ],
      logicState: { a, b, c, d, det, tr, l1, l2, realEigs }
    };
  }

  // =========================================================================
  // MOVEMENT V — EUCLIDEAN TO NON-EUCLIDEAN GEOMETRY
  // =========================================================================
  function renderGeometry(ctx, w, h, p, lt) {
    const cx = w * 0.5, cy = h * 0.52;
    const minD = Math.min(w, h);
    const R = minD * 0.33;

    // 3 seamless eras: Euclidean (0..0.34), Spherical K>0 (0.34..0.67), Hyperbolic Poincaré Disk K<0 (0.67..1.0)
    const eucAlpha = 1 - smoothstep(0.28, 0.38, p);
    const sphAlpha = smoothstep(0.28, 0.38, p) * (1 - smoothstep(0.62, 0.72, p));
    const hypAlpha = smoothstep(0.62, 0.72, p);

    let K = 0;
    let angleSum = 180;
    if (p < 0.33) { K = 0; angleSum = 180; }
    else if (p < 0.67) {
      const sp = smoothstep(0.33, 0.50, p);
      K = lerp(0, 1.0, sp);
      angleSum = 180 + K * 54;
    } else {
      const hp = smoothstep(0.67, 0.84, p);
      K = lerp(0, -1.0, hp);
      angleSum = 180 + K * 72;
    }

    // 1. Euclidean: Pythagorean construction + Golden Spiral
    if (eucAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = eucAlpha;
      const sideA = minD * 0.21, sideB = minD * 0.28;
      const x0 = cx - sideB * 0.45, y0 = cy + sideA * 0.48;
      const pA = [x0, y0], pB = [x0 + sideB, y0], pC = [x0, y0 - sideA];

      // Squares on legs a, b
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.fillRect(x0 - sideA, y0 - sideA, sideA, sideA);
      ctx.strokeRect(x0 - sideA, y0 - sideA, sideA, sideA);

      ctx.fillStyle = 'rgba(163, 230, 53, 0.12)';
      ctx.strokeStyle = '#a3e635';
      ctx.fillRect(x0, y0, sideB, sideB * 0.55); // clipped visually nicely
      ctx.strokeRect(x0, y0, sideB, sideB * 0.55);

      // Hypotenuse rotated square
      const dx = pB[0] - pC[0], dy = pB[1] - pC[1];
      const nx = dy, ny = -dx;
      ctx.fillStyle = 'rgba(110, 231, 249, 0.13)';
      ctx.strokeStyle = '#6ee7f9';
      ctx.beginPath();
      ctx.moveTo(pC[0], pC[1]);
      ctx.lineTo(pB[0], pB[1]);
      ctx.lineTo(pB[0] + nx * 0.65, pB[1] + ny * 0.65);
      ctx.lineTo(pC[0] + nx * 0.65, pC[1] + ny * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right triangle itself
      ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pA[0], pA[1]); ctx.lineTo(pB[0], pB[1]); ctx.lineTo(pC[0], pC[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Compass arc construction
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pA[0], pA[1], sideB, -Math.PI * 0.65, 0.15);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#a7f3d0';
      ctx.textAlign = 'center';
      ctx.fillText('Euclidean Plane (K = 0) · α + β + γ = 180°', cx, h * 0.16);
      ctx.restore();
    }

    // 2. Spherical Geometry (K > 0) — 3D wireframe sphere + glowing geodesic triangle
    if (sphAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = sphAlpha;
      const rotY = lt * 0.55;
      const rotX = 0.35;

      // Latitude & Longitude lines
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.24)';
      ctx.lineWidth = 1.1;
      for (let lat = -60; lat <= 60; lat += 30) {
        const phi = (lat * Math.PI) / 180;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const th = (i / 72) * Math.PI * 2;
          const [x, y, z] = rot3D(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th), rotX, rotY, 0);
          const sx = cx + x * R, sy = cy - y * R;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (let lon = 0; lon < 180; lon += 30) {
        const th = (lon * Math.PI) / 180;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const phi = (i / 72) * Math.PI * 2;
          const [x, y, z] = rot3D(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th), rotX, rotY, 0);
          const sx = cx + x * R, sy = cy - y * R;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Outer limb
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      // Spherical triangle (North Pole -> (0,0) -> (0, 90°)) with 3 right angles = 270°!
      const v1 = [0, 1, 0], v2 = [1, 0, 0], v3 = [0, 0, 1];
      const drawSphEdge = (a, b) => {
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const f = i / 36;
          let x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), z = lerp(a[2], b[2], f);
          const l = Math.hypot(x, y, z);
          [x, y, z] = rot3D(x / l, y / l, z / l, rotX, rotY, 0);
          const sx = cx + x * R, sy = cy - y * R;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      };
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 12;
      drawSphEdge(v1, v2); drawSphEdge(v2, v3); drawSphEdge(v3, v1);

      ctx.shadowBlur = 0;
      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(`Spherical Space (K > 0) · Geodesic Triangle = ${angleSum.toFixed(1)}° > 180°`, cx, h * 0.14);
      ctx.restore();
    }

    // 3. Hyperbolic Geometry (K < 0) — Poincaré Disk Geodesic Tessellation
    if (hypAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = hypAlpha;

      // Clip to Poincaré Disk boundary
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.06)';
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // Orthogonal hyperbolic geodesics at 3 recursive shells
      const rot = lt * 0.14;
      const shells = [
        { count: 7, dist: 1.38, color: 'rgba(52, 211, 153, 0.82)', lw: 2.0 },
        { count: 14, dist: 1.14, color: 'rgba(163, 230, 53, 0.56)', lw: 1.4 },
        { count: 28, dist: 1.055, color: 'rgba(110, 231, 249, 0.36)', lw: 1.0 }
      ];
      shells.forEach((sh, si) => {
        ctx.strokeStyle = sh.color;
        ctx.lineWidth = sh.lw;
        const d = sh.dist * R;
        // Orthogonal circle radius satisfies r_orth^2 + R^2 = d^2
        const rOrth = Math.sqrt(Math.max(10, d * d - R * R));
        for (let k = 0; k < sh.count; k++) {
          const ang = (k / sh.count) * Math.PI * 2 + rot * (si % 2 === 0 ? 1 : -0.7);
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, rOrth, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // Highlighted central hyperbolic triangle curving inward (< 180°)
      const tPts = [0, 1, 2].map(k => {
        const a = (k / 3) * Math.PI * 2 + rot - Math.PI / 2;
        return [cx + Math.cos(a) * R * 0.56, cy + Math.sin(a) * R * 0.56];
      });
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(tPts[0][0], tPts[0][1]);
      ctx.quadraticCurveTo(cx, cy, tPts[1][0], tPts[1][1]);
      ctx.quadraticCurveTo(cx, cy, tPts[2][0], tPts[2][1]);
      ctx.quadraticCurveTo(cx, cy, tPts[0][0], tPts[0][1]);
      ctx.stroke();

      ctx.restore();

      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#a7f3d0';
      ctx.textAlign = 'center';
      ctx.fillText(`Poincaré Hyperbolic Disk (K < 0) · Triangle Sum = ${angleSum.toFixed(1)}° < 180°`, cx, h * 0.14);
      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, `K = ${K >= 0 ? '+' : ''}${K.toFixed(2)}`, '#34d399', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Curvature K', `${K >= 0 ? '+' : ''}${K.toFixed(3)}`],
        ['Triangle Sum', `${angleSum.toFixed(1)}°`],
        ['Parallels', K === 0 ? 'Unique (1)' : K > 0 ? 'None (0)' : 'Infinite (∞)'],
        ['Geometry', K === 0 ? 'Euclidean' : K > 0 ? 'Spherical' : 'Hyperbolic']
      ],
      logicState: { p, K, angleSum }
    };
  }

  // =========================================================================
  // MOVEMENT VI — CALCULUS & HARMONIC ANALYSIS
  // =========================================================================
  function renderAnalysis(ctx, w, h, p, lt) {
    const minD = Math.min(w, h);
    const calcAlpha = 1 - smoothstep(0.48, 0.60, p);
    const fourierAlpha = smoothstep(0.46, 0.60, p);

    const f = (x) => Math.sin(x) + 0.48 * Math.sin(2.1 * x + 0.4) + 0.25 * Math.cos(0.7 * x);
    const df = (x) => Math.cos(x) + 0.48 * 2.1 * Math.cos(2.1 * x + 0.4) - 0.25 * 0.7 * Math.sin(0.7 * x);

    const nRects = Math.round(4 + smoothstep(0.05, 0.50, p) * 68);
    const xProbe = -2.2 + smoothstep(0.0, 0.55, p) * 5.2;
    const slope = df(xProbe);
    const riemannErr = 0.42 / Math.pow(nRects, 1.35);

    // 1. Calculus: Riemann Integral Convergence + Live Tangent Derivative
    if (calcAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = calcAlpha;
      const ox = w * 0.5, oy = h * 0.56;
      const sx = w * 0.115, sy = h * 0.165;
      const aX = -3.0, bX = 3.0;

      // Axes
      ctx.strokeStyle = 'rgba(148, 163, 214, 0.3)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(w * 0.10, oy); ctx.lineTo(w * 0.90, oy);
      ctx.moveTo(ox, h * 0.16); ctx.lineTo(ox, h * 0.86);
      ctx.stroke();

      // Riemann rectangles
      const dx = (bX - aX) / nRects;
      for (let i = 0; i < nRects; i++) {
        const xm = aX + (i + 0.5) * dx;
        const ym = f(xm);
        const rx = ox + (aX + i * dx) * sx;
        const rw = dx * sx;
        const rh = ym * sy;
        ctx.fillStyle = ym >= 0 ? 'rgba(96, 165, 250, 0.24)' : 'rgba(34, 211, 238, 0.22)';
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
        ctx.lineWidth = nRects > 40 ? 0.5 : 1.1;
        ctx.fillRect(rx, ym >= 0 ? oy - rh : oy, rw, Math.abs(rh));
        ctx.strokeRect(rx, ym >= 0 ? oy - rh : oy, rw, Math.abs(rh));
      }

      // Smooth curve f(x)
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = -3.4 + (i / 200) * 6.8;
        const px = ox + x * sx, py = oy - f(x) * sy;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Tangent line surfing f(x) at xProbe
      const px = ox + xProbe * sx, py = oy - f(xProbe) * sy;
      const tanLen = 0.95;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ox + (xProbe - tanLen) * sx, oy - (f(xProbe) - slope * tanLen) * sy);
      ctx.lineTo(ox + (xProbe + tanLen) * sx, oy - (f(xProbe) + slope * tanLen) * sy);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fde047';
      ctx.fillText(`f′(x) = ${slope.toFixed(2)}`, px + 12, py - 14);
      ctx.restore();
    }

    // 2. Fourier Epicycles synthesizing a complex harmonic star-curve + trailing wave
    const harmonics = [
      { k: 1, r: 0.165, phase: 0 },
      { k: -3, r: 0.072, phase: 0.4 },
      { k: 5, r: 0.044, phase: 1.1 },
      { k: -7, r: 0.028, phase: 0.2 },
      { k: 9, r: 0.019, phase: 2.1 },
      { k: -11, r: 0.013, phase: 0.8 }
    ];
    if (fourierAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = fourierAlpha;
      const ex = w * 0.34, ey = h * 0.52;
      const waveStart = w * 0.60, waveEnd = w * 0.93;
      const theta = lt * 1.15;

      // Draw full synthesized curve ghost + live epicycle chain
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.30)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 260; i++) {
        const a = (i / 260) * Math.PI * 2;
        let x = ex, y = ey;
        for (const hrm of harmonics) {
          x += Math.cos(hrm.k * a + hrm.phase) * hrm.r * minD;
          y += Math.sin(hrm.k * a + hrm.phase) * hrm.r * minD;
        }
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      // Active spinning phasor circles
      let cxp = ex, cyp = ey;
      for (let i = 0; i < harmonics.length; i++) {
        const hrm = harmonics[i];
        const rad = hrm.r * minD;
        ctx.strokeStyle = `rgba(96, 165, 250, ${(0.55 - i * 0.07).toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(cxp, cyp, rad, 0, Math.PI * 2); ctx.stroke();

        const nx = cxp + Math.cos(hrm.k * theta + hrm.phase) * rad;
        const ny = cyp + Math.sin(hrm.k * theta + hrm.phase) * rad;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.lineTo(nx, ny); ctx.stroke();
        cxp = nx; cyp = ny;
      }

      // Connector beam from epicycle tip to scrolling waveform
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.lineTo(waveStart, cyp); ctx.stroke();
      ctx.setLineDash([]);

      // Unfurling time-domain waveform on the right
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const frac = i / 180;
        const a = theta - frac * Math.PI * 3.2;
        let wy = ey;
        for (const hrm of harmonics) wy += Math.sin(hrm.k * a + hrm.phase) * hrm.r * minD;
        const wx = lerp(waveStart, waveEnd, frac);
        if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Glowing tip
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(cxp, cyp, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(waveStart, cyp, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, '∫ f′(x)dx = f(b) − f(a)', '#60a5fa', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.66 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Riemann n', `${nRects} slices`],
        ['Error εₙ', `${riemannErr.toExponential(1)}`],
        ['Slope f′(x)', `${slope.toFixed(3)}`],
        ['Harmonics', `${harmonics.length} epicycles`]
      ],
      logicState: { p, nRects, riemannErr, harmonics }
    };
  }

  // =========================================================================
  // MOVEMENT VII — TOPOLOGY & MANIFOLDS
  // =========================================================================
  function renderTopology(ctx, w, h, p, lt) {
    const cx = w * 0.5, cy = h * 0.52;
    const minD = Math.min(w, h);
    const scale = minD * 0.255;

    // Smooth morph across 3 topological surfaces:
    // 0.00..0.33 Sphere S² (g=0, χ=2)
    // 0.33..0.67 Torus T² (g=1, χ=0)
    // 0.67..1.00 Möbius Strip (non-orientable, χ=0, 1 side)
    const morphTorus = smoothstep(0.22, 0.42, p);
    const morphMobius = smoothstep(0.62, 0.78, p);

    const rotX = 0.52 + Math.sin(lt * 0.45) * 0.16;
    const rotY = lt * 0.52;

    function surfacePoint(u, v) {
      // Sphere S²
      const phi = (v - 0.5) * Math.PI;
      const sx = Math.cos(phi) * Math.cos(u);
      const sy = Math.sin(phi);
      const sz = Math.cos(phi) * Math.sin(u);

      // Torus T²
      const R = 0.92, r = 0.38;
      const tv = v * Math.PI * 2;
      const tx = (R + r * Math.cos(tv)) * Math.cos(u);
      const ty = r * Math.sin(tv);
      const tz = (R + r * Math.cos(tv)) * Math.sin(u);

      // Blend Sphere -> Torus
      let x = lerp(sx, tx, morphTorus);
      let y = lerp(sy, ty, morphTorus);
      let z = lerp(sz, tz, morphTorus);

      // Blend -> Möbius Strip
      if (morphMobius > 0.001) {
        const mv = (v - 0.5) * 0.72;
        const halfU = u * 0.5;
        const mx = (0.95 + mv * Math.cos(halfU)) * Math.cos(u);
        const my = mv * Math.sin(halfU);
        const mz = (0.95 + mv * Math.cos(halfU)) * Math.sin(u);
        x = lerp(x, mx, morphMobius);
        y = lerp(y, my, morphMobius);
        z = lerp(z, mz, morphMobius);
      }
      return rot3D(x, y, z, rotX, rotY, 0.18);
    }

    const uSteps = 44, vSteps = 18;
    // Draw U-curves
    for (let j = 0; j <= vSteps; j++) {
      const v = j / vSteps;
      ctx.beginPath();
      for (let i = 0; i <= uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        const [x, y, z] = surfacePoint(u, v);
        const persp = 3.6 / (3.6 - z);
        const px = cx + x * scale * persp;
        const py = cy - y * scale * persp;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      const isEdge = (j === 0 || j === vSteps);
      ctx.strokeStyle = isEdge && morphMobius > 0.5 ? '#fde047' : `rgba(244, 114, 182, ${(0.28 + 0.35 * Math.sin(v * Math.PI)).toFixed(2)})`;
      ctx.lineWidth = isEdge && morphMobius > 0.5 ? 2.6 : 1.15;
      ctx.stroke();
    }

    // Draw V-curves
    for (let i = 0; i < uSteps; i += 2) {
      const u = (i / uSteps) * Math.PI * 2;
      ctx.beginPath();
      for (let j = 0; j <= vSteps; j++) {
        const v = j / vSteps;
        const [x, y, z] = surfacePoint(u, v);
        const persp = 3.6 / (3.6 - z);
        const px = cx + x * scale * persp;
        const py = cy - y * scale * persp;
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Travelling explorer dot tracing non-orientability on Möbius strip or fundamental loop on Torus
    const traceU = (lt * 1.45) % (Math.PI * 4);
    const [tx, ty, tz] = surfacePoint(traceU % (Math.PI * 2), 0.5);
    const tPersp = 3.6 / (3.6 - tz);
    const dotX = cx + tx * scale * tPersp;
    const dotY = cy - ty * scale * tPersp;
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const surfaceName = morphMobius > 0.5 ? 'Möbius Band (1-Sided, Non-Orientable)' : morphTorus > 0.5 ? 'Torus T² (Genus g = 1, χ = 0)' : 'Sphere S² (Genus g = 0, χ = 2)';
    const chi = morphMobius > 0.5 ? 0 : morphTorus > 0.5 ? 0 : 2;
    const genus = morphMobius > 0.5 ? 'Non-orientable' : morphTorus > 0.5 ? 'g = 1' : 'g = 0';
    const betti = morphMobius > 0.5 ? '(1, 1, 0)' : morphTorus > 0.5 ? '(1, 2, 1)' : '(1, 0, 1)';

    ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
    ctx.fillStyle = '#fbcfe8';
    ctx.textAlign = 'center';
    ctx.fillText(surfaceName, cx, h * 0.14);

    drawFormulaWatermark(ctx, w, h, `χ = V − E + F = ${chi}`, '#f472b6', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Manifold', morphMobius > 0.5 ? 'Möbius Strip' : morphTorus > 0.5 ? 'Torus T²' : 'Sphere S²'],
        ['Euler χ', `${chi}`],
        ['Genus / Orient', genus],
        ['Betti β₀,₁,₂', betti]
      ],
      logicState: { p, morphTorus, morphMobius, chi, betti }
    };
  }

  // =========================================================================
  // MOVEMENT VIII — PROBABILITY, STATISTICS & INFORMATION
  // =========================================================================
  function renderProbability(ctx, w, h, p, lt) {
    const minD = Math.min(w, h);
    const boardCx = w * 0.50;
    const topY = h * 0.17;
    const pegAreaH = h * 0.36;
    const binBottomY = h * 0.84;
    const binMaxH = h * 0.27;
    const spacingX = minD * 0.044;
    const spacingY = pegAreaH / GALTON_ROWS;

    // Draw Pascal / Galton triangular peg lattice
    for (let r = 0; r < GALTON_ROWS; r++) {
      for (let c = 0; c <= r; c++) {
        const px = boardCx + (c - r * 0.5) * spacingX;
        const py = topY + r * spacingY;
        ctx.fillStyle = 'rgba(148, 163, 214, 0.45)';
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tally landed balls & animate falling balls deterministically from local time lt
    const bins = new Array(GALTON_ROWS + 1).fill(0);
    let landedCount = 0;
    const fallDuration = 2.0;

    for (let i = 0; i < GALTON_PARTICLES.length; i++) {
      const ball = GALTON_PARTICLES[i];
      const age = lt - ball.spawnT;
      if (age < 0) continue;
      if (age >= fallDuration) {
        bins[ball.bin]++;
        landedCount++;
      } else {
        // Compute current peg row position
        const prog = age / fallDuration;
        const exactRow = prog * GALTON_ROWS;
        const rowIdx = Math.min(GALTON_ROWS - 1, Math.floor(exactRow));
        const frac = exactRow - rowIdx;
        let offset = 0;
        for (let r = 0; r < rowIdx; r++) offset += ball.dirs[r] ? 0.5 : -0.5;
        const nextOffset = offset + (ball.dirs[rowIdx] ? 0.5 : -0.5);
        const curOff = lerp(offset, nextOffset, frac);
        const bx = boardCx + curOff * spacingX;
        const by = topY + exactRow * spacingY - Math.sin(frac * Math.PI) * 5;

        ctx.fillStyle = '#5eead4';
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw empirical histogram bars
    const maxBinCount = Math.max(18, ...bins);
    let sum = 0, sumSq = 0;
    for (let b = 0; b <= GALTON_ROWS; b++) {
      sum += b * bins[b];
      sumSq += b * b * bins[b];
    }
    const mean = landedCount > 0 ? sum / landedCount : 6.0;
    const variance = landedCount > 1 ? Math.max(0.1, sumSq / landedCount - mean * mean) : 3.0;

    // Entropy H(X) of empirical distribution
    let entropy = 0;
    if (landedCount > 0) {
      for (let b = 0; b <= GALTON_ROWS; b++) {
        if (bins[b] > 0) {
          const prob = bins[b] / landedCount;
          entropy -= prob * Math.log2(prob);
        }
      }
    }

    const barW = spacingX * 0.72;
    for (let b = 0; b <= GALTON_ROWS; b++) {
      const bx = boardCx + (b - GALTON_ROWS * 0.5) * spacingX - barW * 0.5;
      const bh = (bins[b] / maxBinCount) * binMaxH;
      const grad = ctx.createLinearGradient(bx, binBottomY - bh, bx, binBottomY);
      grad.addColorStop(0, '#2dd4bf');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(bx, binBottomY - bh, barW, bh);
      ctx.strokeStyle = 'rgba(153, 246, 228, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, binBottomY - bh, barW, bh);
    }

    // Theoretical Gaussian Bell Curve N(6, 3) overlaid in glowing gold!
    const bellAlpha = smoothstep(0.15, 0.45, p);
    if (bellAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = bellAlpha;
      const mu = GALTON_ROWS * 0.5;
      const sigma = Math.sqrt(GALTON_ROWS * 0.25);
      const peakScale = binMaxH * 0.96;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const xVal = -1 + (i / 140) * (GALTON_ROWS + 2);
        const gauss = Math.exp(-0.5 * Math.pow((xVal - mu) / sigma, 2));
        const gx = boardCx + (xVal - mu) * spacingX;
        const gy = binBottomY - gauss * peakScale;
        if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Baseline
    ctx.strokeStyle = 'rgba(148, 163, 214, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(boardCx - (GALTON_ROWS * 0.5 + 1.2) * spacingX, binBottomY);
    ctx.lineTo(boardCx + (GALTON_ROWS * 0.5 + 1.2) * spacingX, binBottomY);
    ctx.stroke();

    drawFormulaWatermark(ctx, w, h, `H(X) = ${entropy.toFixed(2)} bits`, '#2dd4bf', 0.9);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Samples N', `${landedCount} / ${GALTON_PARTICLES.length}`],
        ['Empirical μ', `${mean.toFixed(2)} (theory 6.00)`],
        ['Variance σ²', `${variance.toFixed(2)} (theory 3.00)`],
        ['Entropy H(X)', `${entropy.toFixed(2)} bits`]
      ],
      logicState: { p, bins, landedCount, mean, entropy }
    };
  }

  // =========================================================================
  // MOVEMENT IX — DYNAMICAL SYSTEMS, CHAOS & COMPUTATION
  // =========================================================================
  function renderChaosComputation(ctx, w, h, p, lt) {
    const minD = Math.min(w, h);
    const cx = w * 0.50, cy = h * 0.46;
    const scale = minD * 0.015;

    // 1. Dual-trajectory Lorenz Strange Attractor (Butterfly Effect)
    const maxStep = Math.max(20, Math.min(LORENZ_STEPS - 1, Math.floor(p * LORENZ_STEPS)));
    const rotY = lt * 0.28 + 0.4;
    const rotX = 0.26;

    function drawOrbit(buf, color, glow) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.85;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const start = Math.max(0, maxStep - 950);
      for (let i = start; i <= maxStep; i += 2) {
        const [rx, ry, rz] = rot3D(buf[i * 3], buf[i * 3 + 1], buf[i * 3 + 2], rotX, rotY, 0);
        const px = cx + rx * scale;
        const py = cy - rz * scale * 0.85 - ry * scale * 0.15;
        if (i === start) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Head spark
      const [hx, hy, hz] = rot3D(buf[maxStep * 3], buf[maxStep * 3 + 1], buf[maxStep * 3 + 2], rotX, rotY, 0);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + hx * scale, cy - hz * scale * 0.85 - hy * scale * 0.15, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawOrbit(LORENZ_A, 'rgba(56, 189, 248, 0.85)', '#38bdf8');
    drawOrbit(LORENZ_B, 'rgba(251, 113, 133, 0.88)', '#fb7185');

    // Compute exact Euclidean divergence between the two orbits
    const dx = LORENZ_A[maxStep * 3] - LORENZ_B[maxStep * 3];
    const dy = LORENZ_A[maxStep * 3 + 1] - LORENZ_B[maxStep * 3 + 1];
    const dz = LORENZ_A[maxStep * 3 + 2] - LORENZ_B[maxStep * 3 + 2];
    const sep = Math.hypot(dx, dy, dz);

    // 2. Turing Machine Tape & Read/Write Head along bottom (computation layer)
    const tapeReveal = smoothstep(0.45, 0.65, p);
    const tapeStep = Math.floor(lt * 3.5);
    const headPos = 5 + ((tapeStep % 7) - 3);
    if (tapeReveal > 0.02) {
      ctx.save();
      ctx.globalAlpha = tapeReveal;
      const cellW = Math.min(44, w * 0.042);
      const cellH = cellW * 0.82;
      const numCells = 11;
      const startX = cx - (numCells * cellW) * 0.5;
      const tapeY = h * 0.77;

      for (let i = 0; i < numCells; i++) {
        const x = startX + i * cellW;
        const isHead = (i === headPos);
        const bit = ((i * 7 + tapeStep + (i === headPos ? 1 : 0)) % 2);
        ctx.fillStyle = isHead ? 'rgba(251, 113, 133, 0.28)' : 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = isHead ? '#fb7185' : 'rgba(148, 163, 214, 0.35)';
        ctx.lineWidth = isHead ? 2.2 : 1.1;
        ctx.fillRect(x, tapeY, cellW - 3, cellH);
        ctx.strokeRect(x, tapeY, cellW - 3, cellH);

        ctx.fillStyle = isHead ? '#ffffff' : '#cbd5f5';
        ctx.font = `700 ${Math.round(cellH * 0.52)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(bit), x + (cellW - 3) * 0.5, tapeY + cellH * 0.52);
      }

      // Head pointer triangle
      const hx = startX + headPos * cellW + (cellW - 3) * 0.5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(hx, tapeY - 4);
      ctx.lineTo(hx - 7, tapeY - 15);
      ctx.lineTo(hx + 7, tapeY - 15);
      ctx.closePath();
      ctx.fill();

      ctx.font = `600 ${Math.round(minD * 0.019)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fda4af';
      ctx.textAlign = 'center';
      ctx.fillText(`Turing State q_${tapeStep % 4} · δ(q, s) → (q′, s′, ${tapeStep % 2 ? 'R' : 'L'})`, cx, tapeY + cellH + 18);
      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, `‖Δr(t)‖ = ${sep.toFixed(3)}`, '#fb7185', 0.9);

    return {
      stepIdx: p < 0.38 ? 0 : p < 0.68 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Initial Δr₀', '1.00 × 10⁻⁴'],
        ['Current ‖Δr‖', `${sep.toFixed(4)}`],
        ['Lyapunov λ', '≈ +0.906 / s'],
        ['Turing Head', `q_${tapeStep % 4} @ cell ${headPos}`]
      ],
      logicState: { p, sep, tapeStep, headPos }
    };
  }

  // =========================================================================
  // MOVEMENT X — CATEGORY THEORY & THE GRAND UNIFIED FAMILY TREE
  // =========================================================================
  const FAMILY_NODES = [
    { name: 'Logic & Sets', short: 'Logic', color: '#6ee7f9' },
    { name: 'Number Theory', short: 'Numbers', color: '#fbbf24' },
    { name: 'Abstract Algebra', short: 'Algebra', color: '#c084fc' },
    { name: 'Linear Algebra', short: 'Linear', color: '#38bdf8' },
    { name: 'Geometry', short: 'Geometry', color: '#34d399' },
    { name: 'Calculus & Analysis', short: 'Analysis', color: '#60a5fa' },
    { name: 'Topology', short: 'Topology', color: '#f472b6' },
    { name: 'Probability & Info', short: 'Probability', color: '#2dd4bf' },
    { name: 'Chaos & Compute', short: 'Computation', color: '#fb7185' }
  ];

  const FUNCTOR_BRIDGES = [
    [6, 2, 'Algebraic Topology (π₁)'],
    [1, 5, 'Analytic Number Theory (ζ)'],
    [4, 5, 'Differential Geometry'],
    [0, 8, 'Curry–Howard Isomorphism'],
    [3, 7, 'Information Geometry'],
    [2, 1, 'Algebraic Number Theory'],
    [5, 7, 'Stochastic Calculus'],
    [6, 4, 'Riemannian Manifolds'],
    [8, 7, 'Algorithmic Probability']
  ];

  function renderCategoryUnity(ctx, w, h, p, lt) {
    const cx = w * 0.50, cy = h * 0.50;
    const minD = Math.min(w, h);
    const orbitRx = w * 0.34, orbitRy = h * 0.34;
    const spin = lt * 0.08;
    const expand = smoothstep(0.0, 0.25, p);

    // Compute positions of the 9 branch planets
    const pos = FAMILY_NODES.map((node, i) => {
      const ang = (i / FAMILY_NODES.length) * Math.PI * 2 - Math.PI / 2 + spin;
      return {
        ...node,
        x: cx + Math.cos(ang) * orbitRx * expand,
        y: cy + Math.sin(ang) * orbitRy * expand
      };
    });

    // Subtle cosmic mandala rings
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitRx * expand, orbitRy * expand, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Radial spokes from Category Theory center to every branch
    for (let i = 0; i < pos.length; i++) {
      const n = pos[i];
      ctx.strokeStyle = n.color + '44';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    }

    // Illuminated cross-branch Functor Bridges!
    const activeBridgeCount = Math.min(FUNCTOR_BRIDGES.length, Math.floor(smoothstep(0.14, 0.76, p) * (FUNCTOR_BRIDGES.length + 1)));
    const highlightIdx = activeBridgeCount > 0 ? Math.min(FUNCTOR_BRIDGES.length - 1, Math.floor(lt * 0.65) % activeBridgeCount) : 0;

    for (let i = 0; i < activeBridgeCount; i++) {
      const [u, v] = FUNCTOR_BRIDGES[i];
      const a = pos[u], b = pos[v];
      const isHighlight = (i === highlightIdx);
      ctx.save();
      ctx.strokeStyle = isHighlight ? '#fde047' : 'rgba(253, 224, 71, 0.28)';
      ctx.lineWidth = isHighlight ? 2.8 : 1.3;
      if (isHighlight) {
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.stroke();

      // Travelling morphism photon along highlighted bridge
      if (isHighlight) {
        const s = (lt * 0.9) % 1;
        const qx = (1 - s) * (1 - s) * a.x + 2 * (1 - s) * s * cx + s * s * b.x;
        const qy = (1 - s) * (1 - s) * a.y + 2 * (1 - s) * s * cy + s * s * b.y;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(qx, qy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Draw the 9 branch nodes
    for (let i = 0; i < pos.length; i++) {
      const n = pos[i];
      ctx.save();
      ctx.fillStyle = '#0a1022';
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(n.x, n.y, minD * 0.036, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f8fafc';
      ctx.font = `600 ${Math.round(minD * 0.020)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.short, n.x, n.y + minD * 0.056);
      ctx.restore();
    }

    // Center Golden Nexus: Category Theory
    ctx.save();
    const nexusR = minD * 0.072;
    const nexusGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, nexusR * 1.4);
    nexusGrad.addColorStop(0, '#fef08a');
    nexusGrad.addColorStop(0.55, '#eab308');
    nexusGrad.addColorStop(1, 'rgba(234, 179, 8, 0)');
    ctx.fillStyle = nexusGrad;
    ctx.beginPath(); ctx.arc(cx, cy, nexusR * 1.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0c1226';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, nexusR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.font = `700 ${Math.round(minD * 0.022)}px "Iowan Old Style", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CATEGORY', cx, cy - 8);
    ctx.fillText('THEORY', cx, cy + 12);
    ctx.restore();

    // Highlighted bridge caption banner
    const activeBridge = FUNCTOR_BRIDGES[highlightIdx];
    const finaleFade = smoothstep(0.76, 0.92, p);

    if (activeBridge && finaleFade < 0.85) {
      ctx.save();
      ctx.globalAlpha = 1 - finaleFade;
      ctx.font = `600 ${Math.round(minD * 0.024)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.fillText(`Active Functor: ${activeBridge[2]}`, cx, h * 0.11);
      ctx.restore();
    }

    // Majestic Closing Title Card in last 22% of movement X
    if (finaleFade > 0.02) {
      ctx.save();
      ctx.globalAlpha = finaleFade * 0.72;
      ctx.fillStyle = '#040712';
      ctx.fillRect(0, 0, w, h);

      ctx.globalAlpha = finaleFade;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#fef9c3';
      ctx.font = `600 ${Math.round(minD * 0.072)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillText('MATHEMATICS', cx, cy - minD * 0.045);

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#cbd5f5';
      ctx.font = `400 ${Math.round(minD * 0.030)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.fillText('One Family · Ten Worlds · Infinite Structure', cx, cy + minD * 0.042);
      ctx.restore();
    }

    drawFormulaWatermark(ctx, w, h, 'F(g ∘ f) = F(g) ∘ F(f)', '#fde047', 1 - finaleFade);

    return {
      stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
      codeLine: Math.min(3, Math.floor(p * 4)),
      telemetry: [
        ['Branches', '10 Unified Fields'],
        ['Active Functors', `${activeBridgeCount} / ${FUNCTOR_BRIDGES.length}`],
        ['Current Bridge', activeBridge ? activeBridge[2].replace(/\s*\([^)]*\)/, '') : 'Category'],
        ['Naturality', 'Square Commutes ✓']
      ],
      logicState: { p, activeBridgeCount, highlightIdx, activeBridge }
    };
  }

  const RENDERERS = [
    renderFoundations,
    renderNumberTheory,
    renderAlgebra,
    renderLinearAlgebra,
    renderGeometry,
    renderAnalysis,
    renderTopology,
    renderProbability,
    renderChaosComputation,
    renderCategoryUnity
  ];

  function renderMainFrame(ctx, w, h, time, reducedMotion) {
    const { chapter, index, localT, progress } = MathCinema.getChapterAt(time);
    // Gentle motion time scaling when user prefers reduced motion
    const animLt = reducedMotion ? localT * 0.35 : localT;
    const animGlobal = reducedMotion ? time * 0.35 : time;

    drawBackdrop(ctx, w, h, animGlobal, chapter.accent, chapter.accent2);

    // Smooth chapter cross-fade envelope (first 0.65s and last 0.65s)
    const dur = chapter.end - chapter.start;
    const fadeIn = smoothstep(0, 0.65, localT);
    const fadeOut = index === MathCinema.CHAPTERS.length - 1 ? 1 : smoothstep(0, 0.65, dur - localT);
    const sceneAlpha = fadeIn * fadeOut;

    ctx.save();
    ctx.globalAlpha = sceneAlpha;
    const result = RENDERERS[index](ctx, w, h, progress, animLt, animGlobal);
    ctx.restore();

    return { chapter, index, localT, progress, ...result };
  }

  MathCinema.renderMainFrame = renderMainFrame;
  MathCinema.IS_PRIME = IS_PRIME;
  MathCinema.PRIME_PI = PRIME_PI;
  MathCinema.MAX_N = MAX_N;
})(window);
