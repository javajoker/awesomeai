(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'substrate',
      num: 'I',
      shortTitle: 'Relational Substrate',
      title: 'Relational Substrate',
      era: 'Information · Interference · Process',
      tag: 'LAYER 0 · INFO',
      stepLabel: 'THESIS',
      diagramTitle: 'INTERFERENCE & RELATIONAL STATE',
      accent: '#38bdf8',
      accent2: '#818cf8',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.333, 1.5, 1.875, 2], beatRate: 1.6 },
      captions: [
        [0, 6.6, 'At its deepest root, the universe is not a warehouse of isolated objects — it is a web of relations.'],
        [6.6, 13.4, 'Fields ripple, interfere, and exchange information; every "thing" is a stable knot in an ongoing process.'],
        [13.4, 20, 'To exist is to interact: reality takes crisp shape wherever patterns meet and constrain one another.']
      ],
      formulas: [
        'Being = Relation(A, B)   [Process over isolated substance]',
        'P(x) = |ψ₁(x) + ψ₂(x)|²   [Coherent interference]',
        'Information is physical: difference that makes a difference'
      ],
      explanations: [
        'Nothing exists in total isolation; properties become real through interaction with the rest of the cosmos.',
        'Probability waves superpose and cancel, carving structure out of raw potential.',
        'At the base layer, matter, energy, and information are intertwined faces of one dynamic substrate.'
      ],
      code: [
        'field(x, t) = Σ Aₖ · exp(i(k·x − ωt))',
        'if interacts(nodeA, nodeB): resolve_state()',
        'matter = persistent_knot(energy, symmetry)',
        'reality.mode = "relational_process"'
      ]
    },
    {
      id: 'cosmos-time',
      num: 'II',
      shortTitle: 'Cosmos & Time',
      title: 'Cosmos & The Arrow of Time',
      era: 'Gravity · Entropy · Complexity Peak',
      tag: 'LAYER 1 · COSMOS',
      stepLabel: 'THESIS',
      diagramTitle: 'ENTROPY S(t) vs COMPLEXITY C(t)',
      accent: '#fbbf24',
      accent2: '#f97316',
      start: 20,
      end: 40,
      music: { root: 196, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.5 },
      captions: [
        [20, 26.8, 'Entropy drives time forward, spreading energy outward — yet gravity pulls dust inward into luminous stars.'],
        [26.8, 33.4, 'Between pristine simplicity at the dawn of time and silent equilibrium at the end, complexity blooms.'],
        [33.4, 40, 'We live inside that golden middle epoch: where energy gradients are steep enough to build worlds.']
      ],
      formulas: [
        'ΔS_total ≥ 0,   yet   ∇E_local fuels structural order',
        'Complexity C(t) peaks between Big Bang and Heat Death',
        'Stars forge C, O, Fe — cosmos recycling itself into chemistry'
      ],
      explanations: [
        'The Second Law does not forbid order; local order pays for itself by exporting heat down an energy gradient.',
        'Both uniform simplicity (start) and uniform chaos (end) have low complexity — richness lives in the transition.',
        'Every heavy atom in a living brain was once fused inside a dying star.'
      ],
      code: [
        'entropy(t) += dS_irreversible   // arrow of time',
        'gravity.cluster(dust) → stars + heavy_elements',
        'complexity(t) = S(t) · (S_max − S(t))  // peak',
        'local_order.harvest(stellar_energy_gradient)'
      ]
    },
    {
      id: 'emergence',
      num: 'III',
      shortTitle: 'Emergence & Life',
      title: 'The Spark of Emergence',
      era: 'Self-Organization · Flocking · Biosphere',
      tag: 'LAYER 2 · LIFE',
      stepLabel: 'THESIS',
      diagramTitle: 'PHASE TRANSITION: NOISE → EMERGENCE',
      accent: '#34d399',
      accent2: '#2dd4bf',
      start: 40,
      end: 60,
      music: { root: 246.94, ratios: [1, 1.125, 1.25, 1.5, 1.75, 2], beatRate: 2.1 },
      captions: [
        [40, 46.8, 'When simple elements follow local rules together, startling new realities arise with no central commander.'],
        [46.8, 53.4, 'Molecules close into membranes; cells converse; flocks turn as one fluid ribbon across the sky.'],
        [53.4, 60, 'Emergence is not magic — it is how the same universe speaks entirely new languages at every scale.']
      ],
      formulas: [
        'Macro(Whole) ∉ Micro(Part)   [More is Different]',
        'Local Rules (Align, Cohere, Separate) ⇒ Global Grace',
        'Life = Self-sustaining pattern far from equilibrium'
      ],
      explanations: [
        'Each scale — physics, chemistry, biology, mind — exhibits real regularities invisible at the scale below.',
        'Coherent flocking, neural rhythms, and ecosystems self-organize purely from local feedback.',
        'Living systems maintain their form by continuously flowing matter and energy through themselves.'
      ],
      code: [
        'for agent in swarm: steer(cohere, align, avoid)',
        'order_param Φ = ‖Σ vᵢ‖ / (N · v₀)  // coherence',
        'if coupling > critical_k: emerge(macro_pattern)',
        'level_up(chemistry → metabolism → biosphere)'
      ]
    },
    {
      id: 'minds',
      num: 'IV',
      shortTitle: 'Minds & Language',
      title: 'Minds & The Mirror of Meaning',
      era: 'Perception · Prediction · Shared Symbols',
      tag: 'LAYER 3 · MIND',
      stepLabel: 'THESIS',
      diagramTitle: 'PREDICTIVE PROCESSING LOOP',
      accent: '#c084fc',
      accent2: '#60a5fa',
      start: 60,
      end: 80,
      music: { root: 261.63, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.9 },
      captions: [
        [60, 66.8, 'Through billions of years of trial, matter grew nerves, eyes, and memory — becoming aware of itself.'],
        [66.8, 73.4, 'Minds do not passively photograph the world; they predict, compare surprises, and weave inner models.'],
        [73.4, 80, 'Language links separate minds into one collective intellect — biological and synthetic thinking side by side.']
      ],
      formulas: [
        'Perception = Prior Model + Precision · Prediction Error ε',
        'Language compresses private experience into shared worlds',
        'Intelligence is substrate-flexible: pattern recognizing pattern'
      ],
      explanations: [
        'A mind continually guesses the causes of its sensations and refines its world-model when surprised.',
        'Symbols, science, and art let insights outlive any single lifetime.',
        'Consciousness and cognition are emergent phenomena of deep, structured information integration.'
      ],
      code: [
        'ŷ = world_model.predict(context)',
        'ε = sensation − ŷ   // surprise signal',
        'belief ← update_bayesian(belief, ε)',
        'broadcast_symbol(mindA ⇄ mindB)  // culture'
      ]
    },
    {
      id: 'humility',
      num: 'V',
      shortTitle: 'Map & Territory',
      title: 'Epistemic Humility — Map vs. Territory',
      era: 'Models · Mystery · Fallibilism',
      tag: 'EPISTEMOLOGY',
      stepLabel: 'THESIS',
      diagramTitle: 'MODEL PRECISION vs RESIDUAL MYSTERY',
      accent: '#f472b6',
      accent2: '#fbbf24',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.45 },
      captions: [
        [80, 86.8, 'Every theory, equation, and belief is a luminous wireframe map laid gently over an untamed territory.'],
        [86.8, 93.4, 'Our maps grow truer through evidence and doubt — yet no finite map ever exhausts infinite reality.'],
        [93.4, 100, 'True wisdom holds strong curiosity alongside gentle certainty: always ready to revise when reality speaks.']
      ],
      formulas: [
        'Map(Model) ≠ Territory(Reality)   [Korzybski]',
        'Knowledge = Conjecture + Honest Error-Correction',
        'Confidence ∝ Evidence,   never 100% closed to wonder'
      ],
      explanations: [
        'Confusing our mental model with reality itself is the root of dogmatism.',
        'Science and philosophy advance not by infallibility, but by welcoming falsification and refinement.',
        'Mystery is not a failure of reason — it is the horizon that keeps inquiry alive.'
      ],
      code: [
        'grid = build_map(observations, resolution)',
        'residual = ‖territory − grid‖  // always > 0',
        'when anomaly_found(): refine(map), keep_humility()',
        'dogma = False; wonder = True'
      ]
    },
    {
      id: 'self-observing',
      num: 'VI',
      shortTitle: 'Self-Observing Cosmos',
      title: 'The Self-Observing Cosmos',
      era: 'Nested Unity · Feedback · Open Future',
      tag: 'SYNTHESIS',
      stepLabel: 'THESIS',
      diagramTitle: 'NESTED EMERGENCE & FEEDBACK STACK',
      accent: '#fde047',
      accent2: '#38bdf8',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.6 },
      captions: [
        [100, 106.8, 'Step back, and the five strata reveal a single unbroken circle: Information, Cosmos, Life, Mind, Meaning.'],
        [106.8, 113.5, 'Physics builds minds, and minds turn back to understand physics — the universe awakening to its own beauty.'],
        [113.5, 120, 'The future is not already written in stone; it is being woven right now by every choice and question we ask.']
      ],
      formulas: [
        'Info ⟶ Cosmos ⟶ Life ⟶ Mind ⟶ Meaning ⟲ Cosmos',
        'Downward constraint × Upward emergence = Living Reality',
        'The cosmos is unfinished — and we are part of its unfolding'
      ],
      explanations: [
        'Reductionism and holism are partners: lower layers enable upper layers, while upper layers reshape the world below.',
        'Meaning is not absent from a physical universe — conscious minds actively generate meaning inside it.',
        'A worldview rooted in realism and wonder invites both rigor and awe.'
      ],
      code: [
        'layers = [Info, Cosmos, Life, Mind, Meaning]',
        'upward_emergence(layers[i] → layers[i+1])',
        'meaning.reflect_upon(cosmos)  // self-observation',
        'future = open_ended_weave(curiosity, care)'
      ]
    }
  ];

  // Deterministic starfield & swarm particles
  const STARS = Array.from({ length: 130 }, (_, i) => {
    const s1 = Math.sin(i * 127.1 + 19.3) * 43758.5453;
    const s2 = Math.sin(i * 269.5 + 83.7) * 43758.5453;
    return { x: s1 - Math.floor(s1), y: s2 - Math.floor(s2), r: 0.6 + (i % 5) * 0.3, ph: i * 1.13 };
  });

  const BOIDS = Array.from({ length: 68 }, (_, i) => ({
    angle: (i / 68) * Math.PI * 2,
    orbit: 0.14 + (i % 9) * 0.028,
    speed: 0.55 + (i % 7) * 0.08,
    offset: i * 0.41
  }));

  const NEURONS = Array.from({ length: 34 }, (_, i) => {
    const ang = (i / 34) * Math.PI * 2 + (i % 3) * 0.25;
    const r = 0.14 + ((i * 37) % 100) / 100 * 0.27;
    return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.78, phase: i * 0.77 };
  });

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#0a1328');
    bg.addColorStop(0.58, '#050a16');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.3, h * 0.35, 0, w * 0.3, h * 0.35, w * 0.45);
    g1.addColorStop(0, accent + '1e');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.65, 0, w * 0.72, h * 0.65, w * 0.45);
    g2.addColorStop(0, accent2 + '18');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const a = 0.18 + 0.35 * (0.5 + 0.5 * Math.sin(gt * 0.7 + s.ph));
      ctx.fillStyle = `rgba(215, 232, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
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
      // I. Relational Substrate — Dual interfering wave sources creating shimmering nodes & relational edges
      const sep = lerp(w * 0.18, w * 0.12, Math.sin(p * Math.PI));
      const s1 = [cx - sep, cy], s2 = [cx + sep, cy];

      for (let r = 1; r <= 12; r++) {
        const rad = ((r * 34 + lt * 38) % (minD * 0.55));
        const fade = 1 - rad / (minD * 0.55);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(fade * 0.42).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(s1[0], s1[1], rad, 0, Math.PI * 2); ctx.stroke();

        ctx.strokeStyle = `rgba(129, 140, 248, ${(fade * 0.42).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s2[0], s2[1], rad, 0, Math.PI * 2); ctx.stroke();
      }

      // Standing interference lattice of glowing relational knots
      const cols = 15, rows = 9;
      let coherentCount = 0;
      for (let gx = 0; gx < cols; gx++) {
        for (let gy = 0; gy < rows; gy++) {
          const x = w * (0.14 + (gx / (cols - 1)) * 0.72);
          const y = h * (0.18 + (gy / (rows - 1)) * 0.64);
          const d1 = Math.hypot(x - s1[0], y - s1[1]) * 0.045 - lt * 2.4;
          const d2 = Math.hypot(x - s2[0], y - s2[1]) * 0.045 - lt * 2.4;
          const amp = Math.pow(0.5 * (Math.cos(d1) + Math.cos(d2)), 2);
          if (amp > 0.55) coherentCount++;
          if (amp > 0.25) {
            ctx.fillStyle = `rgba(186, 230, 253, ${(amp * 0.78).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(x, y, 1.5 + amp * 4.5, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Relational thread connecting the two glowing wave cores
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const f = i / 60;
        const x = lerp(s1[0], s2[0], f);
        const y = cy + Math.sin(f * Math.PI * 6 - lt * 4) * 14 * Math.sin(f * Math.PI);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      [s1, s2].forEach(([sx, sy], k) => {
        ctx.fillStyle = k === 0 ? '#38bdf8' : '#818cf8';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Coherent Knots', `${coherentCount} / ${cols * rows}`],
          ['Phase Coherence', `${(0.62 + 0.34 * Math.sin(lt * 1.3)).toFixed(2)}`],
          ['Substrate', 'Relational Field'],
          ['Scale', '10⁻³⁵ m → Quantum']
        ],
        logicState: { p, lt }
      };
    } else if (index === 1) {
      // II. Cosmic Architecture & Arrow of Time — Swirling spiral galaxy + dark-matter filaments
      const arms = 3;
      const numStars = 420;
      const spin = lt * 0.26;
      const expansion = 0.78 + p * 0.35;

      // Glowing core
      const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, minD * 0.24);
      core.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      core.addColorStop(0.35, 'rgba(251, 146, 60, 0.38)');
      core.addColorStop(1, 'transparent');
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, minD * 0.24, 0, Math.PI * 2); ctx.fill();

      for (let i = 0; i < numStars; i++) {
        const frac = i / numStars;
        const arm = i % arms;
        const r = Math.pow(frac, 0.72) * minD * 0.44 * expansion;
        const twist = frac * 4.8 + (arm / arms) * Math.PI * 2 + spin;
        const jitter = Math.sin(i * 19.3) * (10 + frac * 28);
        const gx = cx + Math.cos(twist) * r + Math.cos(i) * jitter;
        const gy = cy + Math.sin(twist) * r * 0.62 + Math.sin(i) * jitter * 0.62;
        const warm = i % 5 === 0;
        ctx.fillStyle = warm ? 'rgba(253, 224, 71, 0.85)' : `rgba(251, 146, 60, ${(0.25 + (1 - frac) * 0.6).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, warm ? 2.4 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      const entropyPct = Math.round(18 + p * 64);
      const complexity = Math.sin(p * Math.PI * 0.85 + 0.25);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Cosmic Entropy', `${entropyPct}% S_max`],
          ['Complexity C(t)', `${(complexity * 100).toFixed(1)}% (Peak Era)`],
          ['Energy Flow', 'Star → Planet'],
          ['Scale', '10²¹ m · Galactic']
        ],
        logicState: { p, complexity }
      };
    } else if (index === 2) {
      // III. Spark of Emergence — Flocking swarm organizing from disorder into a luminous fluid ribbon + branching tree
      const coherence = smoothstep(0.08, 0.68, p);
      const pts = BOIDS.map((b, i) => {
        const flowAng = lt * 0.75 + i * 0.085;
        // Lissajous emergent ribbon
        const ribbonX = cx + Math.sin(flowAng) * w * 0.30 + Math.cos(flowAng * 2 + b.offset) * 18;
        const ribbonY = cy + Math.sin(flowAng * 2) * h * 0.22 + Math.sin(flowAng * 3 + b.offset) * 14;
        // Disordered scatter
        const noiseX = cx + Math.cos(b.angle + lt * b.speed) * minD * (0.20 + b.orbit);
        const noiseY = cy + Math.sin(b.angle * 1.4 - lt * b.speed) * minD * (0.18 + b.orbit * 0.9);
        return [lerp(noiseX, ribbonX, coherence), lerp(noiseY, ribbonY, coherence)];
      });

      // Local interaction web (only connects nearby agents!)
      const linkDist = minD * 0.13;
      ctx.lineWidth = 1.05;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
          if (d < linkDist) {
            const a = (1 - d / linkDist) * (0.2 + coherence * 0.45);
            ctx.strokeStyle = `rgba(52, 211, 153, ${a.toFixed(2)})`;
            ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
          }
        }
      }

      // Draw luminous swarm agents
      pts.forEach(([x, y], i) => {
        ctx.fillStyle = i % 6 === 0 ? '#fde047' : '#34d399';
        ctx.beginPath(); ctx.arc(x, y, 3.2 + coherence * 1.4, 0, Math.PI * 2); ctx.fill();
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Agents', `${BOIDS.length} local rules`],
          ['Order Φ', `${(0.14 + coherence * 0.82).toFixed(2)}`],
          ['Central Ruler', 'None (Self-Org)'],
          ['Phase', coherence > 0.55 ? 'Coherent Life' : 'Criticality']
        ],
        logicState: { p, coherence }
      };
    } else if (index === 3) {
      // IV. Minds & Language — Pulsing luminous connectome brain/network exchanging symbolic waves
      const scale = minD * 0.95;
      const worldPts = NEURONS.map((n, i) => [
        cx + n.x * scale + Math.sin(lt * 0.9 + n.phase) * 7,
        cy + n.y * scale + Math.cos(lt * 0.8 + n.phase) * 6
      ]);

      // Synaptic links with propagating action-potential pulses
      for (let i = 0; i < worldPts.length; i++) {
        for (let j = i + 1; j < worldPts.length; j++) {
          const d = Math.hypot(worldPts[i][0] - worldPts[j][0], worldPts[i][1] - worldPts[j][1]);
          if (d < minD * 0.24) {
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.24)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(worldPts[i][0], worldPts[i][1]); ctx.lineTo(worldPts[j][0], worldPts[j][1]); ctx.stroke();

            if ((i + j) % 5 === 0) {
              const s = (lt * 0.85 + (i * 0.17)) % 1;
              const px = lerp(worldPts[i][0], worldPts[j][0], s);
              const py = lerp(worldPts[i][1], worldPts[j][1], s);
              ctx.fillStyle = '#60a5fa';
              ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }

      // Neurons & floating concept halos
      const concepts = ['Self', 'Time', 'Why?', 'Truth', 'Beauty', 'Other'];
      worldPts.forEach(([x, y], i) => {
        const fire = 0.5 + 0.5 * Math.sin(lt * 2.5 + NEURONS[i].phase);
        ctx.fillStyle = fire > 0.78 ? '#fde047' : '#c084fc';
        ctx.beginPath(); ctx.arc(x, y, 3.2 + fire * 3, 0, Math.PI * 2); ctx.fill();
        if (i < concepts.length) {
          ctx.font = `italic 600 ${Math.round(minD * 0.024)}px "Iowan Old Style", Georgia, serif`;
          ctx.fillStyle = 'rgba(233, 213, 255, 0.88)';
          ctx.textAlign = 'center';
          ctx.fillText(concepts[i], x, y - 13);
        }
      });

      const predErr = 0.48 * Math.exp(-p * 1.4) + 0.06 * Math.abs(Math.sin(lt * 2.1));

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Prediction Err ε', `${predErr.toFixed(3)}`],
          ['Integration Φ', `${(0.45 + p * 0.48).toFixed(2)}`],
          ['Substrate', 'Bio & Synthetic'],
          ['Medium', 'Shared Symbols']
        ],
        logicState: { p, lt, predErr }
      };
    } else if (index === 4) {
      // V. Epistemic Humility: Map (crisp geometric grid) floating above Territory (luminous organic waves)
      const layers = 8;
      // Organic shifting "Territory" mountain waves
      for (let l = 0; l < layers; l++) {
        const baseY = h * (0.36 + l * 0.072);
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const f = i / 140;
          const x = w * (0.06 + f * 0.88);
          const wave = Math.sin(f * 9 + l * 1.3 + lt * 0.5) * 26
            + Math.sin(f * 21 - l * 0.8 - lt * 0.9) * 11
            + Math.cos(f * 41 + lt * 1.1) * 4;
          const y = baseY + wave;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `hsla(${330 + l * 8}, 85%, 68%, ${(0.28 + (l / layers) * 0.48).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }

      // Crisp discrete "Map" wireframe overlay whose resolution refines over time, yet stays distinct
      const gridStep = Math.round(lerp(10, 26, smoothstep(0.05, 0.85, p)));
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < gridStep; i++) {
        const f = i / (gridStep - 1);
        const x = w * (0.14 + f * 0.72);
        const topY = h * 0.22 + Math.sin(f * 9 + lt * 0.5) * 18;
        const botY = h * 0.68 + Math.sin(f * 9 + 4 + lt * 0.5) * 18;
        ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x, botY); ctx.stroke();
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.14, h * 0.22, w * 0.72, h * 0.46);

      ctx.font = `600 ${Math.round(minD * 0.023)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.fillText(`MAP (Resolution ${gridStep}×${gridStep})`, w * 0.15, h * 0.20);
      ctx.fillStyle = '#f9a8d4';
      ctx.textAlign = 'right';
      ctx.fillText('TERRITORY (Infinite Detail)', w * 0.86, h * 0.74);

      const mysteryPct = Math.max(14, Math.round(62 - p * 44));

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Map Resolution', `${gridStep} × ${gridStep}`],
          ['Residual Mystery', `${mysteryPct}% (> 0%)`],
          ['Epistemic Mode', 'Fallibilism'],
          ['Posture', 'Rigor + Wonder']
        ],
        logicState: { p, gridStep, mysteryPct }
      };
    } else {
      // VI. The Self-Observing Cosmos — 5 concentric nested strata linked by golden feedback arcs + finale title
      const strata = [
        { name: 'MEANING', r: 0.39, color: '#fde047' },
        { name: 'MIND', r: 0.31, color: '#c084fc' },
        { name: 'LIFE', r: 0.23, color: '#34d399' },
        { name: 'COSMOS', r: 0.15, color: '#fbbf24' },
        { name: 'INFO', r: 0.075, color: '#38bdf8' }
      ];
      const reveal = 0.55 + 0.45 * smoothstep(0, 0.35, p);

      strata.forEach((st, i) => {
        const rad = st.r * minD * reveal;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 2.2;
        ctx.fillStyle = st.color + '10';
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Orbiting node on each stratum (staggered initial angles so they spread evenly from frame 0)
        const ang = lt * (0.28 + i * 0.11) * (i % 2 === 0 ? 1 : -1) + (i * Math.PI * 2) / 5 - Math.PI / 2;
        const nx = cx + Math.cos(ang) * rad, ny = cy + Math.sin(ang) * rad;
        ctx.fillStyle = st.color;
        ctx.beginPath(); ctx.arc(nx, ny, 4.5, 0, Math.PI * 2); ctx.fill();

        ctx.font = `600 ${Math.round(minD * 0.017)}px ui-monospace, monospace`;
        ctx.fillStyle = st.color;
        ctx.textAlign = 'center';
        ctx.fillText(st.name, cx, cy - rad + 15);
      });

      // Golden self-observation feedback arcs from outer Meaning back into inner Info
      const loopAng = (lt * 0.7) % (Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -lt * 32;
      ctx.beginPath();
      ctx.arc(cx + minD * 0.19 * Math.cos(loopAng), cy + minD * 0.19 * Math.sin(loopAng), minD * 0.19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Finale title reveal in last 24%
      const finale = smoothstep(0.75, 0.92, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.76;
        ctx.fillStyle = '#03060f';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.064)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE WEAVE OF REALITY', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#cbd5f5';
        ctx.font = `400 ${Math.round(minD * 0.028)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Emergent · Interdependent · Unfinished', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Active Strata', '5 Nested Layers'],
          ['Feedback Loop', 'Meaning ⟲ Cosmos'],
          ['Determinism', 'Open-Ended'],
          ['Core Stance', 'Emergent Realism']
        ],
        logicState: { p, lt }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Interference probability waveform |ψ1 + ψ2|^2
      const midY = h * 0.68;
      ctx.strokeStyle = 'rgba(148,163,214,0.3)';
      ctx.beginPath(); ctx.moveTo(w * 0.06, midY); ctx.lineTo(w * 0.94, midY); ctx.stroke();

      ctx.strokeStyle = chapter.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const f = i / 100;
        const x = w * (0.06 + f * 0.88);
        const y = midY - Math.pow(Math.cos(f * Math.PI * 5 - lt * 1.4) + Math.cos(f * Math.PI * 3.5 + lt), 2) * h * 0.13;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#cbd5f5';
      ctx.fillText('|ψ₁ + ψ₂|² relational density', w * 0.08, h * 0.16);
    } else if (idx === 1) {
      // Entropy rising vs Complexity bell peak
      const padL = w * 0.1, padR = w * 0.08, baseY = h * 0.82, topY = h * 0.18;
      const pw = w - padL - padR, ph = baseY - topY;

      // Entropy line (rising)
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.7)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, baseY); ctx.lineTo(padL + pw, topY + 6);
      ctx.stroke();
      ctx.setLineDash([]);

      // Complexity bell curve
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const f = i / 80;
        const c = Math.sin(f * Math.PI);
        const x = padL + f * pw, y = baseY - c * ph * 0.92;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const curX = padL + (0.15 + (state.p || 0) * 0.7) * pw;
      const curY = baseY - Math.sin((0.15 + (state.p || 0) * 0.7) * Math.PI) * ph * 0.92;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(curX, curY, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fde047'; ctx.fillText('— Complexity', padL, h * 0.14);
      ctx.fillStyle = '#fb923c'; ctx.textAlign = 'right'; ctx.fillText('--- Entropy S', w - padR, h * 0.14);
    } else if (idx === 2) {
      // Phase transition sigmoid curve (Coupling -> Order Φ)
      const padL = w * 0.12, baseY = h * 0.80, topY = h * 0.18, pw = w * 0.78, ph = baseY - topY;
      ctx.strokeStyle = 'rgba(148,163,214,0.35)';
      ctx.beginPath(); ctx.moveTo(padL, topY); ctx.lineTo(padL, baseY); ctx.lineTo(padL + pw, baseY); ctx.stroke();

      ctx.strokeStyle = chapter.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const f = i / 70;
        const sig = 1 / (1 + Math.exp(-(f - 0.45) * 11));
        const x = padL + f * pw, y = baseY - sig * ph;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const pf = clamp((state.p || 0), 0.05, 0.95);
      const py = baseY - (1 / (1 + Math.exp(-(pf - 0.45) * 11))) * ph;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(padL + pf * pw, py, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5f5'; ctx.fillText('Φ Order Parameter (Phase Jump)', padL + 4, h * 0.14);
    } else if (idx === 3) {
      // Predictive processing closed loop
      const nodes = [
        [w * 0.25, h * 0.30, 'Prior'],
        [w * 0.75, h * 0.30, 'Predict ŷ'],
        [w * 0.75, h * 0.74, 'Error ε'],
        [w * 0.25, h * 0.74, 'Update']
      ];
      ctx.strokeStyle = 'rgba(192,132,252,0.55)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(w * 0.25, h * 0.30, w * 0.50, h * 0.44);

      const s = (lt * 0.65) % 4;
      const seg = Math.floor(s), frac = s - seg;
      const a = nodes[seg], b = nodes[(seg + 1) % 4];
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), 4.5, 0, Math.PI * 2); ctx.fill();

      nodes.forEach(([nx, ny, lbl]) => {
        ctx.fillStyle = '#0b1224'; ctx.strokeStyle = chapter.accent; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(nx - 34, ny - 12, 68, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, nx, ny);
      });
    } else if (idx === 4) {
      // Model Resolution vs Residual Mystery stacked gauge
      const res = 100 - (state.mysteryPct || 30);
      const bx = w * 0.1, by = h * 0.44, bw = w * 0.8, bh = h * 0.22;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.fillRect(bx, by, bw * (res / 100), bh);
      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.fillRect(bx + bw * (res / 100), by, bw * ((100 - res) / 100), bh);
      ctx.strokeStyle = '#cbd5f5'; ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, bw, bh);

      ctx.fillStyle = '#fde047'; ctx.textAlign = 'left'; ctx.fillText(`Model (${res}%)`, bx, by - 10);
      ctx.fillStyle = '#f9a8d4'; ctx.textAlign = 'right'; ctx.fillText(`Mystery (${100 - res}%)`, bx + bw, by + bh + 16);
    } else {
      // Nested emergence stack with upward/downward arrows
      const labels = ['Meaning', 'Mind', 'Life', 'Cosmos', 'Info'];
      const colors = ['#fde047', '#c084fc', '#34d399', '#fbbf24', '#38bdf8'];
      const rowH = (h * 0.78) / 5;
      labels.forEach((lbl, i) => {
        const y = h * 0.11 + i * rowH;
        ctx.fillStyle = colors[i] + '26';
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 1.2;
        ctx.fillRect(w * 0.18, y, w * 0.64, rowH - 4);
        ctx.strokeRect(w * 0.18, y, w * 0.64, rowH - 4);
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, w * 0.5, y + (rowH - 4) * 0.5);
      });
      // Upward emergence arrow left, downward constraint arrow right
      ctx.fillStyle = '#34d399'; ctx.textAlign = 'center';
      ctx.fillText('↑', w * 0.09, h * 0.50);
      ctx.fillStyle = '#fde047';
      ctx.fillText('↓', w * 0.91, h * 0.50);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-weave-of-reality-worldview.webm',
    soundProfile: { filterFreq: 2100, delayTime: 0.44, padWave: 'sine', chimeWave: 'sine', beatRate: 1.7 },
    renderScene,
    drawLogicDiagram
  });
})(window);
