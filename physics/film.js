(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'noether',
      num: 'I',
      shortTitle: 'Symmetry & Action',
      title: 'Symmetry & Conservation',
      era: 'Noether · Least Action · Invariance',
      tag: 'δS = 0',
      stepLabel: 'LAW',
      diagramTitle: 'PHASE SPACE (q, p) CONSERVED ORBIT',
      accent: '#22d3ee',
      accent2: '#818cf8',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.6 },
      captions: [
        [0, 6.6, 'Nature economizes motion: every flying comet and falling leaf traces the path of stationary action, δS = 0.'],
        [6.6, 13.4, 'Emmy Noether proved the deepest secret of physics: every continuous symmetry births a conservation law.'],
        [13.4, 20, 'Time symmetry conserves energy; space symmetry conserves momentum; rotational symmetry conserves spin.']
      ],
      formulas: [
        'S = ∫ (T − V) dt,   δS = 0   [Euler–Lagrange]',
        'Time Invariance ⇒ dE/dt = 0   (Energy Conserved)',
        'Rotational Invariance ⇒ dL/dt = 0   (Angular Momentum)'
      ],
      explanations: [
        'Instead of pushing objects step-by-step, nature selects paths where action S is extremal.',
        'Because the laws of physics do not change from Monday to Tuesday, total energy cannot vanish.',
        'Kepler’s equal areas in equal times are simply angular momentum conserved by rotational symmetry.'
      ],
      code: [
        'L(q, q̇) = ½m·q̇² − V(q)   // Lagrangian',
        'd/dt(∂L/∂q̇) − ∂L/∂q = 0   // motion equation',
        'symmetry(t → t + ε) ⇒ conserved(E = T + V)',
        'sweep_area(r × p) == constant  // Kepler'
      ]
    },
    {
      id: 'maxwell',
      num: 'II',
      shortTitle: 'Light & Fields',
      title: 'Electromagnetism & Light',
      era: 'Maxwell · E ⊥ B · Speed c',
      tag: '∇×E = −∂B/∂t',
      stepLabel: 'LAW',
      diagramTitle: 'ELECTRIC E vs MAGNETIC B PHASE',
      accent: '#fbbf24',
      accent2: '#38bdf8',
      start: 20,
      end: 40,
      music: { root: 261.63, ratios: [1, 1.125, 1.333, 1.5, 1.75, 2], beatRate: 1.9 },
      captions: [
        [20, 26.8, 'Electricity and magnetism were once thought separate curiosities — until Maxwell discovered their eternal dance.'],
        [26.8, 33.4, 'A changing electric field curls a magnetic field; a changing magnetic field births an electric field anew.'],
        [33.4, 40, 'Sustaining each other through empty vacuum, they leap forward at one invariant speed: the speed of light, c.']
      ],
      formulas: [
        '∇ × E = −∂B/∂t,    ∇ × B = μ₀ε₀ · ∂E/∂t',
        'c = 1 / √(μ₀ ε₀) = 299,792,458 m/s',
        'S = (E × B) / μ₀   [Poynting Energy Flux]'
      ],
      explanations: [
        'Maxwell’s equations revealed that visible light, radio, and X-rays are all electromagnetic waves.',
        'The electric field E and magnetic field B oscillate perpendicular to each other and to propagation.',
        'Light needs no medium — the electromagnetic field itself fills all of space.'
      ],
      code: [
        'E_y(z, t) = E₀ · sin(k·z − ω·t)',
        'B_x(z, t) = (E₀/c) · sin(k·z − ω·t)  // E ⊥ B',
        'poynting_flux = cross(E, B) / μ₀',
        'speed_c = 1 / sqrt(μ₀ * ε₀)  // invariant'
      ]
    },
    {
      id: 'thermo',
      num: 'III',
      shortTitle: 'Heat & Entropy',
      title: 'Thermodynamics & Statistical Time',
      era: 'Boltzmann · Diffusion · Arrow of Time',
      tag: 'S = k ln Ω',
      stepLabel: 'LAW',
      diagramTitle: 'MAXWELL–BOLTZMANN SPEED DISTRIBUTION',
      accent: '#fb7185',
      accent2: '#fb923c',
      start: 40,
      end: 60,
      music: { root: 246.94, ratios: [1, 1.125, 1.25, 1.5, 1.6875, 2], beatRate: 2.1 },
      captions: [
        [40, 46.8, 'Microscopic collisions are reversible in time — yet cream swirls into coffee and never un-mixes.'],
        [46.8, 53.4, 'Boltzmann explained why: there are astronomically more ways for molecules to be mixed than separated.'],
        [53.4, 60, 'Entropy S = k ln Ω counts those hidden microstates, giving the universe its unmistakable arrow of time.']
      ],
      formulas: [
        'S = k_B · ln Ω   [Boltzmann Entropy]',
        'dS_universe ≥ 0   [Second Law of Thermodynamics]',
        '⟨½ m v²⟩ = (3/2) k_B T   [Temperature = Kinetic Energy]'
      ],
      explanations: [
        'Heat is not a fluid — it is the ceaseless thermal jiggling of trillions of atoms.',
        'Equilibrium is simply the overwhelmingly most probable macrostate.',
        'Thermodynamics bridges microscopic randomness with macroscopic certainty.'
      ],
      code: [
        'init: hot_particles(left), cold_particles(right)',
        'remove_partition() → elastic_collisions()',
        'Ω = count_microstates(macro_density)',
        'S(t) = k_B * ln(Ω)   // monotonically rising'
      ]
    },
    {
      id: 'relativity',
      num: 'IV',
      shortTitle: 'Curved Spacetime',
      title: 'Relativity & Curved Spacetime',
      era: 'Einstein · Geodesics · Gravitational Lensing',
      tag: 'G_μν = 8πT_μν',
      stepLabel: 'LAW',
      diagramTitle: 'GRAVITATIONAL POTENTIAL WELL φ(r)',
      accent: '#f59e0b',
      accent2: '#fde047',
      start: 60,
      end: 80,
      music: { root: 196, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.4 },
      captions: [
        [60, 66.8, 'Einstein shattered absolute space and absolute time — weaving them into a single elastic fabric: spacetime.'],
        [66.8, 73.4, 'Matter tells spacetime how to curve; curved spacetime tells planets and even starlight how to move.'],
        [73.4, 80, 'Near massive stars and black holes, light bends into Einstein rings and clocks tick measurably slower.']
      ],
      formulas: [
        'G_μν + Λg_μν = (8πG / c⁴) T_μν   [Einstein Field Eq]',
        'dτ = dt · √(1 − r_s / r)   [Gravitational Time Dilation]',
        'Δθ = 4GM / (c² b)   [Light Deflection Angle]'
      ],
      explanations: [
        'Gravity is not an invisible tether pulling across empty space — it is free-fall along curved geometry.',
        'Time flows more slowly deeper inside a gravitational well (GPS satellites correct for this daily!).',
        'Even massless photons follow null geodesics that bend around galaxies.'
      ],
      code: [
        'metric_dip(r) = −GM / sqrt(r² + r_s²)',
        'deform_grid(x, y) → (x, y + metric_dip(r))',
        'ray.deflect(Δθ = 4GM / (c² · b))  // lensing',
        'clock_rate = sqrt(1 − r_s / r)   // dilation'
      ]
    },
    {
      id: 'quantum',
      num: 'V',
      shortTitle: 'Quantum Waves',
      title: 'Quantum Superposition & Uncertainty',
      era: 'Schrödinger · Tunneling · Heisenberg',
      tag: 'iℏ ∂ψ/∂t = Ĥψ',
      stepLabel: 'LAW',
      diagramTitle: 'HEISENBERG TRADE-OFF  Δx · Δp ≥ ℏ/2',
      accent: '#a855f7',
      accent2: '#22d3ee',
      start: 80,
      end: 100,
      music: { root: 293.66, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.85 },
      captions: [
        [80, 86.8, 'Zoom down to the electron, and solid billiard balls dissolve into shimmering complex probability waves.'],
        [86.8, 93.4, 'Squeeze a wavepacket’s position Δx tighter, and its momentum Δp inevitably spreads wider: Heisenberg’s bound.'],
        [93.4, 100, 'At a barrier too tall to climb classically, part of the quantum wave still tunnels straight through to the other side.']
      ],
      formulas: [
        'iℏ ∂ψ/∂t = [−(ℏ²/2m)∇² + V(x)] ψ   [Schrödinger]',
        'Δx · Δp ≥ ℏ / 2   [Heisenberg Uncertainty]',
        'T ≈ exp(−2κL)   [Quantum Tunneling Transmission]'
      ],
      explanations: [
        'A quantum particle has both amplitude and complex phase — its squared magnitude |ψ|² gives probability.',
        'Uncertainty is not flawed measurement; it is an intrinsic wave duality of position and wavelength.',
        'Quantum tunneling makes nuclear fusion inside the Sun — and modern semiconductors — possible.'
      ],
      code: [
        'ψ(x, t) = exp(−(x−x₀)²/4σ²) · exp(i·k₀·x)',
        'if hits_barrier(V₀ > E): reflect() + tunnel()',
        'verify(Δx * Δp >= ℏ / 2)   // Fourier bound',
        'prob_density = Re(ψ)² + Im(ψ)²'
      ]
    },
    {
      id: 'unification',
      num: 'VI',
      shortTitle: 'Four Forces Unified',
      title: 'The Grand Horizon of Physics',
      era: 'Gravity · EM · Strong · Weak · Quantum Gravity',
      tag: 'SU(3)×SU(2)×U(1)',
      stepLabel: 'LAW',
      diagramTitle: 'RUNNING COUPLING CONSTANTS αᵢ(E)',
      accent: '#fde047',
      accent2: '#22d3ee',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.55 },
      captions: [
        [100, 106.8, 'All physical phenomena — from quarks inside protons to colliding galaxies — flow from four fundamental interactions.'],
        [106.8, 113.5, 'At soaring energies, the electromagnetic, weak, and strong couplings converge toward a single symmetry.'],
        [113.5, 120, 'Weaving Quantum Fields with Einstein’s curved spacetime remains physics’ grandest unfinished symphony.']
      ],
      formulas: [
        'Standard Model: SU(3)_C × SU(2)_L × U(1)_Y',
        'Four Forces: Gravity · Electromagnetism · Strong · Weak',
        'Open Frontier: Reconciling General Relativity & Quantum Field Theory'
      ],
      explanations: [
        'Gauge symmetries dictate how force-carrying bosons — photons, gluons, W/Z — mediate every interaction.',
        'Coupling strengths run with energy scale, hinting at deeper unification near the Planck scale.',
        'Every answered question in physics opens an even wider cosmos of inquiry.'
      ],
      code: [
        'forces = [Strong, EM, Weak, Gravity]',
        'run_renormalization(energy: 1 GeV → 10¹⁶ GeV)',
        'observe(α₁, α₂, α₃ converging toward unity)',
        'frontier = unify(QuantumFields, CurvedSpacetime)'
      ]
    }
  ];

  // Precomputed gas particles for Movement III (Thermodynamics)
  const GAS = Array.from({ length: 72 }, (_, i) => {
    const hot = i < 36;
    const s1 = Math.sin(i * 91.7 + 13.1) * 43758.5453;
    const s2 = Math.sin(i * 211.3 + 47.9) * 43758.5453;
    return {
      hot,
      x0: hot ? 0.14 + (s1 - Math.floor(s1)) * 0.34 : 0.52 + (s1 - Math.floor(s1)) * 0.34,
      y0: 0.22 + (s2 - Math.floor(s2)) * 0.56,
      vx: (hot ? 0.16 : 0.08) * Math.cos(i * 2.3),
      vy: (hot ? 0.16 : 0.08) * Math.sin(i * 2.3)
    };
  });

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#0a132a');
    bg.addColorStop(0.58, '#050a18');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.35, 0, w * 0.28, h * 0.35, w * 0.45);
    g1.addColorStop(0, accent + '1c');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.65, 0, w * 0.72, h * 0.65, w * 0.45);
    g2.addColorStop(0, accent2 + '16');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }

  function renderScene(ctx, w, h, state) {
    const { chapter, index, localT: lt, progress: p, globalT: gt, sceneAlpha } = state;
    drawBackdrop(ctx, w, h, gt, chapter.accent, chapter.accent2);

    ctx.save();
    ctx.globalAlpha = sceneAlpha;
    const minD = Math.min(w, h);
    const cx = w * 0.5, cy = h * 0.50;
    let out;

    if (index === 0) {
      // I. Symmetry & Conservation — Kepler elliptical orbit sweeping equal-area wedges (Angular Momentum Conservation)
      const a = w * 0.31, b = h * 0.27;
      const e = 0.52;
      const focusX = cx - a * e, focusY = cy;

      // Orbit ellipse
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2); ctx.stroke();

      // Solve Kepler anomaly approximately so planet speeds up near perihelion!
      const M = lt * 0.95;
      let E = M + e * Math.sin(M) + 0.5 * e * e * Math.sin(2 * M);
      const px = cx + a * Math.cos(E), py = cy + b * Math.sin(E);

      // Draw two equal-time swept area wedges (near & far)
      const drawWedge = (mStart, mEnd, col) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(focusX, focusY);
        for (let i = 0; i <= 24; i++) {
          const mi = lerp(mStart, mEnd, i / 24);
          const ei = mi + e * Math.sin(mi) + 0.5 * e * e * Math.sin(2 * mi);
          ctx.lineTo(cx + a * Math.cos(ei), cy + b * Math.sin(ei));
        }
        ctx.closePath(); ctx.fill();
      };
      drawWedge(Math.PI - 0.32, Math.PI + 0.32, 'rgba(34, 211, 238, 0.22)');
      drawWedge(-0.32, 0.32, 'rgba(129, 140, 248, 0.24)');

      // Radius vector from star to planet
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(focusX, focusY); ctx.lineTo(px, py); ctx.stroke();

      // Central Star at focus
      const sg = ctx.createRadialGradient(focusX, focusY, 3, focusX, focusY, 34);
      sg.addColorStop(0, '#fffbeb'); sg.addColorStop(0.4, '#f59e0b'); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(focusX, focusY, 34, 0, Math.PI * 2); ctx.fill();

      // Orbiting body
      ctx.fillStyle = '#22d3ee'; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      const rDist = Math.hypot(px - focusX, py - focusY) / a;
      const speed = Math.sqrt(Math.max(0.2, 2 / rDist - 1));
      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Radius r', `${rDist.toFixed(2)} AU`],
          ['Speed v', `${speed.toFixed(2)} v₀`],
          ['Ang. Mom. L', '1.000 (Exact)'],
          ['Total E', '−0.500 (Conserved)']
        ],
        logicState: { E, rDist, speed }
      };
    } else if (index === 1) {
      // II. Electromagnetism — 3D projected perpendicular E (gold vertical) & B (cyan horizontal-depth) wave
      const xStart = w * 0.10, xEnd = w * 0.90;
      const amp = minD * 0.24;
      const k = 3.2 * Math.PI * 2;
      const omega = lt * 3.8;

      // Propagation axis z
      ctx.strokeStyle = 'rgba(148,163,214,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(xStart, cy); ctx.lineTo(xEnd, cy); ctx.stroke();

      // Vector comb for B (slanted perspective) and E (vertical)
      const steps = 72;
      for (let i = 0; i <= steps; i += 2) {
        const f = i / steps;
        const x = lerp(xStart, xEnd, f);
        const val = Math.sin(f * k - omega);
        // E-field vertical gold
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x, cy - val * amp); ctx.stroke();
        // B-field isometric depth cyan
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + val * amp * 0.42, cy + val * amp * 0.28); ctx.stroke();
      }

      // E envelope curve
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const f = i / 140;
        const x = lerp(xStart, xEnd, f);
        const y = cy - Math.sin(f * k - omega) * amp;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // B envelope curve
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const f = i / 140;
        const val = Math.sin(f * k - omega);
        const x = lerp(xStart, xEnd, f) + val * amp * 0.42;
        const y = cy + val * amp * 0.28;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.font = `700 ${Math.round(minD * 0.024)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fbbf24'; ctx.fillText('E(z,t) ↑ Electric', w * 0.12, h * 0.22);
      ctx.fillStyle = '#38bdf8'; ctx.fillText('B(z,t) ↗ Magnetic (E ⊥ B)', w * 0.12, h * 0.27);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Speed c', '2.998 × 10⁸ m/s'],
          ['Angle E⊥B', '90.0° Exact'],
          ['Phase sin', `${Math.sin(omega).toFixed(2)}`],
          ['Medium', 'Self-Sustaining']
        ],
        logicState: { omega, p }
      };
    } else if (index === 2) {
      // III. Thermodynamics — Box with removable partition: hot red/gold & cold blue particles diffusing into mixed equilibrium
      const boxL = w * 0.13, boxR = w * 0.87, boxT = h * 0.20, boxB = h * 0.80;
      const boxW = boxR - boxL, boxH = boxB - boxT;
      const mix = smoothstep(0.12, 0.85, p);

      ctx.strokeStyle = 'rgba(148, 163, 214, 0.5)'; ctx.lineWidth = 2;
      ctx.strokeRect(boxL, boxT, boxW, boxH);

      // Partition fades open after p=0.12
      if (mix < 0.25) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - mix * 4).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, boxT); ctx.lineTo(cx, boxB); ctx.stroke();
      }

      let leftHot = 0;
      GAS.forEach((g) => {
        // Bounce inside either half-box (before opening) or full box (after opening)
        const minX = (g.hot || mix > 0.05) ? 0.02 : 0.51;
        const maxX = (!g.hot || mix > 0.05) ? 0.98 : 0.49;
        const spanX = maxX - minX;
        const rawX = (g.x0 - 0.13) / 0.74 + g.vx * lt * (0.4 + mix * 1.4);
        const modX = Math.abs((((rawX - minX) % (2 * spanX)) + 2 * spanX) % (2 * spanX));
        const nx = minX + (modX > spanX ? 2 * spanX - modX : modX);

        const rawY = (g.y0 - 0.20) / 0.60 + g.vy * lt * 1.1;
        const modY = Math.abs(((rawY % 2) + 2) % 2);
        const ny = modY > 1 ? 2 - modY : modY;

        if (g.hot && nx < 0.5) leftHot++;
        const sx = boxL + nx * boxW, sy = boxT + ny * boxH;
        ctx.fillStyle = g.hot ? '#fb7185' : '#38bdf8';
        ctx.beginPath(); ctx.arc(sx, sy, g.hot ? 4.8 : 4.2, 0, Math.PI * 2); ctx.fill();
      });

      const entropyVal = clamp(0.15 + mix * 0.85, 0.15, 1.0);
      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Hot on Left', `${leftHot} / 36`],
          ['Entropy S', `${(entropyVal * 100).toFixed(0)}% S_max`],
          ['State', mix > 0.65 ? 'Equilibrium' : 'Diffusing'],
          ['Arrow', 'Irreversible →']
        ],
        logicState: { p, mix, entropyVal }
      };
    } else if (index === 3) {
      // IV. General Relativity — 3D Spacetime fabric gravity well + lensing light rays bending past central mass
      const cols = 22, rows = 14;
      const wellDepth = minD * (0.20 + 0.12 * smoothstep(0.05, 0.6, p));

      function projectGrid(gx, gy) {
        const x = (gx - 0.5) * 2.1, y = (gy - 0.5) * 1.7;
        const r = Math.hypot(x, y);
        const dip = -wellDepth / (1 + r * r * 6.5);
        // Tilted isometric projection
        return [cx + x * w * 0.38, cy + y * h * 0.27 - dip * 0.85];
      }

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)'; ctx.lineWidth = 1.25;
      for (let i = 0; i <= cols; i++) {
        ctx.beginPath();
        for (let j = 0; j <= rows; j++) {
          const [sx, sy] = projectGrid(i / cols, j / rows);
          if (j === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        ctx.beginPath();
        for (let i = 0; i <= cols; i++) {
          const [sx, sy] = projectGrid(i / cols, j / rows);
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Bent starlight geodesics passing above & below the central mass
      [-1, 1].forEach((sgn) => {
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
        ctx.shadowColor = '#fde047'; ctx.shadowBlur = 10;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const f = i / 80;
          const x = lerp(w * 0.08, w * 0.92, f);
          const distC = (f - 0.5) * 2;
          const bend = Math.exp(-distC * distC * 6) * minD * 0.085 * (-sgn);
          const y = cy + sgn * minD * 0.17 + bend;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.shadowBlur = 0;

      // Central Black Hole / Massive Star + photon ring
      ctx.fillStyle = '#03050a';
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
      ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(cx, cy + wellDepth * 0.25, minD * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Curvature', 'R_μν ≠ 0'],
          ['Light Bend Δθ', '1.75″ (Lensed)'],
          ['Clock Rate', '0.78 dt (Slowed)'],
          ['Geodesics', 'Curved Null Rays']
        ],
        logicState: { p, wellDepth }
      };
    } else if (index === 4) {
      // V. Quantum Mechanics — Wavepacket striking potential barrier & tunneling through!
      const barrierX = cx + w * 0.04, barrierW = w * 0.06;
      const baseY = h * 0.64, amp = h * 0.22;

      // Potential barrier V₀
      ctx.fillStyle = 'rgba(248, 113, 113, 0.18)';
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.8;
      ctx.fillRect(barrierX, h * 0.24, barrierW, baseY - h * 0.24);
      ctx.strokeRect(barrierX, h * 0.24, barrierW, baseY - h * 0.24);

      const x0 = lerp(w * 0.18, barrierX + w * 0.24, p);
      const sigma = w * (0.045 + 0.025 * Math.sin(p * Math.PI));

      // Draw probability density |ψ(x)|² + real wave oscillation
      ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(w * 0.08, baseY);
      for (let i = 0; i <= 180; i++) {
        const x = lerp(w * 0.08, w * 0.92, i / 180);
        // Incident/reflected left of barrier, attenuated tunneled packet right of barrier
        const inc = Math.exp(-Math.pow((x - x0) / sigma, 2));
        const refl = p > 0.42 ? 0.68 * Math.exp(-Math.pow((x - (2 * barrierX - x0)) / sigma, 2)) : 0;
        let dens = inc + refl;
        if (x > barrierX && x < barrierX + barrierW) {
          dens *= Math.exp(-(x - barrierX) / (barrierW * 0.6));
        } else if (x >= barrierX + barrierW) {
          dens = 0.32 * inc; // tunneled probability wave!
        }
        ctx.lineTo(x, baseY - dens * amp);
      }
      ctx.lineTo(w * 0.92, baseY); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Complex phase ripple Re(ψ)
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = lerp(w * 0.08, w * 0.92, i / 180);
        const env = Math.exp(-Math.pow((x - x0) / sigma, 2)) * (x >= barrierX + barrierW ? 0.52 : 1);
        const y = baseY - env * amp * 0.65 * Math.cos(x * 0.14 - lt * 7);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const dxVal = sigma / (w * 0.05);
      const dpVal = 0.55 / dxVal;
      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Spread Δx', `${dxVal.toFixed(2)} λ`],
          ['Momentum Δp', `${dpVal.toFixed(2)} ℏ/λ`],
          ['Product ΔxΔp', `${(dxVal * dpVal).toFixed(2)} ℏ ≥ ½`],
          ['Tunneling T', p > 0.5 ? '32% Transmitted' : 'Approaching']
        ],
        logicState: { dxVal, dpVal, p }
      };
    } else {
      // VI. Unified Horizon — Four Fundamental Forces converging into golden symmetry core + Finale Title
      const forces = [
        { name: 'STRONG', sub: 'SU(3) · Gluons', color: '#fb7185' },
        { name: 'ELECTROMAGNETIC', sub: 'U(1) · Photons', color: '#fbbf24' },
        { name: 'WEAK', sub: 'SU(2) · W/Z', color: '#a855f7' },
        { name: 'GRAVITY', sub: 'Spacetime · g_μν', color: '#22d3ee' }
      ];
      const converge = smoothstep(0.1, 0.72, p);
      const orbitR = lerp(minD * 0.34, minD * 0.17, converge);

      forces.forEach((f, i) => {
        const ang = (i / 4) * Math.PI * 2 + lt * 0.32 - Math.PI / 4;
        const fx = cx + Math.cos(ang) * orbitR, fy = cy + Math.sin(ang) * orbitR;
        ctx.strokeStyle = f.color + '88'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(fx, fy); ctx.stroke();

        ctx.fillStyle = '#070e20'; ctx.strokeStyle = f.color; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(fx, fy, minD * 0.058, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.font = `700 ${Math.round(minD * 0.017)}px ui-monospace, monospace`;
        ctx.fillStyle = f.color; ctx.textAlign = 'center';
        ctx.fillText(f.name, fx, fy + minD * 0.088);
      });

      const coreR = minD * (0.075 + converge * 0.035);
      ctx.fillStyle = '#0a132a'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
      ctx.shadowColor = '#fde047'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;

      const finale = smoothstep(0.75, 0.92, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.76; ctx.fillStyle = '#030712'; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3'; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.062)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE SYMPHONY OF FORCES', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0; ctx.fillStyle = '#cbd5f5';
        ctx.font = `400 ${Math.round(minD * 0.027)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Symmetry · Fields · Spacetime · Quantum', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Interactions', '4 Fundamental'],
          ['Gauge Group', 'SU(3)×SU(2)×U(1)'],
          ['Energy Scale', `10^${Math.round(2 + converge * 14)} GeV`],
          ['Frontier', 'Quantum Gravity']
        ],
        logicState: { p, converge }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Phase space closed ellipse (q, p)
      const cx = w * 0.5, cy = h * 0.54;
      ctx.strokeStyle = 'rgba(148,163,214,0.3)';
      ctx.beginPath(); ctx.moveTo(w * 0.1, cy); ctx.lineTo(w * 0.9, cy); ctx.moveTo(cx, h * 0.14); ctx.lineTo(cx, h * 0.9); ctx.stroke();
      ctx.strokeStyle = chapter.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.30, h * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
      const ang = state.E || lt;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * w * 0.30, cy + Math.sin(ang) * h * 0.30, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5f5'; ctx.fillText('Phase Orbit (q, p)', w * 0.06, h * 0.15);
    } else if (idx === 1) {
      // E & B in-phase waves
      const cy = h * 0.56;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const f = i / 80, y = cy - Math.sin(f * Math.PI * 4 - (state.omega || 0)) * h * 0.28;
        if (i === 0) ctx.moveTo(w * 0.08 + f * w * 0.84, y); else ctx.lineTo(w * 0.08 + f * w * 0.84, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.fillText('E, B in phase (v = c)', w * 0.08, h * 0.16);
    } else if (idx === 2) {
      // Maxwell-Boltzmann speed curve
      const padL = w * 0.1, baseY = h * 0.82, pw = w * 0.8, ph = h * 0.6;
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const v = (i / 70) * 3.2;
        const pMB = v * v * Math.exp(-v * v * 0.75) * 1.65;
        const x = padL + (i / 70) * pw, y = baseY - pMB * ph;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#cbd5f5'; ctx.fillText('f(v) ~ v² e^(−mv²/2kT)', padL, h * 0.16);
    } else if (idx === 3) {
      // Potential well cross-section φ(r) = -GM/r
      const cx = w * 0.5, topY = h * 0.26, botY = h * 0.88;
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = (i / 80 - 0.5) * 2;
        const y = topY + (botY - topY) / (1 + x * x * 16);
        if (i === 0) ctx.moveTo(w * 0.08 + (i / 80) * w * 0.84, y); else ctx.lineTo(w * 0.08 + (i / 80) * w * 0.84, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.fillText('φ(r) = −GM / r', w * 0.08, h * 0.16);
    } else if (idx === 4) {
      // Heisenberg hyperbola Δx·Δp = ℏ/2
      const padL = w * 0.12, baseY = h * 0.84, pw = w * 0.78, ph = h * 0.64;
      ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 4; i <= 60; i++) {
        const dx = (i / 60);
        const dp = Math.min(1, 0.18 / dx);
        const x = padL + dx * pw, y = baseY - dp * ph;
        if (i === 4) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const curDx = clamp((state.dxVal || 1) * 0.45, 0.15, 0.9);
      const curDp = clamp(0.18 / curDx, 0.1, 0.95);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(padL + curDx * pw, baseY - curDp * ph, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5f5'; ctx.fillText('Δx · Δp ≥ ℏ/2', padL + 6, h * 0.16);
    } else {
      // Running coupling constants converging at high energy
      const padL = w * 0.08, pw = w * 0.84, topY = h * 0.2, botY = h * 0.84;
      const lines = [
        ['#fb7185', 0.22, 0.50],
        ['#a855f7', 0.52, 0.51],
        ['#fbbf24', 0.82, 0.52]
      ];
      lines.forEach(([col, y0, y1]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padL, lerp(topY, botY, y0));
        ctx.lineTo(padL + pw, lerp(topY, botY, y1));
        ctx.stroke();
      });
      ctx.fillStyle = '#fde047'; ctx.fillText('α₁, α₂, α₃ → Unification', padL, h * 0.14);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-symphony-of-forces-physics.webm',
    soundProfile: { filterFreq: 2300, delayTime: 0.38, padWave: 'sine', chimeWave: 'triangle', beatRate: 1.75 },
    renderScene,
    drawLogicDiagram
  });
})(window);
