(function (global) {
  'use strict';

  const { clamp, lerp, smoothstep } = global.FilmCore;

  const CHAPTERS = [
    {
      id: 'presence',
      num: 'I',
      shortTitle: 'The Luminous Now',
      title: 'Presence — The Luminous Now',
      era: 'Attention · Stillness · Direct Experience',
      tag: 'PRESENCE',
      stepLabel: 'PRACTICE',
      diagramTitle: 'ATTENTION BANDWIDTH ALLOCATION',
      accent: '#fb923c',
      accent2: '#fbbf24',
      start: 0,
      end: 20,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], beatRate: 1.3 },
      captions: [
        [0, 6.6, 'We spend half our days replaying yesterday’s echoes or rehearsing tomorrow’s storms.'],
        [6.6, 13.4, 'Yet the only place where warmth, laughter, breath, and wonder actually happen is right here.'],
        [13.4, 20, 'Attention is our most precious currency: whatever you truly attend to becomes your life.']
      ],
      formulas: [
        'Lived Life = ∫ Attention(t) · Presence(t) dt',
        'Past = Memory to learn from; Future = Horizon to steer toward',
        'Presence = Returning gently to what is directly alive now'
      ],
      explanations: [
        'Time rushes past unnoticed when attention fragments; deep presence slows and enriches ordinary hours.',
        'Planning is wise, rumination is costly — knowing the difference frees our energy.',
        'Ordinary moments — tea steam, sunlight, a quiet conversation — hold extraordinary depth.'
      ],
      code: [
        'notice(drift_to_regret || drift_to_worry)',
        'breath.anchor(here_and_now)',
        'present_clarity ← release_noise(past, future)',
        'savor(ordinary_moment)  // richness unlocked'
      ]
    },
    {
      id: 'impermanence',
      num: 'II',
      shortTitle: 'Gift of Finitude',
      title: 'Impermanence & The Gift of Finitude',
      era: 'Seasons · Mono no Aware · Gratitude',
      tag: 'FINITUDE',
      stepLabel: 'PRACTICE',
      diagramTitle: 'SEASONAL CYCLE & GRATITUDE DENSITY',
      accent: '#4ade80',
      accent2: '#fb923c',
      start: 20,
      end: 40,
      music: { root: 246.94, ratios: [1, 1.125, 1.25, 1.5, 1.6875, 2], beatRate: 1.45 },
      captions: [
        [20, 26.8, 'Nothing stays forever — spring blossoms give way to summer shade, autumn gold, and winter quiet.'],
        [26.8, 33.4, 'At first, finitude feels like loss; look closer, and it is what makes every bloom unbearably precious.'],
        [33.4, 40, 'If a song never ended, no note would carry ache or urgency. We love deeply because time is brief.']
      ],
      formulas: [
        'Preciousness ∝ 1 / Permanence   [Mono no Aware]',
        'Seasons cycle: Bloom → Fruit → Release → Rest',
        'Gratitude = Loving what is here without clinging forever'
      ],
      explanations: [
        'Accepting change turns fear of loss into fierce tenderness for what is currently in bloom.',
        'Winter is not failure — rest and dormancy make the next spring possible.',
        'Knowing our hours are finite clarifies what truly deserves our heart.'
      ],
      code: [
        'season = cycle(Spring, Summer, Autumn, Winter)',
        'blossom.value = infinite_precisely_because_brief',
        'hold_dear(moment); open_hand_when_it_passes()',
        'gratitude += notice(what_might_not_be_here)'
      ]
    },
    {
      id: 'kintsugi',
      num: 'III',
      shortTitle: 'Kintsugi Resilience',
      title: 'Kintsugi — Growth Through Fracture',
      era: 'Brokenness · Gold Seams · Antifragility',
      tag: 'RESILIENCE',
      stepLabel: 'PRACTICE',
      diagramTitle: 'ANTIFRAGILE RECOVERY TRAJECTORY',
      accent: '#fbbf24',
      accent2: '#fde047',
      start: 40,
      end: 60,
      music: { root: 196, ratios: [1, 1.125, 1.333, 1.5, 1.75, 2], beatRate: 1.5 },
      captions: [
        [40, 46.8, 'No meaningful life escapes fracture — grief, failure, and heartbreak crack every carefully built vessel.'],
        [46.8, 53.4, 'We do not have to hide the scars or pretend the break never happened.'],
        [53.4, 60, 'Like Kintsugi lacquer dusted with gold, honest healing weaves our fractures into our brightest strength.']
      ],
      formulas: [
        'Kintsugi: Honor the fracture rather than erasing history',
        'Antifragility = Turning integrated hardship into deeper wisdom',
        'Courage ≠ Absence of fear; Courage = Moving with tenderness'
      ],
      explanations: [
        'Perfectionism is brittle; resilience accepts breaks as honest chapters of a real story.',
        'When pain is met with patience and meaning, it expands our capacity to understand others.',
        'Our mended seams often become the exact places where light enters and shines out.'
      ],
      code: [
        'when vessel.cracks(stress): pause_in_compassion()',
        'gather_shards(experience, honesty)',
        'mend_with_gold(seams)  // kintsugi integration',
        'strength_after > strength_before  // antifragile'
      ]
    },
    {
      id: 'craft',
      num: 'IV',
      shortTitle: 'Curiosity & Craft',
      title: 'Curiosity, Play & The Joy of Craft',
      era: 'Flow · Mastery · Making for Love',
      tag: 'FLOW / CRAFT',
      stepLabel: 'PRACTICE',
      diagramTitle: 'CSIKSZENTMIHALYI FLOW CHANNEL',
      accent: '#7dd3fc',
      accent2: '#c084fc',
      start: 60,
      end: 80,
      music: { root: 261.63, ratios: [1, 1.125, 1.25, 1.5, 1.875, 2], beatRate: 2.0 },
      captions: [
        [60, 66.8, 'Stay forever a beginner at heart — curiosity turns an ordinary world into an endless workshop.'],
        [66.8, 73.4, 'Every clumsy sketch and failed attempt is not wasted; it is the scaffolding beneath mastery.'],
        [73.4, 80, 'When challenge meets growing skill, ego vanishes into Flow — the pure joy of making something true.']
      ],
      formulas: [
        'Flow State ⇔ Challenge ≈ Skill + ε   [Sweet Spot]',
        'Craft = Caring deeply about details nobody else may notice',
        'Failed drafts are fuel, never verdicts on who you are'
      ],
      explanations: [
        'Intrinsic curiosity outlasts applause, status, and external scoreboards.',
        'Too little challenge breeds boredom; too much breeds anxiety — growth lives along the diagonal.',
        'Creating — code, art, bread, gardens, ideas — turns passive consumption into aliveness.'
      ],
      code: [
        'ask("What happens if…?")  // beginner’s mind',
        'while learning: iterate(draft → feedback → refine)',
        'balance(challenge, skill) ──▶ enter_flow()',
        'reward = joy_of_the_craft_itself'
      ]
    },
    {
      id: 'resonance',
      num: 'V',
      shortTitle: 'Solitude & Resonance',
      title: 'Solitude & Resonance — The Two Breaths',
      era: 'Roots · Belonging · Harmonic Coupling',
      tag: 'CONNECTION',
      stepLabel: 'PRACTICE',
      diagramTitle: 'KURAMOTO HARMONIC RESONANCE R(t)',
      accent: '#c084fc',
      accent2: '#7dd3fc',
      start: 80,
      end: 100,
      music: { root: 220, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], beatRate: 1.65 },
      captions: [
        [80, 86.8, 'A whole life breathes in two directions: quiet solitude to know your own voice, and connection to share it.'],
        [86.8, 93.4, 'Like fireflies blinking in a dusk meadow, distinct souls gently find rhythm without losing who they are.'],
        [93.4, 100, 'Love is not erasing two melodies into one — it is discovering the harmony they make side by side.']
      ],
      formulas: [
        'dθᵢ/dt = ωᵢ + (K/N) Σ sin(θⱼ − θᵢ)   [Resonance]',
        'Solitude builds roots; Connection grows the canopy',
        'True belonging never requires shrinking your authentic self'
      ],
      explanations: [
        'Solitude is not loneliness — it is where inner clarity and self-friendship take root.',
        'Healthy relationships harmonize distinct rhythms rather than demanding uniformity.',
        'At the end of life, the warmth we shared with others outweighs every trophy.'
      ],
      code: [
        'inhale: solitude()   // deepen inner voice ωᵢ',
        'exhale: listen_deeply(others)',
        'couple_gently(K) → shared_rhythm without erasure',
        'harmony = distinct_voices.sing_together()'
      ]
    },
    {
      id: 'lantern',
      num: 'VI',
      shortTitle: 'Passing the Lantern',
      title: 'Passing the Lantern — An Unfinished Garden',
      era: 'Generosity · Legacy · Becoming',
      tag: 'LEGACY',
      stepLabel: 'PRACTICE',
      diagramTitle: 'FIVE PILLARS OF A FLOURISHING LIFE',
      accent: '#fde047',
      accent2: '#fb923c',
      start: 100,
      end: 120,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], beatRate: 1.4 },
      captions: [
        [100, 106.8, 'None of us finishes the whole garden alone — we tend the soil we were handed and plant trees we may never sit under.'],
        [106.8, 113.5, 'Every kind word, shared discovery, and mended bridge becomes a lantern lifted for someone walking after us.'],
        [113.5, 120, 'Attend deeply. Create boldly. Mend with gold. Love generously. And when the evening comes, let go in peace.']
      ],
      formulas: [
        'Legacy = Seeds planted whose shade belongs to tomorrow',
        'A good life = Attend · Create · Mend · Love · Let Go',
        'We are never finished — to live is to keep becoming'
      ],
      explanations: [
        'Generosity multiplies light: lighting another lantern never dims your own.',
        'Meaning is not a buried treasure you find once — it is a garden you cultivate daily.',
        'Peace arrives when we give our best to the day and trust the rest to the wider river of time.'
      ],
      code: [
        'pillars = [Presence, Resilience, Curiosity, Love, Gift]',
        'plant_seeds(for_those_who_follow)',
        'lift_lantern(warmth, wonder)',
        'return peace("I was here, and I loved well.")'
      ]
    }
  ];

  // Deterministic falling petals & floating sky lanterns
  const PETALS = Array.from({ length: 44 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    speed: 0.035 + (i % 6) * 0.009,
    sway: 0.8 + (i % 5) * 0.35,
    size: 2.5 + (i % 4) * 1.1
  }));

  const LANTERNS = Array.from({ length: 28 }, (_, i) => ({
    x: 0.1 + ((i * 37) % 80) / 100,
    baseY: 0.18 + ((i * 53) % 72) / 100,
    speed: 0.025 + (i % 5) * 0.008,
    scale: 0.65 + (i % 4) * 0.22,
    phase: i * 1.1
  }));

  // Kintsugi vessel polygon shards (offset outward during break, then knit with liquid gold)
  const SHARDS = [
    { pts: [[0, -1], [0.55, -0.78], [0.12, -0.15], [-0.45, -0.45]], dx: -0.14, dy: -0.18 },
    { pts: [[0.55, -0.78], [0.88, -0.1], [0.35, 0.25], [0.12, -0.15]], dx: 0.22, dy: -0.06 },
    { pts: [[-0.45, -0.45], [0.12, -0.15], [-0.10, 0.45], [-0.84, 0.12]], dx: -0.22, dy: 0.05 },
    { pts: [[0.12, -0.15], [0.35, 0.25], [0.68, 0.72], [-0.10, 0.45]], dx: 0.18, dy: 0.16 },
    { pts: [[-0.84, 0.12], [-0.10, 0.45], [0.15, 0.95], [-0.52, 0.84]], dx: -0.12, dy: 0.20 },
    { pts: [[-0.10, 0.45], [0.68, 0.72], [0.15, 0.95]], dx: 0.10, dy: 0.22 }
  ];

  // Kuramoto coupled oscillators (Movement V)
  const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({
    baseFreq: 1.1 + ((i * 17) % 10) * 0.09,
    initPhase: (i / 14) * Math.PI * 2,
    ring: 0.16 + (i % 3) * 0.095,
    orbAng: (i / 14) * Math.PI * 2
  }));

  function drawBackdrop(ctx, w, h, gt, accent, accent2) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
    bg.addColorStop(0, '#181122');
    bg.addColorStop(0.55, '#0e0b16');
    bg.addColorStop(1, '#06050b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.3, h * 0.35, 0, w * 0.3, h * 0.35, w * 0.48);
    g1.addColorStop(0, accent + '1e');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.68, 0, w * 0.72, h * 0.68, w * 0.48);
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
      // I. Presence — Serene golden water ripples + breathing luminous center + soft Past/Future horizons
      const presence = smoothstep(0.08, 0.75, p);
      const breath = 0.5 + 0.5 * Math.sin(lt * 1.25);

      // Soft dimmed Past (left) & Future (right) echoes fading as Presence deepens
      ctx.font = `italic 500 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = `rgba(148, 163, 214, ${(0.52 - presence * 0.30).toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText('Past Echoes', w * 0.16, cy);
      ctx.fillText('Future Worries', w * 0.84, cy);

      // Expanding serene pond ripples
      for (let i = 0; i < 8; i++) {
        const phase = (lt * 0.32 + i / 8) % 1;
        const r = phase * minD * 0.45;
        const alpha = (1 - phase) * (0.28 + presence * 0.42);
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.8 * (1 - phase * 0.5);
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.22, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Luminous "NOW" orb breathing calmly
      const orbR = minD * (0.065 + breath * 0.018);
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, orbR * 2.2);
      grad.addColorStop(0, '#fff7ed');
      grad.addColorStop(0.38, '#fb923c');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, orbR * 2.2, 0, Math.PI * 2); ctx.fill();

      ctx.font = `600 ${Math.round(minD * 0.032)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fffbeb';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NOW', cx, cy);

      // Drifting warm light petals
      PETALS.slice(0, 22).forEach((pt) => {
        const px = ((pt.x + Math.sin(lt * pt.sway + pt.y * 5) * 0.03) * w + w) % w;
        const py = ((pt.y + lt * pt.speed) % 1) * h;
        ctx.fillStyle = 'rgba(253, 186, 116, 0.55)';
        ctx.beginPath(); ctx.ellipse(px, py, pt.size * 1.4, pt.size * 0.7, lt + pt.x * 6, 0, Math.PI * 2); ctx.fill();
      });

      const nowPct = Math.round(32 + presence * 60);
      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Present Focus', `${nowPct}%`],
          ['Mental Noise', `${100 - nowPct}%`],
          ['Breath Rhythm', breath > 0.5 ? 'Inhale · Open' : 'Exhale · Soft'],
          ['Anchor', 'Here & Now']
        ],
        logicState: { p, nowPct, breath }
      };
    } else if (index === 1) {
      // II. Impermanence — Recursive Seasonal Tree cycling Spring → Summer → Autumn → Winter
      const seasonIdx = Math.min(3, Math.floor(p * 4));
      const seasonNames = ['Spring · Blossom', 'Summer · Canopy', 'Autumn · Release', 'Winter · Stillness'];
      const leafColors = ['#f9a8d4', '#4ade80', '#fb923c', '#bae6fd'];
      const leafCol = leafColors[seasonIdx];

      function drawBranch(x, y, len, angle, depth) {
        if (depth === 0) {
          // Leaves / blossoms / snow crystals depending on season
          const drop = seasonIdx === 2 ? ((lt * 35 + x) % 60) : 0;
          const r = seasonIdx === 3 ? 2.2 : 4.2 + Math.sin(lt + x) * 1.2;
          ctx.fillStyle = leafCol + (seasonIdx === 3 ? 'aa' : 'cc');
          ctx.beginPath(); ctx.arc(x, y + drop, r, 0, Math.PI * 2); ctx.fill();
          return;
        }
        const sway = Math.sin(lt * 0.9 + depth) * 0.035;
        const nx = x + Math.cos(angle + sway) * len;
        const ny = y + Math.sin(angle + sway) * len;
        ctx.strokeStyle = `rgba(214, 198, 178, ${(0.35 + depth * 0.1).toFixed(2)})`;
        ctx.lineWidth = depth * 1.45;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();

        drawBranch(nx, ny, len * 0.72, angle - 0.38, depth - 1);
        drawBranch(nx, ny, len * 0.72, angle + 0.34, depth - 1);
      }

      drawBranch(cx, h * 0.84, minD * 0.21, -Math.PI / 2, 6);

      // Drifting seasonal particles (petals / fireflies / autumn leaves / snow)
      PETALS.forEach((pt) => {
        const px = ((pt.x + Math.sin(lt * pt.sway + pt.y * 8) * 0.04) * w + w) % w;
        const py = ((pt.y + lt * pt.speed * (seasonIdx === 2 ? 1.6 : 1.0)) % 1) * h;
        ctx.fillStyle = leafCol + '99';
        ctx.beginPath(); ctx.arc(px, py, pt.size, 0, Math.PI * 2); ctx.fill();
      });

      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = leafCol;
      ctx.textAlign = 'center';
      ctx.fillText(seasonNames[seasonIdx], cx, h * 0.15);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Season', seasonNames[seasonIdx].split(' · ')[0]],
          ['Mood', seasonNames[seasonIdx].split(' · ')[1]],
          ['Clinging', 'Released'],
          ['Gratitude', `${Math.round(74 + 24 * Math.sin(p * Math.PI))}%`]
        ],
        logicState: { p, seasonIdx }
      };
    } else if (index === 2) {
      // III. Kintsugi — Ceramic vessel shatters gently under pressure, then molten gold flows through seams & heals stronger
      const shatter = smoothstep(0.08, 0.32, p) * (1 - smoothstep(0.45, 0.78, p));
      const goldFlow = smoothstep(0.40, 0.88, p);
      const scale = minD * 0.29;

      SHARDS.forEach((sh) => {
        const ox = cx + sh.dx * scale * shatter * 1.3;
        const oy = cy + sh.dy * scale * shatter * 1.3;

        ctx.save();
        ctx.beginPath();
        sh.pts.forEach(([px, py], idx) => {
          const sx = ox + px * scale, sy = oy + py * scale;
          if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        });
        ctx.closePath();

        // Matte deep indigo-ceramic shard body
        ctx.fillStyle = '#1d2236';
        ctx.fill();

        // Kintsugi molten gold seams illuminating along every shard boundary!
        ctx.strokeStyle = goldFlow > 0.05 ? `rgba(253, 224, 71, ${(0.25 + goldFlow * 0.75).toFixed(2)})` : 'rgba(148, 163, 214, 0.45)';
        ctx.lineWidth = 1.6 + goldFlow * 3.4;
        if (goldFlow > 0.15) {
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 18 * goldFlow;
        }
        ctx.stroke();
        ctx.restore();
      });

      const phaseLabel = p < 0.38 ? 'Fracture Under Stress' : p < 0.72 ? 'Molten Gold Flowing Into Seams' : 'Kintsugi — Whole & Luminous';
      ctx.font = `600 ${Math.round(minD * 0.025)}px "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.fillText(phaseLabel, cx, h * 0.14);

      const strength = p < 0.35 ? lerp(1.0, 0.42, p / 0.35) : lerp(0.42, 1.38, smoothstep(0.35, 0.90, p));

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Vessel State', p < 0.38 ? 'Fractured' : p < 0.74 ? 'Mending' : 'Kintsugi Whole'],
          ['Gold Seam Fill', `${Math.round(goldFlow * 100)}%`],
          ['Strength Index', `${strength.toFixed(2)}×`],
          ['Response', 'Antifragile']
        ],
        logicState: { p, goldFlow, strength }
      };
    } else if (index === 3) {
      // IV. Curiosity & Craft — Blooming phyllotaxis/mandala workshop built iteratively from sketches to intricate luminous craft
      const petals = Math.round(12 + smoothstep(0.05, 0.9, p) * 140);
      const goldenAngle = 2.39996323;
      const maxR = minD * 0.35;

      // Subtle compass drafting circles (workshop sketches)
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath(); ctx.arc(cx, cy, (r / 4) * maxR, 0, Math.PI * 2); ctx.stroke();
      }

      for (let i = 0; i < petals; i++) {
        const frac = i / 152;
        const r = Math.sqrt(frac) * maxR;
        const ang = i * goldenAngle + lt * 0.16;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        const hue = 195 + frac * 95;
        ctx.fillStyle = `hsla(${hue}, 88%, 70%, 0.78)`;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 + (1 - frac) * 3.8, 0, Math.PI * 2);
        ctx.fill();

        // Connecting craft threads
        if (i > 13 && i % 2 === 0) {
          const prevR = Math.sqrt((i - 13) / 152) * maxR;
          const prevA = (i - 13) * goldenAngle + lt * 0.16;
          ctx.strokeStyle = `hsla(${hue}, 85%, 72%, 0.22)`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + Math.cos(prevA) * prevR, cy + Math.sin(prevA) * prevR); ctx.stroke();
        }
      }

      const skill = 0.18 + p * 0.76;
      const challenge = skill + 0.04 * Math.sin(lt * 1.9);

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Iterations', `${petals} sketches`],
          ['Skill Level', `${Math.round(skill * 100)}%`],
          ['Challenge', `${Math.round(challenge * 100)}%`],
          ['Mental State', 'Deep Flow ✓']
        ],
        logicState: { p, skill, challenge }
      };
    } else if (index === 4) {
      // V. Solitude & Resonance — Breathing solitary core expanding into Kuramoto coupled firefly harmony
      const coupling = smoothstep(0.18, 0.85, p);
      const sharedPhase = lt * 1.4;
      let sumCos = 0, sumSin = 0;

      // Central breathing orb (Solitude root)
      const soloPulse = 0.5 + 0.5 * Math.sin(sharedPhase);
      const cr = minD * (0.048 + soloPulse * 0.015);
      ctx.fillStyle = '#e9d5ff';
      ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Surrounding distinct beings synchronizing gracefully
      const pts = FIREFLIES.map((f) => {
        const freePhase = f.initPhase + lt * f.baseFreq;
        // Interpolate phase smoothly toward shared harmonic pulse while keeping gentle individuality
        const ph = lerp(freePhase, sharedPhase + Math.sin(f.initPhase) * 0.25, coupling);
        sumCos += Math.cos(ph);
        sumSin += Math.sin(ph);
        const orbA = f.orbAng + lt * 0.14;
        return {
          x: cx + Math.cos(orbA) * minD * (f.ring * 1.3),
          y: cy + Math.sin(orbA) * minD * (f.ring * 0.95),
          glow: 0.5 + 0.5 * Math.sin(ph),
          ph
        };
      });

      const orderR = Math.hypot(sumCos, sumSin) / FIREFLIES.length;

      // Harmonic resonance arcs as coupling rises
      if (coupling > 0.1) {
        pts.forEach((pt) => {
          ctx.strokeStyle = `rgba(125, 211, 252, ${(coupling * pt.glow * 0.38).toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pt.x, pt.y); ctx.stroke();
        });
      }

      pts.forEach((pt, i) => {
        const r = 4 + pt.glow * 6.5;
        ctx.fillStyle = i % 2 === 0 ? `rgba(192, 132, 252, ${(0.35 + pt.glow * 0.65).toFixed(2)})` : `rgba(125, 211, 252, ${(0.35 + pt.glow * 0.65).toFixed(2)})`;
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14 * pt.glow;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Sync Order R', `${orderR.toFixed(2)}`],
          ['Coupling K', `${(coupling * 100).toFixed(0)}%`],
          ['Inner Voices', 'Distinct & Free'],
          ['Balance', 'Solitude ⇄ Love']
        ],
        logicState: { p, orderR, pts }
      };
    } else {
      // VI. Passing the Lantern — Floating warm sky-lanterns rising into starlit night + Finale Title
      LANTERNS.forEach((l) => {
        const ly = ((l.baseY - lt * l.speed + 10) % 1.15) - 0.08;
        const lx = l.x * w + Math.sin(lt * 0.65 + l.phase) * 18;
        const py = ly * h;
        const rw = 14 * l.scale, rh = 20 * l.scale;

        const halo = ctx.createRadialGradient(lx, py, 2, lx, py, rw * 3.2);
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
        halo.addColorStop(0.45, 'rgba(251, 146, 60, 0.22)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(lx, py, rw * 3.2, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(lx - rw * 0.5, py - rh * 0.5, rw, rh, 5);
        ctx.fill();
        ctx.stroke();
      });

      const finale = smoothstep(0.70, 0.90, p);
      if (finale > 0.02) {
        ctx.save();
        ctx.globalAlpha = finale * 0.74;
        ctx.fillStyle = '#09080f';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = finale;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef9c3';
        ctx.shadowColor = '#fb923c'; ctx.shadowBlur = 24;
        ctx.font = `600 ${Math.round(minD * 0.064)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText('THE ART OF BECOMING', cx, cy - minD * 0.045);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fde68a';
        ctx.font = `400 ${Math.round(minD * 0.027)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillText('Attend · Create · Mend · Love · Let Go', cx, cy + minD * 0.038);
        ctx.restore();
      }

      out = {
        stepIdx: p < 0.34 ? 0 : p < 0.67 ? 1 : 2,
        codeLine: Math.min(3, Math.floor(p * 4)),
        telemetry: [
          ['Lanterns Lit', `${LANTERNS.length} Rising`],
          ['Garden State', 'Tended & Shared'],
          ['Five Pillars', 'Balanced'],
          ['Ethos', 'Always Becoming']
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
      // Attention Bandwidth Allocation bars (Past / NOW / Future)
      const now = state.nowPct || 50;
      const rem = (100 - now) * 0.5;
      const items = [
        ['Past', rem, '#94a3b8'],
        ['NOW', now, '#fb923c'],
        ['Future', rem, '#818cf8']
      ];
      items.forEach(([lbl, val, col], i) => {
        const y = h * (0.20 + i * 0.25);
        ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'left'; ctx.fillText(lbl, w * 0.07, y + 10);
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(w * 0.28, y, w * 0.56, 14);
        ctx.fillStyle = col; ctx.fillRect(w * 0.28, y, w * 0.56 * (val / 100), 14);
        ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(val)}%`, w * 0.94, y + 10);
      });
    } else if (idx === 1) {
      // Seasonal Wave Cycle
      const padL = w * 0.08, midY = h * 0.55, pw = w * 0.84;
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const f = i / 80;
        const y = midY - Math.sin(f * Math.PI * 2) * h * 0.26;
        if (i === 0) ctx.moveTo(padL + f * pw, y); else ctx.lineTo(padL + f * pw, y);
      }
      ctx.stroke();
      const pf = clamp(state.p || 0, 0, 1);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(padL + pf * pw, midY - Math.sin(pf * Math.PI * 2) * h * 0.26, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5f5'; ctx.textAlign = 'center';
      ['Spr', 'Sum', 'Aut', 'Win'].forEach((s, i) => ctx.fillText(s, padL + ((i + 0.5) / 4) * pw, h * 0.92));
    } else if (idx === 2) {
      // Antifragility Recovery Curve (baseline -> dip -> exceeds baseline)
      const padL = w * 0.08, baseY = h * 0.56, pw = w * 0.84;
      ctx.strokeStyle = 'rgba(148,163,214,0.35)'; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(padL + pw, baseY); ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(padL, baseY);
      ctx.quadraticCurveTo(padL + pw * 0.28, baseY + h * 0.30, padL + pw * 0.52, baseY);
      ctx.quadraticCurveTo(padL + pw * 0.76, baseY - h * 0.32, padL + pw, baseY - h * 0.28);
      ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'left'; ctx.fillText('Kintsugi Strength ↑', padL, h * 0.16);
      ctx.fillStyle = '#fb7185'; ctx.textAlign = 'center'; ctx.fillText('Fracture', padL + pw * 0.28, h * 0.93);
    } else if (idx === 3) {
      // Csikszentmihalyi Flow Channel (Skill vs Challenge)
      const padL = w * 0.14, baseY = h * 0.82, topY = h * 0.14, pw = w * 0.76, ph = baseY - topY;
      ctx.strokeStyle = 'rgba(148,163,214,0.4)';
      ctx.beginPath(); ctx.moveTo(padL, topY); ctx.lineTo(padL, baseY); ctx.lineTo(padL + pw, baseY); ctx.stroke();

      // Diagonal Flow corridor
      ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
      ctx.beginPath();
      ctx.moveTo(padL, baseY - ph * 0.18);
      ctx.lineTo(padL + pw * 0.82, topY);
      ctx.lineTo(padL + pw, topY);
      ctx.lineTo(padL + pw, topY + ph * 0.22);
      ctx.lineTo(padL + pw * 0.18, baseY);
      ctx.lineTo(padL, baseY);
      ctx.closePath();
      ctx.fill();

      const sx = padL + (state.skill || 0.3) * pw;
      const cy = baseY - (state.challenge || 0.3) * ph;
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(sx, cy, 4.8, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#7dd3fc'; ctx.textAlign = 'center'; ctx.fillText('FLOW', padL + pw * 0.5, baseY - ph * 0.5);
      ctx.fillStyle = '#94a3b8'; ctx.fillText('Skill →', padL + pw * 0.5, h * 0.96);
    } else if (idx === 4) {
      // Kuramoto phase unit circle
      const cx = w * 0.5, cy = h * 0.52, r = Math.min(w, h) * 0.34;
      ctx.strokeStyle = 'rgba(192,132,252,0.45)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const pts = state.pts || [];
      pts.forEach((pt) => {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.arc(cx + Math.cos(pt.ph) * r, cy + Math.sin(pt.ph) * r, 3.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'left';
      ctx.fillText(`R = ${(state.orderR || 0).toFixed(2)}`, w * 0.06, h * 0.16);
    } else {
      // 5-Pillar Life Balance Radar Chart
      const cx = w * 0.5, cy = h * 0.54, r = Math.min(w, h) * 0.34;
      const labels = ['Pres', 'Mend', 'Craft', 'Love', 'Gift'];
      const fill = 0.45 + (state.p || 0) * 0.5;
      ctx.strokeStyle = 'rgba(148,163,214,0.28)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * r * fill, y = cy + Math.sin(a) * r * fill;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      labels.forEach((lbl, i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(lbl, cx + Math.cos(a) * (r + 14), cy + Math.sin(a) * (r + 12));
      });
    }
  }

  global.FilmCore.mountFilm({
    chapters: CHAPTERS,
    exportFilename: 'the-art-of-becoming-philosophy-of-life.webm',
    soundProfile: { filterFreq: 1900, delayTime: 0.50, padWave: 'sine', chimeWave: 'triangle', beatRate: 1.45 },
    renderScene,
    drawLogicDiagram
  });
})(window);
