(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'overtones',
      num: 'I',
      shortTitle: 'Harmonic Series',
      title: 'The Vibrating String & Overtones',
      era: 'Pythagoras · Standing Waves · Timbre',
      tag: 'fₙ = n · f₁',
      stepLabel: 'RULE',
      diagramTitle: 'OVERTONE AMPLITUDE SPECTRUM',
      accent: '#facc15',
      accent2: '#fb923c',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.5, 2, 2.5, 3, 2], beatRate: 1.8 },
      captions: [
        [0, 6.6, 'Pluck a single string, and it never vibrates at just one pitch — it sings simultaneously in halves, thirds, and quarters.'],
        [6.6, 13.4, 'This integer ladder of overtones gives a violin its warmth, a bell its shimmer, and a human voice its soul.'],
        [13.4, 20, 'Hidden inside every single musical note is the seed of the entire major chord: 1 : 2 : 3 : 4 : 5.']
      ],
      formulas: [
        'y(x,t) = Σ (1/n) · sin(nπx/L) · cos(nω₁t)',
        'f₁ (Fundamental) → 2f₁ (Octave) → 3f₁ (Fifth) → 5f₁ (Third)',
        'Timbre = Unique recipe of overtone weights {a₁, a₂, …}'
      ],
      explanations: [
        'Fixed string endpoints allow only standing waves whose half-wavelengths divide the string cleanly.',
        'The first five harmonics naturally produce the octave, perfect fifth, and pure major third.',
        'Instruments sound distinct even on the exact same pitch because their harmonic envelopes differ.'
      ],
      code: [
        'for n in 1..6: mode[n] = sin(n * π * x) * cos(n * ωt)',
        'composite_wave = Σ (mode[n] / n)',
        'ratio(2:1)=Octave, (3:2)=Fifth, (5:4)=Major3rd',
        'timbre = normalize_spectrum(overtones)'
      ]
    },
    {
      id: 'consonance',
      num: 'II',
      shortTitle: 'Consonance Ratios',
      title: 'The Geometry of Consonance',
      era: 'Just Intonation · Lissajous · Pure Intervals',
      tag: 'p : q',
      stepLabel: 'RULE',
      diagramTitle: 'CIRCLE OF FIFTHS INTERVAL WHEEL',
      accent: '#fb7185',
      accent2: '#facc15',
      start: 20,
      end: 40,
      music: { root: 261.63, ratios: [1, 1.25, 1.333, 1.5, 2, 1.5], beatRate: 1.65 },
      captions: [
        [20, 26.8, 'Why do two notes sound effortlessly blended together while others rub with fierce electricity?'],
        [26.8, 33.4, 'Plot two pitches perpendicularly, and simple integer ratios — 2:1, 3:2, 4:3, 5:4 — trace luminous closed knots.'],
        [33.4, 40, 'The human ear is a hidden mathematician, delighting in waveforms whose peaks lock cleanly in phase.']
      ],
      formulas: [
        'x(t) = sin(p·ωt + δ),   y(t) = sin(q·ωt)   [Lissajous]',
        'Consonance ∝ Simplicity of integer ratio p : q',
        'Octave 2:1 · Fifth 3:2 · Fourth 4:3 · Major 3rd 5:4'
      ],
      explanations: [
        'Small-integer frequency ratios share many overlapping overtones, minimizing rough acoustic beating.',
        'Lissajous curves close quickly and cleanly for consonant intervals and tangle for complex ratios.',
        'Stacking twelve perfect 3:2 fifths almost — yet not quite — returns to the octave (Pythagorean comma).'
      ],
      code: [
        'intervals = [(1,1), (2,1), (3,2), (4,3), (5,4)]',
        'lissajous(t) = (sin(p·t + φ), sin(q·t))',
        'beat_roughness = min_overtone_clash(p, q)',
        'consonance_score = 1 / log2(p * q + 1)'
      ]
    },
    {
      id: 'polyrhythm',
      num: 'III',
      shortTitle: 'Euclidean Rhythm',
      title: 'Euclidean Polyrhythms & Time',
      era: 'Groove · Polygons · Interlocking Cycles',
      tag: 'E(k, n)',
      stepLabel: 'RULE',
      diagramTitle: 'POLYRHYTHMIC PHASE WHEEL (3 : 4 : 5)',
      accent: '#2dd4bf',
      accent2: '#38bdf8',
      start: 40,
      end: 60,
      music: { root: 293.66, ratios: [1, 1.125, 1.333, 1.5, 1.75, 2], beatRate: 2.5 },
      captions: [
        [40, 46.8, 'Harmony is rhythm sped up into pitch; rhythm is harmony slowed down until we can dance inside it.'],
        [46.8, 53.4, 'Inscribe a triangle, square, and pentagon inside one rotating pulse — three beats against four against five.'],
        [53.4, 60, 'Bjorklund’s Euclidean algorithm spreads beats as evenly as possible, generating grooves found across every culture on Earth.']
      ],
      formulas: [
        'Polyrhythm 3 : 4 : 5 resolves cleanly every LCM = 60 steps',
        'E(k, n) = Maximally even k onsets across n pulses',
        'Pitch and Rhythm are one spectrum split near ~20 Hz'
      ],
      explanations: [
        'Traditional West African, Afro-Cuban, Balkan, and Indian rhythms naturally embody Euclidean geometry.',
        'Multiple simultaneous cycles create hypnotic tension until all voices align on the downbeat.',
        'Speed any 3:2 polyrhythm up past 20 beats per second, and your ear hears a musical Perfect Fifth!'
      ],
      code: [
        'rings = [Polygon(3), Polygon(4), Polygon(5)]',
        'cursor_angle = (t * tempo) mod 2π',
        'if cursor crosses vertex: flash() + chime()',
        'align_downbeat every LCM(3, 4, 5) = 60 ticks'
      ]
    },
    {
      id: 'cymatics',
      num: 'IV',
      shortTitle: 'Chladni Cymatics',
      title: 'Chladni Cymatics — Frozen Music',
      era: '2D Resonance · Nodal Architecture · Standing Plates',
      tag: '∇²u + k²u = 0',
      stepLabel: 'RULE',
      diagramTitle: 'EIGENMODE INDICES (n, m) LATTICE',
      accent: '#c084fc',
      accent2: '#38bdf8',
      start: 60,
      end: 80,
      music: { root: 246.94, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.7 },
      captions: [
        [60, 66.8, 'Bow a metal plate dusted with fine sand, and sound reveals its hidden two-dimensional architecture.'],
        [66.8, 73.4, 'Where the plate vibrates fiercely, grains leap away — gathering into stillness along glowing nodal lines.'],
        [73.4, 80, 'Raise the pitch, and the geometry snaps into ever more intricate floral symmetries: Chladni eigenmodes.']
      ],
      formulas: [
        'cos(nπx)cos(mπy) − cos(mπx)cos(nπy) = 0   [Chladni]',
        'f(n, m) ∝ (n² + m²)   [Plate Eigenfrequency]',
        'Architecture is frozen music; Cymatics is visible resonance'
      ],
      explanations: [
        'Chladni patterns solve the 2D Helmholtz wave equation on a vibrating plate.',
        'Sand settles strictly where wave amplitude equals zero (the quiet nodal ridges).',
        'Higher resonant frequencies yield finer, higher-symmetry geometric mandalas.'
      ],
      code: [
        'u(x, y) = cos(nπx)cos(mπy) − cos(mπx)cos(nπy)',
        'if |u(x, y)| < threshold: illuminate_grain()',
        'sweep_modes: (1,2) → (2,3) → (3,5) → (4,7)',
        'freq_ratio ∝ n² + m²   // Helmholtz spectrum'
      ]
    },
    {
      id: 'counterpoint',
      num: 'V',
      shortTitle: 'Counterpoint',
      title: 'Counterpoint & Living Polyphony',
      era: 'Bach · Canon · Independent Voices',
      tag: 'Voice I ∥ Voice II',
      stepLabel: 'RULE',
      diagramTitle: 'CONTRAPUNTAL MOTION & VOICE DISTANCE',
      accent: '#38bdf8',
      accent2: '#facc15',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 2.0 },
      captions: [
        [80, 86.8, 'In counterpoint, melodies converse as equals — each line singing a complete story of its own.'],
        [86.8, 93.4, 'When one voice rises, another answers in contrary motion, echoing its theme inverted or delayed in canon.'],
        [93.4, 100, 'Like a great conversation, polyphony proves that independence and unity can heighten each other.']
      ],
      formulas: [
        'Contrary Motion: sign(Δv₁) = −sign(Δv₂)   [Independence]',
        'Canon: Voice₂(t) = Voice₁(t − Δt)   [Time-Shifted Echo]',
        'Inversion: Melodic interval +k mirrored to −k'
      ],
      explanations: [
        'Counterpoint weaves horizontal melodic independence with vertical harmonic beauty.',
        'Bach elevated canon and fugue into sonic geometry — translating, reflecting, and stretching themes.',
        'Each voice remains distinguishable while enriching the collective harmonic texture.'
      ],
      code: [
        'soprano(t) = melody(t)',
        'alto(t)    = melody(t − delay)   // canon echo',
        'bass(t)    = −0.7 * melody(t)    // contrary',
        'check_vertical_harmony(soprano, alto, bass) ✓'
      ]
    },
    {
      id: 'resolution',
      num: 'VI',
      shortTitle: 'Tension & Home',
      title: 'Tension, Longing & Resolution',
      era: 'Tritone · Cadence · Coming Home',
      tag: 'V⁷ ⟶ I',
      stepLabel: 'RULE',
      diagramTitle: 'HARMONIC TENSION → RESOLUTION CURVE',
      accent: '#fde047',
      accent2: '#fb7185',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.45 },
      captions: [
        [100, 106.8, 'Pure consonance forever would feel static — music moves the heart by leaning into tension and longing.'],
        [106.8, 113.5, 'The dominant seventh pulls restlessly like gravity, yearning toward the stillness of the tonic home.'],
        [113.5, 120, 'When dissonant waves finally lock into a warm major chord, physics becomes pure human emotion.']
      ],
      formulas: [
        'Dominant V⁷ (Tritone Tension)  ⟶  Tonic I (Home)',
        'Musical Meaning = Expectation + Delay + Release',
        'Vibration → Pattern → Resonance → Emotion'
      ],
      explanations: [
        'The tritone inside a V⁷ chord wants to resolve inward by half-steps to the root and third of the tonic.',
        'Emotional arc in music mirrors narrative: departure, turbulence, and homecoming.',
        'Sound turns invisible air pressure into shared memory and feeling.'
      ],
      code: [
        'tension(t) = gaussian_peak(V7_tritone)',
        'resolve_semitones(leading_tone ↑ tonic, 7th ↓ 3rd)',
        'chord_bloom(I_maj7 = [1, 5/4, 3/2, 15/8])',
        'state = "home_in_resonance"'
      ]
    }
  ];

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#191024');
    bg.addColorStop(0.58, '#0e0916');
    bg.addColorStop(1, '#06040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.35, 0, w * 0.28, h * 0.35, w * 0.46);
    g1.addColorStop(0, accent + '1c');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.65, 0, w * 0.72, h * 0.65, w * 0.46);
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
      // I. Vibrating String & Overtones n = 1..6 stacked cleanly with glowing stationary nodes
      const x1 = w * 0.12, x2 = w * 0.88;
      const activeModes = Math.min(6, Math.max(1, Math.floor(1 + p * 6.5)));
      const cols = ['#facc15', '#fb923c', '#fb7185', '#c084fc', '#38bdf8', '#2dd4bf'];

      for (let n = 1; n <= activeModes; n++) {
        const rowY = h * (0.17 + (n - 1) * 0.125);
        const amp = (minD * 0.052) / Math.pow(n, 0.35);
        const osc = Math.cos(lt * (2.4 + n * 1.1));

        ctx.strokeStyle = cols[n - 1];
        ctx.lineWidth = n === 1 ? 2.8 : 2.0;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const f = i / 120;
          const x = lerp(x1, x2, f);
          const y = rowY - Math.sin(n * Math.PI * f) * amp * osc;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Stationary nodal points
        for (let k = 0; k <= n; k++) {
          const nx = lerp(x1, x2, k / n);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(nx, rowY, 3.2, 0, Math.PI * 2); ctx.fill();
        }

        ctx.font = `600 ${Math.round(minD * 0.019)}px ui-monospace, monospace`;
        ctx.fillStyle = cols[n - 1];
        ctx.textAlign = 'right';
        ctx.fillText(`n=${n} (${n}f₁)`, x1 - 12, rowY + 4);
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Active Modes', `${activeModes} Harmonics`],
          ['Fundamental', 'A3 · 220 Hz'],
          ['Top Partial', `${activeModes * 220} Hz`],
          ['Nodes Shown', `${(activeModes * (activeModes + 1)) / 2 + activeModes}`]
        ],
        logicState: { activeModes, lt }
      };
    } else if (index === 1) {
      // II. Consonance Lissajous Knots stepping across 1:1, 2:1, 3:2, 4:3, 5:4
      const intervals = [
        { p: 1, q: 1, name: 'Unison (1:1)' },
        { p: 2, q: 1, name: 'Octave (2:1)' },
        { p: 3, q: 2, name: 'Perfect Fifth (3:2)' },
        { p: 4, q: 3, name: 'Perfect Fourth (4:3)' },
        { p: 5, q: 4, name: 'Pure Major Third (5:4)' }
      ];
      const idxInt = Math.min(intervals.length - 1, Math.floor(p * intervals.length));
      const iv = intervals[idxInt];
      const rx = minD * 0.31, ry = minD * 0.28;
      const phase = lt * 0.75;

      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3.0;
      ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16;
      ctx.beginPath();
      for (let i = 0; i <= 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        const x = cx + Math.sin(iv.p * a + phase) * rx;
        const y = cy + Math.sin(iv.q * a) * ry;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
      ctx.shadowBlur = 0;

      // Tracing luminous dot
      const ta = lt * 1.4;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(cx + Math.sin(iv.p * ta + phase) * rx, cy + Math.sin(iv.q * ta) * ry, 6.5, 0, Math.PI * 2); ctx.fill();

      ctx.font = `600 ${Math.round(minD * 0.028)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
      ctx.fillText(iv.name, cx, h * 0.14);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Interval', iv.name.split(' (')[0]],
          ['Freq Ratio', `${iv.p} : ${iv.q}`],
          ['Cent Width', `${Math.round(1200 * Math.log2(iv.p / iv.q))} ¢`],
          ['Roughness', 'Minimal (Pure)']
        ],
        logicState: { idxInt, iv }
      };
    } else if (index === 2) {
      // III. Euclidean Polyrhythms — Rotating concentric 3, 4, 5 polygons with sweeping playhead beam
      const R = minD * 0.34;
      const sweepAng = (lt * 1.35) % (Math.PI * 2) - Math.PI / 2;

      ctx.strokeStyle = 'rgba(148,163,214,0.28)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      // Rotating radar playhead line
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sweepAng) * R * 1.06, cy + Math.sin(sweepAng) * R * 1.06); ctx.stroke();

      const polys = [
        { sides: 3, color: '#facc15', r: R },
        { sides: 4, color: '#2dd4bf', r: R * 0.84 },
        { sides: 5, color: '#fb7185', r: R * 0.68 }
      ];

      polys.forEach((pl) => {
        ctx.strokeStyle = pl.color + 'aa'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k <= pl.sides; k++) {
          const a = (k / pl.sides) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(a) * pl.r, y = cy + Math.sin(a) * pl.r;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        for (let k = 0; k < pl.sides; k++) {
          const a = (k / pl.sides) * Math.PI * 2 - Math.PI / 2;
          const diff = Math.abs(Math.atan2(Math.sin(sweepAng - a), Math.cos(sweepAng - a)));
          const hit = diff < 0.22;
          const x = cx + Math.cos(a) * pl.r, y = cy + Math.sin(a) * pl.r;
          ctx.fillStyle = hit ? '#ffffff' : pl.color;
          if (hit) { ctx.shadowColor = pl.color; ctx.shadowBlur = 18; }
          ctx.beginPath(); ctx.arc(x, y, hit ? 8 : 5, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Polyrhythm', '3 : 4 : 5'],
          ['Full Cycle', 'LCM = 60 steps'],
          ['Beat Phase', `${Math.round(((sweepAng + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 360)}°`],
          ['Structure', 'Euclidean E(k,n)']
        ],
        logicState: { sweepAng }
      };
    } else if (index === 3) {
      // IV. Chladni Cymatics — Glowing nodal sand patterns of cos(nπx)cos(mπy) - cos(mπx)cos(nπy) = 0
      const modes = [[1, 2], [2, 3], [3, 5], [4, 7]];
      const mIdx = Math.min(modes.length - 1, Math.floor(p * modes.length));
      const [n, m] = modes[mIdx];
      const plateSize = minD * 0.66;
      const x0 = cx - plateSize * 0.5, y0 = cy - plateSize * 0.5;

      ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)'; ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, plateSize, plateSize);

      const grid = 64;
      const cell = plateSize / grid;
      const phaseBreath = 0.85 + 0.15 * Math.sin(lt * 2.2);
      for (let gx = 0; gx <= grid; gx++) {
        for (let gy = 0; gy <= grid; gy++) {
          const u = gx / grid, v = gy / grid;
          const val = Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
          const dist = Math.abs(val);
          if (dist < 0.22) {
            const bright = (1 - dist / 0.22) * phaseBreath;
            ctx.fillStyle = `rgba(233, 213, 255, ${(bright * 0.92).toFixed(2)})`;
            ctx.fillRect(x0 + gx * cell - 1.5, y0 + gy * cell - 1.5, 3.2, 3.2);
          }
        }
      }

      ctx.font = `600 ${Math.round(minD * 0.024)}px ui-monospace, monospace`;
      ctx.fillStyle = '#e9d5ff'; ctx.textAlign = 'center';
      ctx.fillText(`Chladni Mode (n=${n}, m=${m}) · Nodal Resonance`, cx, h * 0.13);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Mode (n, m)', `(${n}, ${m})`],
          ['Eigenfreq', `∝ ${n * n + m * m}`],
          ['Nodal Lines', 'Amplitude = 0'],
          ['Geometry', '2D Standing Wave']
        ],
        logicState: { n, m }
      };
    } else if (index === 4) {
      // V. Counterpoint — Three interweaving luminous melodic voices (Soprano, Canon Alto, Contrary Bass)
      const voices = [
        { label: 'Soprano (Subject)', color: '#facc15', fn: (x) => Math.sin(x * 2.2) * 0.45 + Math.sin(x * 4.4) * 0.18, yOff: -0.15 },
        { label: 'Alto (Canon Echo)', color: '#38bdf8', fn: (x) => Math.sin((x - 1.1) * 2.2) * 0.45 + Math.sin((x - 1.1) * 4.4) * 0.18, yOff: 0.02 },
        { label: 'Bass (Contrary)', color: '#fb7185', fn: (x) => -(Math.sin(x * 2.2) * 0.40 + Math.cos(x * 1.1) * 0.20), yOff: 0.19 }
      ];

      // Staff lines
      ctx.strokeStyle = 'rgba(148,163,214,0.14)'; ctx.lineWidth = 1;
      for (let s = -3; s <= 3; s++) {
        const sy = cy + s * minD * 0.08;
        ctx.beginPath(); ctx.moveTo(w * 0.08, sy); ctx.lineTo(w * 0.92, sy); ctx.stroke();
      }

      voices.forEach((vc) => {
        ctx.strokeStyle = vc.color; ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i <= 150; i++) {
          const f = i / 150;
          const x = lerp(w * 0.08, w * 0.92, f);
          const y = cy + vc.yOff * h - vc.fn(f * 5 + lt * 1.1) * h * 0.15;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Singing playhead bead at center x
        const midY = cy + vc.yOff * h - vc.fn(2.5 + lt * 1.1) * h * 0.15;
        ctx.fillStyle = '#ffffff'; ctx.shadowColor = vc.color; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(cx, midY, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Active Voices', '3 Polyphonic'],
          ['Canon Delay', 'Δt = 1.1 beats'],
          ['Motion Type', 'Contrary + Imitation'],
          ['Harmony', 'Consonant Vertical']
        ],
        logicState: { lt, p }
      };
    } else {
      // VI. Tension & Resolution — Turbulent tritone ripples resolving cleanly into a golden blooming major chord + Finale
      const resolve = smoothstep(0.32, 0.72, p);
      const tension = 1 - resolve;
      const chordRatios = [1, 1.25, 1.5, 1.875];

      chordRatios.forEach((rat, i) => {
        const rad = minD * (0.14 + i * 0.085);
        ctx.strokeStyle = resolve > 0.5 ? `hsla(${42 + i * 16}, 95%, 68%, 0.75)` : `hsla(${345 - i * 18}, 88%, 64%, 0.68)`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k <= 120; k++) {
          const a = (k / 120) * Math.PI * 2;
          const jitter = tension * Math.sin(a * (7 + i * 3) + lt * 5) * 18;
          const smoothWave = resolve * Math.sin(a * (2 + i) - lt * 1.5) * 4;
          const r = rad + jitter + smoothWave;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
      });

      const finale = smoothstep(0.75, 0.92, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.76; ctx.fillStyle = '#0a070e'; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3'; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.060)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE ARCHITECTURE OF SOUND', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0; ctx.fillStyle = '#fde68a';
        ctx.font = `400 ${Math.round(minD * 0.027)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Overtones · Rhythm · Symmetry · Coming Home', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Cadence', resolve > 0.5 ? 'I maj7 (Home)' : 'V⁷ (Tritone)'],
          ['Tension', `${Math.round(tension * 100)}%`],
          ['Resolution', `${Math.round(resolve * 100)}%`],
          ['Chord Ratio', '4 : 5 : 6 : 7.5']
        ],
        logicState: { tension, resolve, p }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Harmonic Overtone Bar Spectrum 1/n
      const active = state.activeModes || 6;
      const bw = (w * 0.80) / 6;
      for (let n = 1; n <= 6; n++) {
        const bh = (1 / n) * h * 0.64;
        const x = w * 0.10 + (n - 1) * bw;
        ctx.fillStyle = n <= active ? '#facc15' : 'rgba(148,163,214,0.16)';
        ctx.fillRect(x + 4, h * 0.82 - bh, bw - 8, bh);
        ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'center';
        ctx.fillText(`${n}f₁`, x + bw * 0.5, h * 0.94);
      }
    } else if (idx === 1) {
      // Circle of Fifths wheel
      const cx = w * 0.5, cy = h * 0.52, r = Math.min(w, h) * 0.36;
      const notes = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const active = (state.idxInt || 0) % 12;
      notes.forEach((n, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = (i === 0 || i === active) ? '#fde047' : '#94a3b8';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(n, cx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 10));
      });
    } else if (idx === 2) {
      // Step timeline for 3 vs 4 pulses
      const padL = w * 0.12, pw = w * 0.80;
      [[3, '#facc15', h * 0.34], [4, '#2dd4bf', h * 0.56], [5, '#fb7185', h * 0.78]].forEach(([n, col, y]) => {
        ctx.strokeStyle = 'rgba(148,163,214,0.28)'; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
        for (let k = 0; k < n; k++) {
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(padL + (k / n) * pw, y, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.fillText(`${n}`, padL - 8, y + 3);
      });
    } else if (idx === 3) {
      // Eigenmode (n, m) grid highlight
      const padX = w * 0.18, padY = h * 0.16, sz = Math.min(w * 0.64, h * 0.72) / 5;
      for (let r = 1; r <= 5; r++) {
        for (let c = 1; c <= 5; c++) {
          const hit = (r === state.n && c === state.m) || (r === state.m && c === state.n);
          ctx.fillStyle = hit ? '#c084fc' : 'rgba(192,132,252,0.14)';
          ctx.fillRect(padX + (c - 1) * sz + 2, padY + (r - 1) * sz + 2, sz - 4, sz - 4);
        }
      }
      ctx.fillStyle = '#e9d5ff'; ctx.textAlign = 'left'; ctx.fillText(`(${state.n || 1},${state.m || 2})`, w * 0.04, h * 0.16);
    } else if (idx === 4) {
      // Contrary motion velocity arrows
      const cy = h * 0.54;
      const dir = Math.cos(lt * 2.2) >= 0 ? 1 : -1;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(w * 0.2, cy); ctx.lineTo(w * 0.8, cy - dir * h * 0.26); ctx.stroke();
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(w * 0.2, cy); ctx.lineTo(w * 0.8, cy + dir * h * 0.26); ctx.stroke();
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'left'; ctx.fillText('Contrary Motion', w * 0.08, h * 0.16);
    } else {
      // Tension -> Resolution arc
      const padL = w * 0.08, baseY = h * 0.82, pw = w * 0.84, ph = h * 0.60;
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const f = i / 70;
        const tens = Math.exp(-Math.pow((f - 0.35) / 0.22, 2));
        const x = padL + f * pw, y = baseY - tens * ph;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const pf = clamp(state.p || 0, 0, 1);
      const curT = Math.exp(-Math.pow((pf - 0.35) / 0.22, 2));
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(padL + pf * pw, baseY - curT * ph, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.textAlign = 'left'; ctx.fillText('V⁷ Peak', padL + pw * 0.22, h * 0.16);
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'right'; ctx.fillText('I Home', padL + pw, h * 0.74);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-architecture-of-sound-music.webm',
    soundProfile: { filterFreq: 2500, delayTime: 0.36, padWave: 'sine', chimeWave: 'sine', beatRate: 1.85 },
    renderScene,
    drawLogicDiagram
  });
})(window);
