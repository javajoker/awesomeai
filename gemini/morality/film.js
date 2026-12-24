(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'sentience',
      num: 'I',
      shortTitle: 'Weight of Sentience',
      title: 'The Weight of Sentience',
      era: 'Other Minds · Empathy · Moral Ground',
      tag: 'FOUNDATION',
      stepLabel: 'NORM',
      diagramTitle: 'PERSPECTIVE SYMMETRY (SELF ⇄ OTHER)',
      accent: '#fb7185',
      accent2: '#f59e0b',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.4 },
      captions: [
        [0, 6.6, 'Morality does not begin with commandments etched in stone — it begins when two conscious beings meet.'],
        [6.6, 13.4, 'In the space between us lies mutual vulnerability: the capacity to suffer, to hope, and to flourish.'],
        [13.4, 20, 'The first moral truth is symmetry: your experience matters no less simply because it is not mine.']
      ],
      formulas: [
        'Moral Weight(A) = Moral Weight(B)   [Impartial Symmetry]',
        'Sentience ⇒ Capacity for suffering & flourishing',
        'Treat every conscious being as an end, never merely a tool'
      ],
      explanations: [
        'Moral concern is anchored in lived experience — suffering is real regardless of whose nervous system feels it.',
        'Recognizing another person’s interiority breaks the illusion of moral egoism.',
        'Dignity establishes a floor no convenience or efficiency may cross.'
      ],
      code: [
        'if sentient(other): assign_intrinsic_worth(other)',
        'empathy = project_perspective(self ──▶ other)',
        'assert(worth(self) == worth(other))  // symmetry',
        'constraint: never_reduce_person_to_instrument()'
      ]
    },
    {
      id: 'veil',
      num: 'II',
      shortTitle: 'Veil of Ignorance',
      title: 'Fairness Behind the Veil',
      era: 'Rawls · Impartiality · Floor Welfare',
      tag: 'JUSTICE',
      stepLabel: 'NORM',
      diagramTitle: 'RAWLSIAN MAXIMIN FLOOR OPTIMIZER',
      accent: '#f59e0b',
      accent2: '#fde047',
      start: 20,
      end: 40,
      music: { root: 246.94, ratios: [1, 1.125, 1.333, 1.5, 1.6875, 2], beatRate: 1.6 },
      captions: [
        [20, 26.8, 'Imagine designing the rules of a society before knowing which seat you will be born into.'],
        [26.8, 33.4, 'Behind Rawls’s Veil of Ignorance, self-interest transforms into fairness: you protect the most vulnerable seat.'],
        [33.4, 40, 'True justice is measured not by the height of its tallest spire, but by the dignity of its lowest floor.']
      ],
      formulas: [
        'Fair Rule = argmax_R  min_i Utility(person_i | R)',
        'Inequality is justified only if it lifts the least advantaged',
        'Impartiality = Designing rules before knowing your role'
      ],
      explanations: [
        'Not knowing whether you will be strong or vulnerable compels rules that safeguard basic rights for all.',
        'The Difference Principle aligns collective prosperity with lifting the societal floor.',
        'Reversibility tests every moral rule: would I accept this if our positions swapped?'
      ],
      code: [
        'veil_of_ignorance: hide(wealth, status, luck)',
        'evaluate_rule(R) → floor = min(wellbeing[i])',
        'prefer(R) that maximizes floor & equal_liberty',
        'swap_test(actor, recipient) == acceptable ✓'
      ]
    },
    {
      id: 'triad',
      num: 'III',
      shortTitle: 'The Moral Triad',
      title: 'Duty, Consequence & Virtue',
      era: 'Pluralism · Tension · Moral Judgment',
      tag: 'PLURALISM',
      stepLabel: 'NORM',
      diagramTitle: 'BARYCENTRIC MORAL COMPASS',
      accent: '#a78bfa',
      accent2: '#fb7185',
      start: 40,
      end: 60,
      music: { root: 261.63, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.75 },
      captions: [
        [40, 46.8, 'No single ethical formula solves every dilemma — fanaticism happens when one good crushes all others.'],
        [46.8, 53.4, 'Duty guards rights and dignity; Consequence weighs real-world harm; Virtue shapes who we become.'],
        [53.4, 60, 'Moral wisdom lives in the luminous tension among all three — balancing principle, outcome, and character.']
      ],
      formulas: [
        'Wisdom = Equilibrium(Dignity, Well-Being, Character)',
        'w_duty + w_outcome + w_virtue = 1   [Ethical Pluralism]',
        'Outcomes without rights become tyranny; rules without care turn cold'
      ],
      explanations: [
        'Deontology protects inviolable boundaries; Consequentialism demands we attend to real suffering.',
        'Virtue ethics reminds us that repeated choices sculpt our moral habits and integrity.',
        'Mature ethics holds multiple irreducible values in dialogue rather than flattening them to one metric.'
      ],
      code: [
        'dignity   = check_rights_and_consent(action)',
        'welfare   = estimate_suffering_vs_flourishing()',
        'character = does_this_cultivate_courage_kindness()',
        'judge(action) = synthesize(dignity, welfare, character)'
      ]
    },
    {
      id: 'cooperation',
      num: 'IV',
      shortTitle: 'Trust & Reciprocity',
      title: 'Cooperation & Forgiveness',
      era: 'Game Theory · Trust · Generous Reciprocity',
      tag: 'RECIPROCITY',
      stepLabel: 'NORM',
      diagramTitle: 'ITERATED COOPERATION vs DEFECTION',
      accent: '#2dd4bf',
      accent2: '#38bdf8',
      start: 60,
      end: 80,
      music: { root: 293.66, ratios: [1, 1.125, 1.25, 1.5, 1.75, 2], beatRate: 1.9 },
      captions: [
        [60, 66.8, 'In a single encounter, selfishness can steal a quick prize — yet life is an iterated game we play together.'],
        [66.8, 73.4, 'Defectors flare brightly and soon find themselves isolated, while cooperators weave resilient webs of trust.'],
        [73.4, 80, 'The strongest strategy is both clear-eyed and kind: start with trust, hold boundaries, and leave room to forgive.']
      ],
      formulas: [
        'T > R > P > S  (5 > 3 > 1 > 0)   [Iterated Dilemma]',
        'Generous Tit-for-Tat: Nice · Firm · Forgiving · Clear',
        'Cooperation turns zero-sum scarcity into positive-sum flourishing'
      ],
      explanations: [
        'Axelrod’s tournaments showed that exploitative strategies self-destruct over repeated interactions.',
        'Occasional forgiveness breaks endless cycles of mutual retaliation born from misunderstanding.',
        'Accountability and grace together sustain thriving communities.'
      ],
      code: [
        'strategy = GenerousTitForTat(forgive_prob=0.12)',
        'round 1: always_cooperate()   // offer trust first',
        'if partner_defected: hold_boundary() or forgive()',
        'sum_flourishing(cooperators) >> sum(defectors)'
      ]
    },
    {
      id: 'truth-agency',
      num: 'V',
      shortTitle: 'Truth & Agency',
      title: 'Truthfulness, Agency & Humility',
      era: 'Honesty · Consent · Non-Manipulation',
      tag: 'INTEGRITY',
      stepLabel: 'NORM',
      diagramTitle: 'ASYMMETRIC TRUST & SIGNAL FIDELITY',
      accent: '#38bdf8',
      accent2: '#a78bfa',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.25, 1.333, 1.5, 1.875, 2], beatRate: 1.5 },
      captions: [
        [80, 86.8, 'To deceive or manipulate another mind is to quietly steal the steering wheel of their own life.'],
        [86.8, 93.4, 'Honesty is a clear prism: it lets others see reality clearly enough to make their own free choices.'],
        [93.4, 100, 'And because we are fallible, moral courage also means admitting error swiftly and repairing harm.']
      ],
      formulas: [
        'Respect for Agency = Honesty + Informed Consent',
        'Trust builds linearly, shatters exponentially on deceit',
        'Integrity = Alignment of private intent and public truth'
      ],
      explanations: [
        'Even well-meaning manipulation undermines the dignity of autonomous choice.',
        'Clear communication preserves shared reality so communities can solve problems together.',
        'Moral humility turns mistakes into opportunities for accountability rather than defensiveness.'
      ],
      code: [
        'signal_out = clarify(truth, uncertainty_bounds)',
        'reject(coercion, dark_patterns, hidden_agenda)',
        'if harm_caused(): acknowledge() → repair()',
        'trust_index = maintain_fidelity(long_horizon)'
      ]
    },
    {
      id: 'moral-circle',
      num: 'VI',
      shortTitle: 'Expanding Circle',
      title: 'The Expanding Moral Circle',
      era: 'All Humanity · Sentient Life · Future',
      tag: 'HORIZON',
      stepLabel: 'NORM',
      diagramTitle: 'MORAL CIRCLE EXPANSION OVER TIME',
      accent: '#fde047',
      accent2: '#fb7185',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.55 },
      captions: [
        [100, 106.8, 'Across history, moral progress has had one unmistakable shape: an expanding circle of who counts.'],
        [106.8, 113.5, 'From self to kin, to strangers across every border, to all sentient creatures, and to those not yet born.'],
        [113.5, 120, 'To live ethically is to widen that circle — leaving a freer, kinder, and more dignified world ahead.']
      ],
      formulas: [
        'Self ⊂ Kin ⊂ Humanity ⊂ Sentient Life ⊂ Future Minds',
        'Moral Progress = Removing arbitrary boundaries on empathy',
        'Care across distance & time: stewardship of the shared future'
      ],
      explanations: [
        'Geography, tribe, species, and birth century are morally arbitrary filters on whether suffering matters.',
        'Future generations cannot vote today, so stewardship requires speaking for those not yet in the room.',
        'Compassion paired with reason is humanity’s highest moral compass.'
      ],
      code: [
        'circle = [Self, Family, Community, Humanity]',
        'circle.expand(AllSentientLife, FutureGenerations)',
        'filter_out(tribal_bias, short_termism)',
        'mission = reduce_suffering() + widen_dignity()'
      ]
    }
  ];

  // Deterministic cooperative network nodes for Movement IV
  const NET_NODES = Array.from({ length: 24 }, (_, i) => {
    const ring = i < 8 ? 0.16 : 0.34;
    const idx = i < 8 ? i : i - 8;
    const count = i < 8 ? 8 : 16;
    const ang = (idx / count) * Math.PI * 2 + (i < 8 ? 0.2 : 0);
    return { x: Math.cos(ang) * ring, y: Math.sin(ang) * ring * 0.76, defector: i % 6 === 2 };
  });

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, '#17111e');
    bg.addColorStop(0.6, '#0d0912');
    bg.addColorStop(1, '#060409');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.26, h * 0.35, 0, w * 0.26, h * 0.35, w * 0.46);
    g1.addColorStop(0, accent + '1c');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.74, h * 0.65, 0, w * 0.74, h * 0.65, w * 0.46);
    g2.addColorStop(0, accent2 + '16');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Subtle sacred-geometry background grid lines
    ctx.strokeStyle = 'rgba(255, 240, 220, 0.035)';
    ctx.lineWidth = 1;
    const step = Math.round(Math.min(w, h) * 0.12);
    for (let x = (w % step) / 2; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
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
      // I. Weight of Sentience — Two conscious orbs approaching, generating a glowing vesica-piscis field of mutual recognition
      const approach = smoothstep(0.05, 0.65, p);
      const sep = lerp(w * 0.28, w * 0.13, approach);
      const a = [cx - sep, cy], b = [cx + sep, cy];
      const fieldR = minD * (0.20 + approach * 0.11);

      // Mutual awareness aura ripples
      for (let k = 1; k <= 4; k++) {
        const r = fieldR * (0.45 + k * 0.22) + Math.sin(lt * 1.8 - k) * 5;
        ctx.strokeStyle = `rgba(251, 113, 133, ${(0.36 - k * 0.06).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(a[0], a[1], r, 0, Math.PI * 2); ctx.stroke();

        ctx.strokeStyle = `rgba(245, 158, 11, ${(0.36 - k * 0.06).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(b[0], b[1], r, 0, Math.PI * 2); ctx.stroke();
      }

      // Luminous empathy bridge arcs between Self & Other
      for (let m = -3; m <= 3; m++) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.18 + approach * 0.36).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.quadraticCurveTo(cx, cy + m * 24 * Math.sin(lt * 0.9 + m * 0.4), b[0], b[1]);
        ctx.stroke();
      }

      // The two conscious beings
      const drawBeing = (pt, col, lbl) => {
        const gr = ctx.createRadialGradient(pt[0], pt[1], 4, pt[0], pt[1], 44);
        gr.addColorStop(0, '#fff7ed');
        gr.addColorStop(0.35, col);
        gr.addColorStop(1, 'transparent');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 44, 0, Math.PI * 2); ctx.fill();
        ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillStyle = '#fef2f2';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, pt[0], pt[1] + 58);
      };
      drawBeing(a, '#fb7185', 'Self (Perspective I)');
      drawBeing(b, '#f59e0b', 'Other (Perspective II)');

      ctx.font = `italic 600 ${Math.round(minD * 0.024)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText('Shared Field of Vulnerability & Dignity', cx, h * 0.16);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Symmetry Ratio', '1.00 : 1.00'],
          ['Empathy Coupling', `${Math.round(25 + approach * 75)}%`],
          ['Moral Ground', 'Sentience'],
          ['Dignity Floor', 'Inviolable']
        ],
        logicState: { p, approach, lt }
      };
    } else if (index === 1) {
      // II. Veil of Ignorance — 7 societal seats shifting from steep inequality to fair lifted floor under shimmering veil
      const fairness = smoothstep(0.18, 0.84, p);
      const rawHeights = [0.10, 0.16, 0.24, 0.38, 0.56, 0.78, 0.96];
      const fairHeights = [0.46, 0.50, 0.54, 0.58, 0.63, 0.69, 0.76];
      const seats = rawHeights.map((rh, i) => lerp(rh, fairHeights[i], fairness));

      const baseY = h * 0.80, maxH = h * 0.48;
      const barSpan = w * 0.66, startX = cx - barSpan * 0.5;
      const barW = (barSpan / seats.length) * 0.72;
      const stepX = barSpan / seats.length;

      // Shimmering Veil curtain across upper half
      const veilY = h * 0.27;
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(w * 0.12, veilY); ctx.lineTo(w * 0.88, veilY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText('VEIL OF IGNORANCE — Your Assigned Seat Is Hidden', cx, veilY - 14);
      ctx.restore();

      // Seat bars
      const lotteryIdx = Math.floor(lt * 2.2) % seats.length;
      seats.forEach((val, i) => {
        const bx = startX + i * stepX + (stepX - barW) * 0.5;
        const bh = val * maxH;
        const isFloor = i === 0;
        const isLottery = i === lotteryIdx;
        ctx.fillStyle = isFloor ? 'rgba(45, 212, 191, 0.38)' : isLottery ? 'rgba(253, 224, 71, 0.36)' : 'rgba(245, 158, 11, 0.22)';
        ctx.strokeStyle = isFloor ? '#2dd4bf' : isLottery ? '#fde047' : '#f59e0b';
        ctx.lineWidth = (isFloor || isLottery) ? 2.4 : 1.3;
        ctx.fillRect(bx, baseY - bh, barW, bh);
        ctx.strokeRect(bx, baseY - bh, barW, bh);

        // Mystery orb hovering over randomized seat
        if (isLottery) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(bx + barW * 0.5, veilY - 34, 8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
          ctx.beginPath(); ctx.moveTo(bx + barW * 0.5, veilY - 26); ctx.lineTo(bx + barW * 0.5, baseY - bh - 6); ctx.stroke();
        }
      });

      // Floor reference line
      const floorY = baseY - seats[0] * maxH;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(startX - 18, floorY); ctx.lineTo(startX + barSpan + 18, floorY); ctx.stroke();
      ctx.font = `600 ${Math.round(minD * 0.021)}px ui-monospace, monospace`;
      ctx.fillStyle = '#5eead4';
      ctx.textAlign = 'left';
      ctx.fillText(`Floor Welfare = ${Math.round(seats[0] * 100)}`, startX - 12, floorY - 8);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Lowest Floor', `${Math.round(seats[0] * 100)} / 100`],
          ['Top-Bottom Gap', `${(seats[6] / seats[0]).toFixed(1)}×`],
          ['Lottery Seat', `#${lotteryIdx + 1} (Unknown)`],
          ['Rule Criterion', 'Maximin Justice']
        ],
        logicState: { p, fairness, floor: seats[0], top: seats[6] }
      };
    } else if (index === 2) {
      // III. The Moral Triad — Duty / Consequence / Virtue equilibrium triangle
      const r = minD * 0.32;
      const verts = [
        { x: cx, y: cy - r * 0.92, name: 'DIGNITY & DUTY', sub: 'Rights · Consent', color: '#a78bfa' },
        { x: cx - r * 0.96, y: cy + r * 0.66, name: 'CONSEQUENCE', sub: 'Reduce Suffering', color: '#fb7185' },
        { x: cx + r * 0.96, y: cy + r * 0.66, name: 'VIRTUE', sub: 'Courage · Honesty', color: '#2dd4bf' }
      ];

      // Draw luminous triangle
      ctx.fillStyle = 'rgba(167, 139, 250, 0.08)';
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(verts[0].x, verts[0].y);
      ctx.lineTo(verts[1].x, verts[1].y);
      ctx.lineTo(verts[2].x, verts[2].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dynamic moral judgment orb oscillating through tensions and settling toward balanced synthesis
      const settle = smoothstep(0.65, 0.95, p);
      const amp = lerp(0.28, 0.05, settle);
      let w0 = 0.333 + amp * Math.sin(lt * 1.15);
      let w1 = 0.333 + amp * Math.sin(lt * 1.15 + (Math.PI * 2) / 3);
      let w2 = 1 - w0 - w1;
      const ox = w0 * verts[0].x + w1 * verts[1].x + w2 * verts[2].x;
      const oy = w0 * verts[0].y + w1 * verts[1].y + w2 * verts[2].y;

      // Tension tethers from each pillar to judgment orb
      verts.forEach((v, i) => {
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 1.5 + [w0, w1, w2][i] * 3.5;
        ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(ox, oy); ctx.stroke();

        ctx.fillStyle = '#120d1a';
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(v.x, v.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.font = `700 ${Math.round(minD * 0.022)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillStyle = v.color;
        ctx.textAlign = 'center';
        const ly = i === 0 ? v.y - 32 : v.y + 36;
        ctx.fillText(v.name, v.x, ly);
        ctx.font = `400 ${Math.round(minD * 0.017)}px ui-monospace, monospace`;
        ctx.fillStyle = '#cbd5f5';
        ctx.fillText(v.sub, v.x, ly + 18);
      });

      // Glowing judgment orb
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#fde047'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(ox, oy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Duty Weight', `${Math.round(w0 * 100)}%`],
          ['Welfare Weight', `${Math.round(w1 * 100)}%`],
          ['Virtue Weight', `${Math.round(w2 * 100)}%`],
          ['Balance State', settle > 0.5 ? 'Synthesized' : 'Weighing Tension']
        ],
        logicState: { w0, w1, w2, p }
      };
    } else if (index === 3) {
      // IV. Cooperation & Forgiveness — Spatial network where cooperators connect & flourish while defectors isolate
      const rounds = Math.round(1 + p * 49);
      const scale = minD * 0.92;
      const pts = NET_NODES.map((n, i) => ({
        ...n,
        sx: cx + n.x * scale + Math.sin(lt * 0.8 + i) * 5,
        sy: cy + n.y * scale + Math.cos(lt * 0.7 + i) * 5
      }));

      // Trust edges between cooperators strengthen with rounds; defector links sever
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].sx - pts[j].sx, pts[i].sy - pts[j].sy);
          if (d < minD * 0.25) {
            const anyDefect = pts[i].defector || pts[j].defector;
            if (anyDefect && p > 0.35) continue; // isolated over time
            ctx.strokeStyle = anyDefect
              ? `rgba(251, 113, 133, ${(0.55 * (1 - p)).toFixed(2)})`
              : `rgba(45, 212, 191, ${(0.18 + p * 0.55).toFixed(2)})`;
            ctx.lineWidth = anyDefect ? 1.2 : 1.4 + p * 1.4;
            ctx.beginPath(); ctx.moveTo(pts[i].sx, pts[i].sy); ctx.lineTo(pts[j].sx, pts[j].sy); ctx.stroke();
          }
        }
      }

      // Draw agents sized by accumulated flourishing
      pts.forEach((n) => {
        const r = n.defector ? lerp(8, 3.8, p) : lerp(5, 9.5, p);
        ctx.fillStyle = n.defector ? '#fb7185' : '#2dd4bf';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = n.defector ? 4 : 14;
        ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;

      ctx.font = `600 ${Math.round(minD * 0.022)}px ui-monospace, monospace`;
      ctx.fillStyle = '#5eead4';
      ctx.textAlign = 'center';
      ctx.fillText(`Iterated Round ${rounds}/50 · Generous Cooperators Flourish`, cx, h * 0.14);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Iteration', `Round ${rounds} / 50`],
          ['Coop Score', `${Math.round(rounds * 2.92)} pts`],
          ['Defector Score', `${Math.round(8 + rounds * 1.05)} pts`],
          ['Forgiveness', 'p = 0.12 (Grace)']
        ],
        logicState: { p, rounds }
      };
    } else if (index === 4) {
      // V. Truthfulness, Agency & Humility — Clear crystalline prism vs warped distorting lens
      const clarity = smoothstep(0.15, 0.78, p);
      const px = cx, py = cy, pr = minD * 0.16;

      // Incoming white truth beam from left
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(w * 0.08, py); ctx.lineTo(px - pr * 0.7, py); ctx.stroke();
      ctx.shadowBlur = 0;

      // Prism triangle in center
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, py - pr);
      ctx.lineTo(px + pr * 0.92, py + pr * 0.78);
      ctx.lineTo(px - pr * 0.92, py + pr * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Refracted honest rays fanning cleanly to right (stabilizing from noisy warp to crisp clarity)
      const colors = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa'];
      const labels = ['Evidence', 'Context', 'Uncertainty', 'Options', 'Consent'];
      colors.forEach((col, i) => {
        const spread = (i - 2) * (h * 0.105);
        const warp = (1 - clarity) * Math.sin(lt * 3.4 + i * 1.7) * 34;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(px + pr * 0.35, py);
        ctx.quadraticCurveTo(cx + w * 0.16, py + spread * 0.5 + warp, w * 0.86, py + spread);
        ctx.stroke();

        ctx.font = `600 ${Math.round(minD * 0.020)}px ui-monospace, monospace`;
        ctx.fillStyle = col;
        ctx.textAlign = 'left';
        ctx.fillText(labels[i], w * 0.87, py + spread + 4);
      });

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Signal Clarity', `${Math.round(32 + clarity * 68)}%`],
          ['Coercion', '0.00 (Free Agency)'],
          ['Trust Curve', 'Slow Build / Fast Loss'],
          ['Error Policy', 'Admit & Repair']
        ],
        logicState: { p, clarity }
      };
    } else {
      // VI. The Expanding Moral Circle — 6 luminous concentric rings expanding outward + Finale Title
      const rings = [
        { name: 'Self', color: '#fb7185' },
        { name: 'Kin & Friends', color: '#fb923c' },
        { name: 'Community', color: '#fbbf24' },
        { name: 'All Humanity', color: '#34d399' },
        { name: 'All Sentient Life', color: '#38bdf8' },
        { name: 'Future Generations', color: '#fde047' }
      ];
      const maxExpand = smoothstep(0, 0.72, p);
      const activeRings = Math.min(rings.length, Math.max(1, Math.ceil(maxExpand * rings.length)));

      for (let i = activeRings - 1; i >= 0; i--) {
        const frac = (i + 1) / rings.length;
        const rad = frac * minD * 0.42 * smoothstep(i * 0.1, i * 0.1 + 0.25, p);
        ctx.strokeStyle = rings[i].color;
        ctx.fillStyle = rings[i].color + '12';
        ctx.lineWidth = i === activeRings - 1 ? 2.6 : 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (rad > 22) {
          ctx.font = `600 ${Math.round(minD * 0.017)}px ui-sans-serif, system-ui, sans-serif`;
          ctx.fillStyle = rings[i].color;
          ctx.textAlign = 'center';
          ctx.fillText(rings[i].name, cx, cy - rad + 16);
        }
      }

      const finale = smoothstep(0.75, 0.92, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.78;
        ctx.fillStyle = '#09070b';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3';
        ctx.shadowColor = '#fb7185'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.064)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE GEOMETRY OF CARE', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#e2d9f3';
        ctx.font = `400 ${Math.round(minD * 0.028)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Dignity · Fairness · Compassion · Expanding Horizon', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Circle Depth', `${activeRings} / ${rings.length} Rings`],
          ['Outer Horizon', rings[activeRings - 1].name],
          ['Time Scope', activeRings === 6 ? 'Intergenerational' : 'Present'],
          ['Ethos', 'Widening Care']
        ],
        logicState: { p, activeRings }
      };
    }

    ctx.restore();
    return out;
  }

  function drawLogicDiagram(idx, ctx, w, h, chapter, state, lt) {
    const fs = Math.max(9, Math.round(h * 0.082));
    ctx.font = `600 ${fs}px ui-monospace, monospace`;

    if (idx === 0) {
      // Perspective Symmetry Balance Beam
      const cy = h * 0.56;
      const tilt = Math.sin(lt * 1.4) * (1 - (state.approach || 0)) * 0.25;
      ctx.save();
      ctx.translate(w * 0.5, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-w * 0.34, 0); ctx.lineTo(w * 0.34, 0); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-w * 0.34, -10, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(w * 0.34, -10, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'center';
      ctx.fillText('Worth(Self)  =  Worth(Other)', w * 0.5, h * 0.20);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('▲ Fulcrum of Impartiality', w * 0.5, h * 0.86);
    } else if (idx === 1) {
      // Maximin Floor vs Inequality curve
      const padL = w * 0.10, baseY = h * 0.80, topY = h * 0.20, pw = w * 0.80, ph = baseY - topY;
      ctx.strokeStyle = 'rgba(148,163,214,0.35)';
      ctx.beginPath(); ctx.moveTo(padL, topY); ctx.lineTo(padL, baseY); ctx.lineTo(padL + pw, baseY); ctx.stroke();
      // Rising floor bar vs descending inequality ceiling
      const f = state.fairness || 0;
      const fx = padL + f * pw;
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(padL, baseY - ph * 0.12); ctx.lineTo(fx, baseY - ph * (0.12 + f * 0.52)); ctx.stroke();
      ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(padL, baseY - ph * 0.94); ctx.lineTo(fx, baseY - ph * (0.94 - f * 0.20)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#2dd4bf'; ctx.textAlign = 'left'; ctx.fillText('Floor ↑', padL + 4, h * 0.15);
      ctx.fillStyle = '#f59e0b'; ctx.textAlign = 'right'; ctx.fillText('Peak ---', w * 0.92, h * 0.15);
    } else if (idx === 2) {
      // Mini Barycentric Compass
      const v0 = [w * 0.5, h * 0.18], v1 = [w * 0.20, h * 0.82], v2 = [w * 0.80, h * 0.82];
      ctx.strokeStyle = 'rgba(226,232,240,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(v1[0], v1[1]); ctx.lineTo(v2[0], v2[1]); ctx.closePath(); ctx.stroke();
      const ox = (state.w0 || 0.33) * v0[0] + (state.w1 || 0.33) * v1[0] + (state.w2 || 0.34) * v2[0];
      const oy = (state.w0 || 0.33) * v0[1] + (state.w1 || 0.33) * v1[1] + (state.w2 || 0.34) * v2[1];
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a78bfa'; ctx.textAlign = 'center'; ctx.fillText('Duty', v0[0], v0[1] - 6);
      ctx.fillStyle = '#fb7185'; ctx.fillText('Outcome', v1[0], h * 0.95);
      ctx.fillStyle = '#2dd4bf'; ctx.fillText('Virtue', v2[0], h * 0.95);
    } else if (idx === 3) {
      // Cooperate vs Defect cumulative flourishing curve
      const padL = w * 0.10, baseY = h * 0.82, topY = h * 0.18, pw = w * 0.80, ph = baseY - topY;
      const frac = clamp(state.p || 0.1, 0.05, 1);
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(padL + pw * frac, baseY - ph * 0.9 * frac); ctx.stroke();
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(padL, baseY);
      ctx.quadraticCurveTo(padL + pw * 0.3 * frac, baseY - ph * 0.45 * frac, padL + pw * frac, baseY - ph * 0.25 * frac);
      ctx.stroke();
      ctx.fillStyle = '#2dd4bf'; ctx.textAlign = 'left'; ctx.fillText('Cooperators ↑', padL, h * 0.14);
      ctx.fillStyle = '#fb7185'; ctx.textAlign = 'right'; ctx.fillText('Defectors ↓', w * 0.92, h * 0.14);
    } else if (idx === 4) {
      // Asymmetric Trust Curve (slow linear climb, sudden drop on deceit, slow rebuild)
      const padL = w * 0.08, baseY = h * 0.82, topY = h * 0.20, pw = w * 0.84, ph = baseY - topY;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(padL, baseY - ph * 0.2);
      ctx.lineTo(padL + pw * 0.42, baseY - ph * 0.88);
      ctx.lineTo(padL + pw * 0.46, baseY - ph * 0.15); // sharp deceit drop
      ctx.lineTo(padL + pw, baseY - ph * 0.68); // patient repair
      ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.textAlign = 'center'; ctx.fillText('Deceit Drop', padL + pw * 0.46, h * 0.95);
      ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'left'; ctx.fillText('Trust Asymmetry', padL, h * 0.14);
    } else {
      // Moral Circle Horizon Steps
      const n = state.activeRings || 1;
      const colors = ['#fb7185', '#fb923c', '#fbbf24', '#34d399', '#38bdf8', '#fde047'];
      const bw = (w * 0.82) / 6;
      for (let i = 0; i < 6; i++) {
        const bh = ((i + 1) / 6) * h * 0.62;
        const x = w * 0.09 + i * bw;
        ctx.fillStyle = i < n ? colors[i] : 'rgba(148,163,214,0.14)';
        ctx.fillRect(x + 3, h * 0.84 - bh, bw - 6, bh);
      }
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'left';
      ctx.fillText('Moral Inclusion Horizon →', w * 0.09, h * 0.15);
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-geometry-of-care-morality.webm',
    soundProfile: { filterFreq: 1850, delayTime: 0.48, padWave: 'triangle', chimeWave: 'sine', beatRate: 1.55 },
    renderScene,
    drawLogicDiagram
  });
})(window);
