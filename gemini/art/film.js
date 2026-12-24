(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;
  const PHI = (1 + Math.sqrt(5)) / 2;

  const CHAPTERS = [
    {
      id: 'proportion',
      num: 'I',
      shortTitle: 'Golden Proportion',
      title: 'Proportion & The Golden Spiral',
      era: 'Fibonacci · Self-Similarity · Scale Harmony',
      tag: 'φ = 1.618',
      stepLabel: 'CRAFT',
      diagramTitle: 'GOLDEN SECTION RATIO  (a+b)/a = a/b',
      accent: '#f59e0b',
      accent2: '#fde047',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.5 },
      captions: [
        [0, 6.6, 'Before a work of art tells a story, its proportions speak directly to the quiet geometry of our eyes.'],
        [6.6, 13.4, 'Subdivide a golden rectangle, and the leftover frame reproduces the exact same proportion infinitely inward.'],
        [13.4, 20, 'From nautilus shells and sunflower seeds to classical facades, self-similar ratio feels effortlessly poised.']
      ],
      formulas: [
        'φ = (1 + √5) / 2 ≈ 1.6180339887…',
        'Fₙ₊₁ / Fₙ  ⟶  φ   [Fibonacci Convergence]',
        'r(θ) = a · e^{b·θ}   [Logarithmic Spiral]'
      ],
      explanations: [
        'The golden ratio splits a whole into major and minor parts that echo the whole itself.',
        'Logarithmic spirals grow in size without ever changing their shape — nature’s blueprint for growth.',
        'Harmonic proportion creates visual rhythm before a single brush stroke is colored.'
      ],
      code: [
        'rect = GoldenRectangle(width = height * φ)',
        'for step in 1..7: carve_square() + arc(90°)',
        'spiral(θ) = r₀ * exp(0.30635 * θ)',
        'eye_flow = follow_curve_to_focal_point()'
      ]
    },
    {
      id: 'tessellation',
      num: 'II',
      shortTitle: 'Sacred Tessellation',
      title: 'Symmetry & Sacred Tessellation',
      era: 'Girih Stars · Rosettes · Wallpaper Groups',
      tag: 'D₁₀ ROSETTE',
      stepLabel: 'CRAFT',
      diagramTitle: '10-FOLD ROTATIONAL SYMMETRY AXES',
      accent: '#60a5fa',
      accent2: '#f59e0b',
      start: 20,
      end: 40,
      music: { root: 246.94, ratios: [1, 1.125, 1.333, 1.5, 1.6875, 2], beatRate: 1.85 },
      captions: [
        [20, 26.8, 'Across centuries, master artisans wove compass circles into ten-fold star rosettes and endless strapwork.'],
        [26.8, 33.4, 'Every repeating tile obeys one of the seventeen crystallographic wallpaper groups of the Euclidean plane.'],
        [33.4, 40, 'Symmetry calms the mind — while a single subtle surprise inside symmetry wakes it into wonder.']
      ],
      formulas: [
        '17 Wallpaper Groups exhaust all periodic 2D tilings',
        '10-Fold Girih Star: 36° rotational lattice + decagonal petals',
        'Beauty = Order (Symmetry) × Surprise (Graceful Variation)'
      ],
      explanations: [
        'Islamic geometric art constructs dazzling complexity using nothing but an unmarked straightedge and compass.',
        'Ten-fold stars connect intimately to quasi-periodic Penrose tilings discovered centuries later.',
        'Pure chaos exhausts attention; pure repetition numbs it — art dances cleanly between them.'
      ],
      code: [
        'for k in 0..9: ray(angle = k * 36°)',
        'interlace(inner_star, outer_petals)',
        'tile_plane(symmetry = D10_rosette)',
        'balance(order, delicate_variation)'
      ]
    },
    {
      id: 'perspective',
      num: 'III',
      shortTitle: 'Perspective & Light',
      title: 'Perspective, Depth & Chiaroscuro',
      era: 'Brunelleschi · Vanishing Point · Luminance',
      tag: 'x′ = f·x / z',
      stepLabel: 'CRAFT',
      diagramTitle: 'PINHOLE PROJECTION TO HORIZON LINE',
      accent: '#fb923c',
      accent2: '#fde047',
      start: 40,
      end: 60,
      music: { root: 261.63, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.55 },
      captions: [
        [40, 46.8, 'In Florence, Brunelleschi discovered that parallel lines receding into distance meet at one point on the horizon.'],
        [46.8, 53.4, 'Suddenly a flat two-dimensional canvas opened like a window into sunlit colonnades and endless space.'],
        [53.4, 60, 'Pair projective geometry with chiaroscuro — light against shadow — and flat pixels acquire weight and air.']
      ],
      formulas: [
        '(x′, y′) = (f · x / z,  f · y / z)   [Perspective Projection]',
        'Parallel lines converge at the Vanishing Point on the Horizon',
        'Chiaroscuro: Value contrast sculpts 3D form before hue'
      ],
      explanations: [
        'Dividing by depth z shrinks distant arches proportionally, mimicking the optics of the human eye.',
        'Placing the horizon line shifts emotional mood: low horizons feel monumental; high horizons feel intimate.',
        'Luminance hierarchy guides the viewer’s gaze straight to the luminous focal sun.'
      ],
      code: [
        'horizon_y = h * 0.52; vp = (cx, horizon_y)',
        'for depth z in 1..12: scale = focal / z',
        'draw_colonnade_arch(vp, scale, light_falloff)',
        'cast_shadow(angle = sun_elevation)'
      ]
    },
    {
      id: 'color',
      num: 'IV',
      shortTitle: 'Color Harmony',
      title: 'Color Chords & Chromatic Light',
      era: 'Complementary · Triadic · Simultaneous Contrast',
      tag: 'HSL / OKLCH',
      stepLabel: 'CRAFT',
      diagramTitle: 'COLOR WHEEL HARMONY CHORD',
      accent: '#fb7185',
      accent2: '#38bdf8',
      start: 60,
      end: 80,
      music: { root: 293.66, ratios: [1, 1.125, 1.25, 1.5, 1.75, 2], beatRate: 1.8 },
      captions: [
        [60, 66.8, 'Color never exists alone — every hue changes character the instant another color stands beside it.'],
        [66.8, 73.4, 'Like musical chords on a wheel, complementary pairs spark drama while analogous hues breathe serene unity.'],
        [73.4, 80, 'From stained-glass cathedrals to Rothko’s glowing fields, light filtered through color resonates straight to mood.']
      ],
      formulas: [
        'Complementary: ΔH = 180°   |   Triadic: ΔH = 120°',
        'Analogous: ΔH = ±30°   [Serene Atmospheric Unity]',
        'Simultaneous Contrast: Surround shifts perceived luminance & hue'
      ],
      explanations: [
        'Warm amber against deep ultramarine creates luminous vibrancy without harsh neon saturation.',
        'Geometric chords inscribed inside the hue wheel predict visual harmony just like musical intervals.',
        'Subtle luminance restraint lets accent colors glow like jewels.'
      ],
      code: [
        'base_hue = sweep_wheel(t)',
        'chord = [base_hue, base + 120°, base + 240°]',
        'paint_stained_glass(chord, soft_luminance)',
        'check_contrast(figure, ground) >= balanced'
      ]
    },
    {
      id: 'fractals',
      num: 'V',
      shortTitle: 'Living Fractals',
      title: 'Nature’s Brush — Organic Fractals',
      era: 'Barnsley Fern · Self-Similarity · Mid-D Comfort',
      tag: 'D ≈ 1.45',
      stepLabel: 'CRAFT',
      diagramTitle: 'FRACTAL DIMENSION D & VISUAL COMFORT',
      accent: '#34d399',
      accent2: '#fbbf24',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.65 },
      captions: [
        [80, 86.8, 'Clouds are not spheres, mountains are not cones — nature paints with recursive, self-similar fractals.'],
        [86.8, 93.4, 'Four tiny affine equations iterated thousands of times conjure a fern frond indistinguishable from a forest floor.'],
        [93.4, 100, 'Remarkably, human vision relaxes most deeply when viewing mid-range fractal dimensions around D ≈ 1.3 to 1.5.']
      ],
      formulas: [
        'fᵢ(x, y) = Aᵢ·[x, y]ᵀ + bᵢ   [Iterated Function System]',
        'Hausdorff Dimension D = ln(N) / ln(1/s) ∈ (1, 2)',
        'Biophilic Sweet Spot: Visual stress drops near D ≈ 1.4'
      ],
      explanations: [
        'Simple repeated affine transforms encode immense organic complexity in a handful of numbers.',
        'Trees, rivers, lightning, and coastlines share the same branching geometry across orders of magnitude.',
        'Our visual cortex evolved inside fractal forests — explaining why organic complexity feels deeply restorative.'
      ],
      code: [
        'p = (0, 0)   // Barnsley IFS Fern',
        'for step in 1..4000: choose affine transform fᵢ',
        'p = A[i] * p + b[i]; plot_luminous_leaf(p)',
        'measure_dimension(D ≈ 1.45)  // restorative'
      ]
    },
    {
      id: 'negative-space',
      num: 'VI',
      shortTitle: 'Negative Space (Ma)',
      title: 'Negative Space — The Beauty of Silence',
      era: 'Ma (間) · Ensō · Wabi-Sabi',
      tag: 'MA · FIGURE/GROUND',
      stepLabel: 'CRAFT',
      diagramTitle: 'FIGURE–GROUND BREATHING RATIO',
      accent: '#fde047',
      accent2: '#f59e0b',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.25 },
      captions: [
        [100, 106.8, 'The hardest lesson in every art is knowing what to leave out — the pause that makes the note audible.'],
        [106.8, 113.5, 'In Japanese aesthetics, Ma (間) honors the living emptiness between strokes — an unclosed Ensō circle welcoming the viewer in.'],
        [113.5, 120, 'Beauty is not perfection polished to sterility; it is truth, proportion, and honest imperfection given room to breathe.']
      ],
      formulas: [
        'Ma (間): The interval is as eloquent as the mark',
        'Ensō: One unhurried brush stroke — open, imperfect, complete',
        'Form is emptiness; emptiness gives form its grace'
      ],
      explanations: [
        'Generous negative space elevates a single gesture into a focal monument.',
        'Leaving a circle subtly unclosed invites imagination and honors Wabi-Sabi imperfection.',
        'Great composition knows when to stop adding and let silence finish the sentence.'
      ],
      code: [
        'clear_clutter(); reserve_silence(70% canvas)',
        'paint_enso(single_breath, tapered_ink, open_gap)',
        'balance_figure_ground(ratio ≈ 0.28)',
        'stop_before_overworking()  // grace preserved'
      ]
    }
  ];

  // Precompute 3,500 Barnsley Fern points deterministically for Movement V
  const FERN_PTS = [];
  (function buildFern() {
    let x = 0, y = 0, seed = 1337;
    for (let i = 0; i < 3600; i++) {
      seed = (seed * 16807) % 2147483647;
      const r = seed / 2147483647;
      let nx, ny;
      if (r < 0.01) { nx = 0; ny = 0.16 * y; }
      else if (r < 0.86) { nx = 0.85 * x + 0.04 * y; ny = -0.04 * x + 0.85 * y + 1.6; }
      else if (r < 0.93) { nx = 0.20 * x - 0.26 * y; ny = 0.23 * x + 0.22 * y + 1.6; }
      else { nx = -0.15 * x + 0.28 * y; ny = 0.26 * x + 0.24 * y + 0.44; }
      x = nx; y = ny;
      FERN_PTS.push([x, y]);
    }
  })();

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#1c1613');
    bg.addColorStop(0.58, '#110d0b');
    bg.addColorStop(1, '#080605');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.35, 0, w * 0.28, h * 0.35, w * 0.46);
    g1.addColorStop(0, accent + '1a');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.65, 0, w * 0.72, h * 0.65, w * 0.46);
    g2.addColorStop(0, accent2 + '14');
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
      // I. Golden Proportion — Nested Fibonacci squares & luminous gold logarithmic spiral unfolding
      const frameH = minD * 0.66, frameW = frameH * PHI;
      let rx = cx - frameW * 0.5, ry = cy - frameH * 0.5, rw = frameW, rh = frameH;
      const steps = Math.min(7, Math.max(1, Math.floor(1 + p * 7.5)));

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);

      for (let i = 0; i < steps; i++) {
        const dir = i % 4;
        const sq = Math.min(rw, rh);
        ctx.fillStyle = `rgba(245, 158, 11, ${(0.04 + i * 0.025).toFixed(3)})`;
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)'; ctx.lineWidth = 1.4;

        let ax, ay, aStart, aEnd;
        if (dir === 0) {
          ctx.fillRect(rx, ry, sq, sq); ctx.strokeRect(rx, ry, sq, sq);
          ax = rx + sq; ay = ry + sq; aStart = Math.PI; aEnd = Math.PI * 1.5;
          rx += sq; rw -= sq;
        } else if (dir === 1) {
          ctx.fillRect(rx, ry, sq, sq); ctx.strokeRect(rx, ry, sq, sq);
          ax = rx; ay = ry + sq; aStart = Math.PI * 1.5; aEnd = Math.PI * 2;
          ry += sq; rh -= sq;
        } else if (dir === 2) {
          ctx.fillRect(rx + rw - sq, ry, sq, sq); ctx.strokeRect(rx + rw - sq, ry, sq, sq);
          ax = rx + rw - sq; ay = ry; aStart = 0; aEnd = Math.PI * 0.5;
          rw -= sq;
        } else {
          ctx.fillRect(rx, ry + rh - sq, sq, sq); ctx.strokeRect(rx, ry + rh - sq, sq, sq);
          ax = rx + sq; ay = ry + rh - sq; aStart = Math.PI * 0.5; aEnd = Math.PI;
          rh -= sq;
        }

        // Golden Quarter-Arc
        ctx.save();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.2;
        ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(ax, ay, sq, aStart, aEnd); ctx.stroke();
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Ratio φ', '1.618034'],
          ['Subdivisions', `${steps} / 7 Squares`],
          ['Spiral Angle', `${steps * 90}°`],
          ['Focal Point', 'Convergent ✓']
        ],
        logicState: { steps, p }
      };
    } else if (index === 1) {
      // II. Sacred 10-Fold Girih Rosette Star Tessellation
      const rot = lt * 0.14;
      const drawRosette = (rcx, rcy, R, alpha) => {
        ctx.save();
        ctx.globalAlpha *= alpha;
        // 10-pointed interlaced double pentagram star
        const spikes = 10;
        ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 1.9;
        ctx.beginPath();
        for (let k = 0; k <= spikes * 2; k++) {
          const a = (k / (spikes * 2)) * Math.PI * 2 + rot;
          const rad = k % 2 === 0 ? R : R * 0.52;
          const x = rcx + Math.cos(a) * rad, y = rcy + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();

        // Inner golden decagram strapwork
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let k = 0; k <= spikes; k++) {
          const a = ((k * 3) % spikes) / spikes * Math.PI * 2 + rot;
          const x = rcx + Math.cos(a) * R * 0.72, y = rcy + Math.sin(a) * R * 0.72;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Outer floral petals
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)'; ctx.lineWidth = 1.3;
        for (let k = 0; k < spikes; k++) {
          const a = (k / spikes) * Math.PI * 2 + rot;
          const px = rcx + Math.cos(a) * R * 0.86, py = rcy + Math.sin(a) * R * 0.86;
          ctx.beginPath(); ctx.arc(px, py, R * 0.14, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      };

      const mainR = minD * 0.31;
      drawRosette(cx, cy, mainR, 1);
      const satReveal = smoothstep(0.25, 0.7, p);
      if (satReveal > 0.02) {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 - rot * 0.5;
          drawRosette(cx + Math.cos(a) * mainR * 1.48, cy + Math.sin(a) * mainR * 1.48, mainR * 0.48, satReveal * 0.75);
        }
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Symmetry', '10-Fold D₁₀'],
          ['Base Angle', '36.0° Lattice'],
          ['Tiling Motif', 'Girih Rosette'],
          ['Plane Groups', '17 Wallpaper']
        ],
        logicState: { rot, satReveal }
      };
    } else if (index === 2) {
      // III. Renaissance Perspective — Glowing Sunlit Colonnade receding to a single Horizon Vanishing Point
      const vpX = cx + Math.sin(lt * 0.4) * w * 0.06;
      const vpY = h * 0.50;

      // Horizon line & radiant sun
      const sun = ctx.createRadialGradient(vpX, vpY, 4, vpX, vpY, minD * 0.25);
      sun.addColorStop(0, '#fef9c3'); sun.addColorStop(0.35, 'rgba(251, 146, 60, 0.42)'); sun.addColorStop(1, 'transparent');
      ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(vpX, vpY, minD * 0.25, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, vpY); ctx.lineTo(w, vpY); ctx.stroke();

      // Orthogonals radiating from vanishing point across floor & ceiling
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.26)'; ctx.lineWidth = 1.1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(vpX, vpY); ctx.lineTo(cx + i * w * 0.16, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(vpX, vpY); ctx.lineTo(cx + i * w * 0.16, 0); ctx.stroke();
      }

      // Receding architectural arches gliding smoothly forward!
      for (let k = 0; k < 10; k++) {
        const z = 0.6 + ((k - (lt * 1.1) % 1 + 10) % 10) * 0.85;
        const sc = 1.2 / z;
        const aw = w * 0.42 * sc, ah = h * 0.44 * sc;
        const alpha = clamp(1.1 - z / 9.5, 0.12, 0.92);
        ctx.strokeStyle = `rgba(253, 230, 138, ${alpha.toFixed(2)})`;
        ctx.lineWidth = Math.max(1, 2.8 * sc);
        // Arch pillars + semicircle vault
        ctx.beginPath();
        ctx.moveTo(vpX - aw, vpY + ah);
        ctx.lineTo(vpX - aw, vpY - ah * 0.2);
        ctx.arc(vpX, vpY - ah * 0.2, aw, Math.PI, 0, false);
        ctx.lineTo(vpX + aw, vpY + ah);
        ctx.stroke();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Projection', '1-Point Linear'],
          ['Vanishing Pt', `(${Math.round(vpX)}, ${Math.round(vpY)})`],
          ['Depth Falloff', '1 / z Scale'],
          ['Lighting', 'Chiaroscuro']
        ],
        logicState: { vpX, vpY, w, h }
      };
    } else if (index === 3) {
      // IV. Color Harmony — Luminous Stained-Glass Panes shifting through Complementary, Triadic, and Analogous chords
      const modeIdx = Math.min(2, Math.floor(p * 3));
      const modeNames = ['Complementary (180°)', 'Triadic (120°)', 'Analogous (±32°)'];
      const baseH = (32 + lt * 16) % 360;
      const hues = modeIdx === 0
        ? [baseH, (baseH + 180) % 360, baseH, (baseH + 180) % 360]
        : modeIdx === 1
          ? [baseH, (baseH + 120) % 360, (baseH + 240) % 360, baseH]
          : [(baseH - 32 + 360) % 360, baseH, (baseH + 32) % 360, (baseH + 16) % 360];

      // Cathedral stained-glass rose & Mondrian-inspired luminous panes
      const padX = w * 0.14, padY = h * 0.17, gw = w * 0.72, gh = h * 0.64;
      const panes = [
        [0, 0, 0.38, 0.56, hues[0]],
        [0.38, 0, 0.62, 0.36, hues[1]],
        [0.38, 0.36, 0.32, 0.64, hues[2]],
        [0.70, 0.36, 0.30, 0.64, hues[3]],
        [0, 0.56, 0.38, 0.44, hues[2]]
      ];
      panes.forEach(([fx, fy, fw, fh, hue]) => {
        const px = padX + fx * gw, py = padY + fy * gh, pw = fw * gw, ph = fh * gh;
        const gr = ctx.createLinearGradient(px, py, px + pw, py + ph);
        gr.addColorStop(0, `hsla(${hue}, 78%, 56%, 0.68)`);
        gr.addColorStop(1, `hsla(${(hue + 18) % 360}, 72%, 34%, 0.55)`);
        ctx.fillStyle = gr;
        ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
        ctx.strokeStyle = '#0f0c0b'; ctx.lineWidth = 5;
        ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
      });

      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
      ctx.fillText(`Chromatic Chord: ${modeNames[modeIdx]}`, cx, h * 0.13);

      out = {
        stepIdx: modeIdx,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Harmony', modeNames[modeIdx].split(' (')[0]],
          ['Base Hue', `${Math.round(baseH)}°`],
          ['Span', modeIdx === 0 ? '180°' : modeIdx === 1 ? '120°' : '±32°'],
          ['Contrast', 'Luminous Glass']
        ],
        logicState: { baseH, hues, modeIdx }
      };
    } else if (index === 4) {
      // V. Living Fractals — Glowing Barnsley IFS Fern growing progressively in real time!
      const count = Math.min(FERN_PTS.length, Math.max(120, Math.floor(p * FERN_PTS.length * 1.15)));
      const scale = minD * 0.072;
      const sway = Math.sin(lt * 0.85) * 0.03;

      for (let i = 0; i < count; i++) {
        const [fx, fy] = FERN_PTS[i];
        const rx = fx + fy * sway;
        const px = cx + rx * scale;
        const py = h * 0.86 - fy * scale;
        const hue = 128 + (fy / 10) * 42;
        ctx.fillStyle = `hsla(${hue}, 82%, 62%, 0.72)`;
        ctx.fillRect(px, py, 2.2, 2.2);
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['IFS Points', `${count} / ${FERN_PTS.length}`],
          ['Fractal Dim D', '≈ 1.45 (Natural)'],
          ['Affine Maps', '4 Simple Rules'],
          ['Response', 'Biophilic Calm']
        ],
        logicState: { count, p }
      };
    } else {
      // VI. Negative Space (Ma) — Single luminous Zen Ensō ink-gold circle breathing inside vast silence + Finale
      const strokeProg = smoothstep(0.05, 0.58, p);
      const R = minD * 0.25;
      const maxAngle = Math.PI * 1.84 * strokeProg; // intentionally left subtly open!

      // Tapered calligraphic brush stroke painted as overlapping segments
      const segs = 120;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        if (f > strokeProg) break;
        const a = -Math.PI * 0.65 + f * Math.PI * 1.84;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        // Brush thickens gently then tapers into dry-brush wisps at end
        const width = minD * 0.032 * Math.sin(f * Math.PI * 0.85 + 0.15) * (1 - f * 0.35);
        const alpha = 0.22 + 0.68 * (1 - f * 0.55);
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(x, y, Math.max(2, width), 0, Math.PI * 2); ctx.fill();
      }

      const finale = smoothstep(0.70, 0.90, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.72; ctx.fillStyle = '#0b0908'; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3'; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.062)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE GRAMMAR OF BEAUTY', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0; ctx.fillStyle = '#fde68a';
        ctx.font = `400 ${Math.round(minD * 0.027)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Proportion · Symmetry · Light · Silence', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Negative Space', '72% Silence (Ma)'],
          ['Brush Arc', `${Math.round((maxAngle / Math.PI) * 180)}° (Open)`],
          ['Aesthetic', 'Wabi-Sabi / Ensō'],
          ['Restraint', 'Essential Only']
        ],
        logicState: { strokeProg, p }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Golden Section split bar a : b
      const bx = w * 0.10, by = h * 0.44, bw = w * 0.80, bh = h * 0.22;
      const major = bw / PHI;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.72)'; ctx.fillRect(bx, by, major, bh);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)'; ctx.fillRect(bx + major, by, bw - major, bh);
      ctx.strokeStyle = '#fef08a'; ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center';
      ctx.fillText('a (61.8%)', bx + major * 0.5, by - 8);
      ctx.fillText('b (38.2%)', bx + major + (bw - major) * 0.5, by + bh + 15);
    } else if (idx === 1) {
      // 10-fold symmetry axes wheel
      const cx = w * 0.5, cy = h * 0.52, r = Math.min(w, h) * 0.36;
      ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 1.3;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI + (state.rot || 0);
        ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke();
      }
      ctx.strokeStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    } else if (idx === 2) {
      // Perspective rays converging to horizon dot
      const vx = w * 0.5, vy = h * 0.48;
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.5)'; ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(w * (0.5 + i * 0.16), h * 0.92); ctx.stroke();
      }
      ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(w * 0.08, vy); ctx.lineTo(w * 0.92, vy); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(vx, vy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'left'; ctx.fillText('Horizon VP', w * 0.08, h * 0.22);
    } else if (idx === 3) {
      // Color Wheel + active harmony chord polygon
      const cx = w * 0.5, cy = h * 0.52, r = Math.min(w, h) * 0.36;
      for (let a = 0; a < 360; a += 10) {
        const rad = (a * Math.PI) / 180;
        ctx.fillStyle = `hsl(${a}, 85%, 60%)`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      const hues = state.hues || [30, 210];
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      hues.slice(0, 3).forEach((hue, i) => {
        const rad = (hue * Math.PI) / 180;
        const x = cx + Math.cos(rad) * r, y = cy + Math.sin(rad) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath(); ctx.stroke();
    } else if (idx === 4) {
      // Fractal Dimension comfort bell curve peaking near D = 1.45
      const padL = w * 0.10, baseY = h * 0.80, pw = w * 0.80, ph = h * 0.56;
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const f = i / 70;
        const d = 1 + f; // 1.0 to 2.0
        const comfort = Math.exp(-Math.pow((d - 1.45) / 0.24, 2));
        const x = padL + f * pw, y = baseY - comfort * ph;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(padL + 0.45 * pw, baseY - ph, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'center'; ctx.fillText('D=1.0      D≈1.45      D=2.0', w * 0.5, h * 0.94);
    } else {
      // Figure vs Negative Space ratio bar (28% / 72%)
      const bx = w * 0.10, by = h * 0.44, bw = w * 0.80, bh = h * 0.22;
      ctx.fillStyle = '#fde047'; ctx.fillRect(bx, by, bw * 0.28, bh);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'; ctx.fillRect(bx + bw * 0.28, by, bw * 0.72, bh);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)'; ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'left'; ctx.fillText('Form 28%', bx, by - 8);
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'right'; ctx.fillText('Silence / Ma 72%', bx + bw, by + bh + 16);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-grammar-of-beauty-art.webm',
    soundProfile: { filterFreq: 2050, delayTime: 0.46, padWave: 'sine', chimeWave: 'sine', beatRate: 1.5 },
    renderScene,
    drawLogicDiagram
  });
})(window);
