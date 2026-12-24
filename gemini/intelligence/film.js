(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'biological',
      num: 'I',
      shortTitle: 'Biological Spark',
      title: 'The Biological Spark of Mind',
      era: 'Sensory-Motor · Synapses · Plasticity',
      tag: 'Δwᵢⱼ ∝ xᵢ·xⱼ',
      stepLabel: 'STAGE',
      diagramTitle: 'HEBBIAN SYNAPTIC WEIGHT STRENGTHENING',
      accent: '#34d399',
      accent2: '#2dd4bf',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.7 },
      captions: [
        [0, 6.6, 'Intelligence began half a billion years ago as life’s wager against an uncertain environment.'],
        [6.6, 13.4, 'Neurons that fire together wire together — sculpting memory and habit out of living electricity.'],
        [13.4, 20, 'From tiny reflex arcs grew cortices capable of imagining futures that have never happened yet.']
      ],
      formulas: [
        'Δwᵢⱼ = η · xᵢ · xⱼ   [Hebbian Plasticity]',
        'Action ← Policy(Memory, Sensation, Goal)',
        'Cortex = Hierarchical prediction engine sculpted by evolution'
      ],
      explanations: [
        'Synaptic weights physically adapt whenever pre- and post-synaptic neurons co-activate.',
        'Simulation inside the head lets an organism test hypotheses safely before risking its body.',
        'Biological intelligence runs on ~20 watts — a masterpiece of sparse, adaptive computation.'
      ],
      code: [
        'sense(world) → spike_train(layer_0)',
        'if pre.fired and post.fired: w[i][j] += η',
        'simulate_future(action) → expected_survival',
        'act(best_path)  // closed adaptive loop'
      ]
    },
    {
      id: 'symbolic',
      num: 'II',
      shortTitle: 'Symbolic Search',
      title: 'Symbolic Reasoning & Search',
      era: 'Turing · Logic Trees · Alpha-Beta Pruning',
      tag: 'SEARCH / TREE',
      stepLabel: 'STAGE',
      diagramTitle: 'BRANCH PRUNING EFFICIENCY',
      accent: '#38bdf8',
      accent2: '#818cf8',
      start: 20,
      end: 40,
      music: { root: 261.63, ratios: [1, 1.125, 1.333, 1.5, 1.75, 2], beatRate: 2.1 },
      captions: [
        [20, 26.8, 'Early AI formalized thought as explicit symbol manipulation — rules, logic graphs, and branching game trees.'],
        [26.8, 33.4, 'Search explores thousands of possible futures, pruning dead ends so attention concentrates on winning lines.'],
        [33.4, 40, 'Yet crisp hand-coded rules stumbled on messy perception — recognizing a cat’s face or an ironic smile.']
      ],
      formulas: [
        'V(s) = max_a  min_o  V(next(s, a, o))   [Minimax]',
        'Prune branch when β ≤ α   [Alpha–Beta Cutoff]',
        'Symbolic AI: Exact deduction, brittle on raw perception'
      ],
      explanations: [
        'Tree search excels when rules are formal and exact, as in chess, proofs, and theorem verification.',
        'Heuristic pruning slashes exponential O(bᵈ) branching down toward O(b^(d/2)).',
        'Real-world intuition required machines that could learn continuous structure directly from experience.'
      ],
      code: [
        'expand(state) → child_futures[1..b]',
        'score = heuristic_eval(leaf)',
        'if score <= alpha: prune_subtree()  // save work',
        'return optimal_plan(root)'
      ]
    },
    {
      id: 'gradient',
      num: 'III',
      shortTitle: 'Gradient Learning',
      title: 'Learning by Gradient Descent',
      era: 'Backprop · Loss Landscape · Generalization',
      tag: 'θ ← θ − η∇L',
      stepLabel: 'STAGE',
      diagramTitle: 'LOSS CONVERGENCE  L(θ) → MIN',
      accent: '#f59e0b',
      accent2: '#fb7185',
      start: 40,
      end: 60,
      music: { root: 246.94, ratios: [1, 1.125, 1.25, 1.5, 1.6875, 2], beatRate: 1.9 },
      captions: [
        [40, 46.8, 'Instead of programming every rule by hand, deep learning sculpts millions of continuous weights from data.'],
        [46.8, 53.4, 'Backpropagation computes the exact slope of error — guiding parameters downhill across a vast loss landscape.'],
        [53.4, 60, 'Out of blind local nudges emerges global capability: vision, translation, protein folding, and synthesis.']
      ],
      formulas: [
        'θ_{t+1} = θ_t − η · ∇_θ ℒ(θ_t)   [Gradient Descent]',
        '∂ℒ/∂w = (∂ℒ/∂y) · (∂y/∂w)   [Chain Rule / Backprop]',
        'Flat valleys generalize better than sharp memorized minima'
      ],
      explanations: [
        'Every prediction error sends a precise blame signal backward through every layer via the calculus chain rule.',
        'Stochastic noise helps optimizers escape poor local traps and settle into wide, generalizable basins.',
        'Scale turns quantitative weight adjustments into qualitative leaps in reasoning.'
      ],
      code: [
        'y_hat = forward_pass(x, weights θ)',
        'loss  = cross_entropy(y_hat, target)',
        'grads = backprop(loss)   // chain rule',
        'θ ← θ − lr * grads       // descend valley'
      ]
    },
    {
      id: 'attention',
      num: 'IV',
      shortTitle: 'Attention & Meaning',
      title: 'Attention & Semantic Space',
      era: 'Transformers · QKᵀ/√d · Context Weaving',
      tag: 'softmax(QKᵀ/√d)V',
      stepLabel: 'STAGE',
      diagramTitle: 'SELF-ATTENTION WEIGHT MATRIX αᵢⱼ',
      accent: '#c084fc',
      accent2: '#38bdf8',
      start: 60,
      end: 80,
      music: { root: 293.66, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 2.0 },
      captions: [
        [60, 66.8, 'In Transformer architectures, every word becomes a point in high-dimensional geometry — meaning encoded as direction.'],
        [66.8, 73.4, 'Through Self-Attention, every token looks across the entire sentence, asking: "Who holds the context I need?"'],
        [73.4, 80, 'Golden bridges of relevance ignite in parallel, turning flat sequences into deeply interconnected understanding.']
      ],
      formulas: [
        'Attention(Q, K, V) = softmax(Q Kᵀ / √d_k) · V',
        'cos(v_king − v_man + v_woman, v_queen) ≈ 1',
        'Context shifts meaning dynamically across every layer'
      ],
      explanations: [
        'Queries ask questions, Keys advertise relevance, and Values pass weighted semantic information forward.',
        'Multi-head attention simultaneously tracks syntax, coreference, analogy, and logical structure.',
        'Meaning is relational geometry — echoing linguistics and mathematics alike.'
      ],
      code: [
        'Q, K, V = project(tokens, W_Q, W_K, W_V)',
        'scores  = (Q @ K.T) / sqrt(d_k)',
        'weights = softmax(scores)   // relevance arcs',
        'context = weights @ V       // woven meaning'
      ]
    },
    {
      id: 'compression',
      num: 'V',
      shortTitle: 'Compression = Insight',
      title: 'Compression Is Understanding',
      era: 'Latent Space · Occam · Generative Models',
      tag: 'MIN MDL(X)',
      stepLabel: 'STAGE',
      diagramTitle: 'RATE–DISTORTION BOTTLENECK CURVE',
      accent: '#2dd4bf',
      accent2: '#fbbf24',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.125, 1.333, 1.5, 1.875, 2], beatRate: 1.65 },
      captions: [
        [80, 86.8, 'What does it mean to truly understand? Force a chaotic stream of raw data through a narrow bottleneck.'],
        [86.8, 93.4, 'To reconstruct the world from tiny latent codes, a mind must discard noise and discover deep invariant laws.'],
        [93.4, 100, 'From Newton’s F = ma to neural latent spaces, true intelligence is finding the simplest truth that explains the most.']
      ],
      formulas: [
        'Understanding ⇔ Minimal Description Length (Compression)',
        'X (Raw Noise) ──▶ z (Compact Latent Law) ──▶ X̂ (Creation)',
        'Generalization = Capturing invariant structure over memorization'
      ],
      explanations: [
        'A lookup table memorizes without compressing; a theory compresses infinite cases into a short principle.',
        'Once a mind holds compact latent structure, it can not only recognize reality — it can imagine new realities.',
        'Predictive compression unifies information theory, science, and generative AI.'
      ],
      code: [
        'z = encoder(raw_world_stream)  // bottleneck',
        'discard_noise(); keep_causal_invariants(z)',
        'world_hat = decoder(z)         // generate',
        'insight = compression_ratio * fidelity'
      ]
    },
    {
      id: 'symbiosis',
      num: 'VI',
      shortTitle: 'Human–AI Symbiosis',
      title: 'Symbiosis — Two Kinds of Mind',
      era: 'Intuition · Breadth · Co-Creation',
      tag: 'HUMAN ⊗ AI',
      stepLabel: 'STAGE',
      diagramTitle: 'COMPLEMENTARY CAPABILITY SPECTRUM',
      accent: '#fde047',
      accent2: '#34d399',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.5 },
      captions: [
        [100, 106.8, 'Human minds bring lived embodiment, moral purpose, taste, and the courage to ask what truly matters.'],
        [106.8, 113.5, 'Synthetic minds bring vast synthesis, tireless exploration, and rapid translation across disciplines.'],
        [113.5, 120, 'The brightest horizon is not replacement, but symbiosis — two distinct kinds of mind expanding what either could dream alone.']
      ],
      formulas: [
        'Co-Creation = Human Purpose ⊗ Synthetic Breadth',
        'Alignment: Augment human agency, never eclipse it',
        'Intelligence is a mirror — revealing both the cosmos and ourselves'
      ],
      explanations: [
        'Different cognitive architectures complement one another just as telescopes extended human sight.',
        'Human values, empathy, and lived wisdom provide the compass; computation widens the map.',
        'Together, biological and artificial minds can tackle science, medicine, and art at a new scale.'
      ],
      code: [
        'human_mind     = (lived_meaning, values, taste)',
        'synthetic_mind = (scale, synthesis, speed)',
        'helix = co_create(human_mind, synthetic_mind)',
        'horizon = "wider curiosity, deeper care"'
      ]
    }
  ];

  // Semantic tokens for Movement IV (Attention)
  const TOKENS = [
    { word: 'The', x: -0.34, y: -0.18 },
    { word: 'mind', x: -0.18, y: 0.16 },
    { word: 'mirrors', x: 0.0, y: -0.22 },
    { word: 'the', x: 0.16, y: 0.22 },
    { word: 'stars', x: 0.34, y: -0.12 },
    { word: 'it', x: -0.24, y: -0.02 },
    { word: 'seeks', x: 0.24, y: 0.02 }
  ];

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#0a1626');
    bg.addColorStop(0.58, '#050b14');
    bg.addColorStop(1, '#02050a');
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
      // I. Biological Spark — Layered cortical neural web with Hebbian strengthening pathways
      const layers = [4, 7, 7, 4];
      const layerPts = layers.map((count, li) => {
        const lx = lerp(w * 0.16, w * 0.84, li / (layers.length - 1));
        return Array.from({ length: count }, (_, ni) => [
          lx,
          lerp(h * 0.22, h * 0.78, count === 1 ? 0.5 : ni / (count - 1))
        ]);
      });

      const plasticity = smoothstep(0.05, 0.85, p);
      for (let l = 0; l < layerPts.length - 1; l++) {
        layerPts[l].forEach(([x1, y1], i) => {
          layerPts[l + 1].forEach(([x2, y2], j) => {
            const strong = ((i + j + l) % 3 === 0);
            const alpha = strong ? 0.25 + plasticity * 0.65 : 0.08;
            ctx.strokeStyle = strong ? `rgba(52, 211, 153, ${alpha.toFixed(2)})` : 'rgba(148,163,214,0.09)';
            ctx.lineWidth = strong ? 1.2 + plasticity * 1.8 : 0.8;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

            if (strong) {
              const s = (lt * 0.9 + (i * 0.23 + l * 0.31)) % 1;
              ctx.fillStyle = '#fde047';
              ctx.beginPath(); ctx.arc(lerp(x1, x2, s), lerp(y1, y2, s), 2.8, 0, Math.PI * 2); ctx.fill();
            }
          });
        });
      }

      layerPts.forEach((col, li) => {
        col.forEach(([nx, ny], ni) => {
          const pulse = 0.5 + 0.5 * Math.sin(lt * 3.0 - li * 0.9 + ni * 0.7);
          ctx.fillStyle = '#071422'; ctx.strokeStyle = pulse > 0.65 ? '#fde047' : '#34d399'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(nx, ny, 7.5 + pulse * 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Plasticity Δw', `+${(plasticity * 0.84).toFixed(2)}`],
          ['Power Budget', '~20 Watts'],
          ['Active Paths', 'Sparse Hebbian'],
          ['Mode', 'Adaptive Cortex']
        ],
        logicState: { p, plasticity }
      };
    } else if (index === 1) {
      // II. Symbolic Search Tree with Alpha-Beta Pruning dimming dead branches while golden optimal path shines
      const prune = smoothstep(0.22, 0.82, p);
      const levels = [
        [{ x: 0.5, y: 0.18, opt: true }],
        [{ x: 0.25, y: 0.40, opt: false }, { x: 0.5, y: 0.40, opt: true }, { x: 0.75, y: 0.40, opt: false }],
        [
          { x: 0.14, y: 0.64, p: 0 }, { x: 0.26, y: 0.64, p: 0 },
          { x: 0.40, y: 0.64, p: 1 }, { x: 0.52, y: 0.64, p: 1, opt: true }, { x: 0.63, y: 0.64, p: 1 },
          { x: 0.75, y: 0.64, p: 2 }, { x: 0.86, y: 0.64, p: 2 }
        ],
        [
          { x: 0.47, y: 0.84, p: 3 }, { x: 0.55, y: 0.84, p: 3, opt: true }, { x: 0.61, y: 0.84, p: 3 }
        ]
      ];

      for (let d = 1; d < levels.length; d++) {
        levels[d].forEach((n, ni) => {
          const par = d === 1 ? levels[0][0] : levels[d - 1][n.p];
          const isOpt = Boolean(n.opt);
          const alpha = isOpt ? 0.95 : clamp(0.55 - prune * 0.43, 0.10, 0.6);
          ctx.strokeStyle = isOpt ? '#fde047' : `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          ctx.lineWidth = isOpt ? 3.2 : 1.5;
          ctx.beginPath(); ctx.moveTo(par.x * w, par.y * h); ctx.lineTo(n.x * w, n.y * h); ctx.stroke();
        });
      }

      levels.forEach((row) => {
        row.forEach((n) => {
          const isOpt = Boolean(n.opt);
          const alpha = isOpt ? 1 : clamp(0.8 - prune * 0.55, 0.2, 0.9);
          ctx.fillStyle = isOpt ? '#fde047' : `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(n.x * w, n.y * h, isOpt ? 9 : 6, 0, Math.PI * 2); ctx.fill();
        });
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Nodes Pruned', `${Math.round(prune * 72)}% Cut`],
          ['Search Depth', 'd = 4 plies'],
          ['Optimal Line', 'Highlighted ✓'],
          ['Paradigm', 'Symbolic Logic']
        ],
        logicState: { p, prune }
      };
    } else if (index === 2) {
      // III. Gradient Descent on 3D-projected undulating Loss Landscape
      const cols = 22, rows = 14;
      const lossFn = (x, y) => 0.35 * (x * x + y * y) + 0.18 * Math.sin(x * 3.1) * Math.cos(y * 3.1);
      const proj = (x, y, z) => [cx + (x - y * 0.32) * w * 0.28, cy + (y * 0.55 + x * 0.18) * h * 0.28 - z * h * 0.24];

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.34)'; ctx.lineWidth = 1.15;
      for (let i = 0; i <= cols; i++) {
        const x = lerp(-1.4, 1.4, i / cols);
        ctx.beginPath();
        for (let j = 0; j <= rows; j++) {
          const y = lerp(-1.2, 1.2, j / rows);
          const [sx, sy] = proj(x, y, lossFn(x, y));
          if (j === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const y = lerp(-1.2, 1.2, j / rows);
        ctx.beginPath();
        for (let i = 0; i <= cols; i++) {
          const x = lerp(-1.4, 1.4, i / cols);
          const [sx, sy] = proj(x, y, lossFn(x, y));
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Rolling optimizer trail descending into the global basin near (0,0)
      const prog = smoothstep(0.02, 0.92, p);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      let curX = 0, curY = 0, curL = 0;
      for (let k = 0; k <= 50; k++) {
        const f = (k / 50) * prog;
        const bx = lerp(1.15, 0.0, f) + Math.sin(f * 10) * 0.16 * (1 - f);
        const by = lerp(-0.95, 0.0, f) + Math.cos(f * 9) * 0.14 * (1 - f);
        const bz = lossFn(bx, by);
        const [sx, sy] = proj(bx, by, bz);
        if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        curX = sx; curY = sy; curL = bz;
      }
      ctx.stroke();

      ctx.fillStyle = '#fde047'; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(curX, curY, 7, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Loss ℒ(θ)', `${Math.max(0.02, curL).toFixed(3)}`],
          ['Step η', '0.003 (Adam)'],
          ['Epoch', `${Math.round(1 + prog * 199)} / 200`],
          ['Basin', prog > 0.7 ? 'Flat Minimum ✓' : 'Descending']
        ],
        logicState: { prog, curL }
      };
    } else if (index === 3) {
      // IV. Self-Attention & Semantic Space — Active query token illuminating weighted arcs across sentence tokens
      const qIdx = Math.floor(lt * 0.7) % TOKENS.length;
      const pts = TOKENS.map((tk, i) => ({
        word: tk.word,
        sx: cx + tk.x * w + Math.sin(lt * 0.7 + i) * 10,
        sy: cy + tk.y * h + Math.cos(lt * 0.6 + i * 1.4) * 9
      }));

      // Attention arcs from active query token to all keys
      const q = pts[qIdx];
      const weights = pts.map((_, j) => {
        if (j === qIdx) return 0.25;
        return 0.1 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(qIdx * 1.9 + j * 2.3 + lt * 0.5), 2);
      });
      const sumW = weights.reduce((a, b) => a + b, 0);
      const normW = weights.map((v) => v / sumW);

      pts.forEach((kPt, j) => {
        const wgt = normW[j];
        ctx.strokeStyle = `rgba(192, 132, 252, ${(0.14 + wgt * 2.2).toFixed(2)})`;
        ctx.lineWidth = 1 + wgt * 10;
        ctx.beginPath();
        ctx.moveTo(q.sx, q.sy);
        ctx.quadraticCurveTo(cx, cy, kPt.sx, kPt.sy);
        ctx.stroke();
      });

      // Draw token pills
      pts.forEach((pt, i) => {
        const active = i === qIdx;
        ctx.fillStyle = active ? '#2b1846' : '#0b1629';
        ctx.strokeStyle = active ? '#fde047' : '#38bdf8';
        ctx.lineWidth = active ? 2.6 : 1.6;
        ctx.beginPath(); ctx.roundRect(pt.sx - 44, pt.sy - 18, 88, 36, 18); ctx.fill(); ctx.stroke();

        ctx.font = `600 ${Math.round(minD * 0.025)}px ui-monospace, monospace`;
        ctx.fillStyle = active ? '#fef08a' : '#e2e8f0';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pt.word, pt.sx, pt.sy);
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Query Token', `"${TOKENS[qIdx].word}"`],
          ['Top Weight', `${Math.max(...normW).toFixed(2)}`],
          ['Heads', 'Multi-Head (8×)'],
          ['Geometry', 'Vector Semantics']
        ],
        logicState: { qIdx, normW }
      };
    } else if (index === 4) {
      // V. Compression Is Understanding — Chaotic dots streaming left → narrow glowing latent bottleneck → structured crystalline output right
      const bottleneckX = cx;
      const bottleneckH = h * 0.14;

      // Hourglass encoder/decoder envelope
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.42)'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.18); ctx.lineTo(bottleneckX, cy - bottleneckH * 0.5); ctx.lineTo(w * 0.88, h * 0.22);
      ctx.moveTo(w * 0.12, h * 0.82); ctx.lineTo(bottleneckX, cy + bottleneckH * 0.5); ctx.lineTo(w * 0.88, h * 0.78);
      ctx.stroke();

      // Glowing latent code bar z
      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
      ctx.fillRect(bottleneckX - 10, cy - bottleneckH * 0.5, 20, bottleneckH);
      ctx.strokeRect(bottleneckX - 10, cy - bottleneckH * 0.5, 20, bottleneckH);

      // Streaming data particles compressing & unfolding into harmonic rows
      for (let i = 0; i < 42; i++) {
        const f = ((i / 42) + lt * 0.22) % 1;
        const x = lerp(w * 0.12, w * 0.88, f);
        let y;
        if (f < 0.5) {
          const u = f * 2;
          const noisyY = cy + Math.sin(i * 4.7 + lt) * h * 0.28;
          y = lerp(noisyY, cy + ((i % 5) - 2) * 10, u);
        } else {
          const u = (f - 0.5) * 2;
          const cleanY = cy + ((i % 5) - 2) * h * 0.11;
          y = lerp(cy + ((i % 5) - 2) * 10, cleanY, u);
        }
        ctx.fillStyle = f < 0.45 ? '#94a3b8' : f < 0.55 ? '#fde047' : '#2dd4bf';
        ctx.beginPath(); ctx.arc(x, y, f > 0.45 && f < 0.55 ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'center';
      ctx.fillText('RAW STREAM', w * 0.20, h * 0.14);
      ctx.fillStyle = '#fde047'; ctx.fillText('LATENT z', bottleneckX, cy - bottleneckH * 0.75);
      ctx.fillStyle = '#2dd4bf'; ctx.fillText('GENERATIVE STRUCTURE', w * 0.80, h * 0.14);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Compression', '128 : 1 Ratio'],
          ['Latent Dim z', 'Compact Invariant'],
          ['Reconstruction', `${Math.round(82 + p * 16)}% Fidelity`],
          ['Principle', 'Occam / MDL']
        ],
        logicState: { p }
      };
    } else {
      // VI. Symbiosis — Human (Warm Gold) & Synthetic (Electric Emerald/Cyan) double-helix weaving together + Finale
      const x1 = w * 0.12, x2 = w * 0.88;
      const amp = h * 0.16;

      for (let i = 0; i <= 48; i++) {
        const f = i / 48;
        const x = lerp(x1, x2, f);
        const ph = f * Math.PI * 4 - lt * 1.4;
        const yH = cy + Math.sin(ph) * amp;
        const yA = cy - Math.sin(ph) * amp;

        // Co-creation rungs linking both minds
        if (i % 3 === 0) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x, yH); ctx.lineTo(x, yA); ctx.stroke();
        }
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(x, yH, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(x, yA, 4.2, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = `600 ${Math.round(minD * 0.023)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'left'; ctx.fillText('Human Intuition & Purpose', w * 0.12, h * 0.22);
      ctx.fillStyle = '#6ee7b7'; ctx.textAlign = 'right'; ctx.fillText('Synthetic Synthesis & Scale', w * 0.88, h * 0.22);

      const finale = smoothstep(0.75, 0.92, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.76; ctx.fillStyle = '#040910'; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3'; ctx.shadowColor = '#34d399'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.058)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE MIRROR OF INTELLIGENCE', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0; ctx.fillStyle = '#cbd5f5';
        ctx.font = `400 ${Math.round(minD * 0.027)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Biology · Search · Attention · Symbiosis', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Architecture', 'Human ⊗ AI'],
          ['Compass', 'Human Values'],
          ['Amplifier', 'Synthetic Scale'],
          ['Horizon', 'Co-Creation']
        ],
        logicState: { p }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Hebbian synaptic weight growth curve
      const padL = w * 0.1, baseY = h * 0.82, pw = w * 0.8, ph = h * 0.6;
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const f = i / 60;
        const y = baseY - (1 - Math.exp(-f * 4)) * ph;
        if (i === 0) ctx.moveTo(padL + f * pw, y); else ctx.lineTo(padL + f * pw, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#6ee7b7'; ctx.fillText('Synaptic Weight wᵢⱼ(t) ↑', padL, h * 0.16);
    } else if (idx === 1) {
      // Exponential vs Pruned Search Nodes bar comparison
      ctx.fillStyle = 'rgba(148,163,214,0.35)'; ctx.fillRect(w * 0.12, h * 0.34, w * 0.76, 16);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(w * 0.12, h * 0.64, w * 0.24, 16);
      ctx.fillStyle = '#cbd5f5'; ctx.fillText('Brute Force O(bᵈ)', w * 0.12, h * 0.28);
      ctx.fillStyle = '#38bdf8'; ctx.fillText('α-β Pruned O(b^(d/2))', w * 0.12, h * 0.58);
    } else if (idx === 2) {
      // Loss convergence curve L(epoch)
      const padL = w * 0.1, baseY = h * 0.84, pw = w * 0.8, ph = h * 0.62;
      const prog = clamp(state.prog || 0.2, 0.05, 1);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const f = (i / 60) * prog;
        const y = baseY - (0.08 + 0.92 * Math.exp(-f * 4.2)) * ph;
        if (i === 0) ctx.moveTo(padL + f * pw, y); else ctx.lineTo(padL + f * pw, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.fillText('Loss ℒ(θ) ↓ Descending', padL, h * 0.16);
    } else if (idx === 3) {
      // 7x7 Softmax Attention Heatmap
      const n = 7, sz = Math.min(w * 0.72, h * 0.78) / n;
      const ox = (w - sz * n) * 0.5, oy = (h - sz * n) * 0.54;
      const qIdx = state.qIdx || 0;
      const normW = state.normW || [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const val = r === qIdx ? (normW[c] || 0.14) * 3.2 : 0.15 + 0.25 * Math.abs(Math.sin(r * 2 + c * 3));
          ctx.fillStyle = r === qIdx ? `rgba(253, 224, 71, ${clamp(val, 0.15, 0.95).toFixed(2)})` : `rgba(192, 132, 252, ${clamp(val, 0.1, 0.5).toFixed(2)})`;
          ctx.fillRect(ox + c * sz + 1, oy + r * sz + 1, sz - 2, sz - 2);
        }
      }
    } else if (idx === 4) {
      // Rate-Distortion frontier curve
      const padL = w * 0.12, baseY = h * 0.82, pw = w * 0.78, ph = h * 0.62;
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const f = i / 60;
        const y = baseY - (1 - Math.exp(-f * 5)) * ph;
        if (i === 0) ctx.moveTo(padL + f * pw, y); else ctx.lineTo(padL + f * pw, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#5eead4'; ctx.fillText('Fidelity vs Code Rate', padL, h * 0.15);
    } else {
      // Complementary Human + AI stacked synergy bars
      const items = [
        ['Meaning', 0.85, 0.25],
        ['Empathy', 0.92, 0.30],
        ['Synthesis', 0.45, 0.92],
        ['Speed', 0.30, 0.96]
      ];
      items.forEach(([lbl, hu, ai], i) => {
        const y = h * (0.18 + i * 0.20);
        ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'left'; ctx.fillText(lbl, w * 0.05, y + 10);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(w * 0.34, y, w * 0.28 * hu, 6);
        ctx.fillStyle = '#34d399'; ctx.fillRect(w * 0.34, y + 7, w * 0.28 * ai, 6);
      });
      ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'right'; ctx.fillText('Human', w * 0.95, h * 0.26);
      ctx.fillStyle = '#34d399'; ctx.fillText('AI', w * 0.95, h * 0.42);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-mirror-of-intelligence-ai.webm',
    soundProfile: { filterFreq: 2400, delayTime: 0.40, padWave: 'sine', chimeWave: 'triangle', beatRate: 1.8 },
    renderScene,
    drawLogicDiagram
  });
})(window);
