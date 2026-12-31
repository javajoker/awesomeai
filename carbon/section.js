/*
 * section.js — Carbon Diptych Monograph controller & dual live WebGL2 posters.
 */
(function (root) {
  'use strict';

  const Carbon = root.Carbon;
  const PL = root.PassingLight;
  const LANG_KEY = 'cinema-anthology-lang';

  const COPY = {
    en: {
      brand: 'Carbon',
      lead: 'A diptych of two real-time films on beauty: one born from light, season, and impermanence; the other from symmetry, pressure, and geometry.',
      pausePreviews: 'Pause previews',
      playPreviews: 'Play previews',
      p1Tag: 'PLATE I · 5 ELEGIES · WEBGL2',
      p1Kicker: 'Human Beauty · Light, Season & Impermanence',
      p1About: 'Dawn mist over still water, wind sweeping through golden grass, sunshower on jade reeds, lanterns drifting at dusk, and snow settling into a starry mirror — scored for felt piano, solo cello, violin, and chamber strings.',
      p1Facts: '3 min 00 s · D♭ Major · Optional 2.39:1 Scope & Interactive Dwell Mode',
      p1Cta: 'Watch The Passing Light →',
      p2Tag: 'PLATE II · 6 MOVEMENTS · WEBGL2',
      p2Kicker: 'Structural Beauty · Symmetry & Invariance',
      p2About: 'The blackest soot and the clearest diamond are the exact same atom. Six movements trace how changing only the bond angle transforms triple-alpha starlight into ink, graphene planes, C₆₀ spheres, spectral fire, and living breath.',
      p2Facts: '3 min 00 s · 72 BPM (6³ beats) · Lattice Lens & 3D Explorer',
      p2Cta: 'Watch Ash & Prism →',
      notesSummary: 'Notes on the diptych',
      transcriptSummary: 'Full scripts & musical transcripts',
      footerLeft: 'Zero external dependencies · Pure HTML5, WebGL2 & Web Audio',
      footerRight: 'Impermanence & Invariance',
      notes: [
        'Together, these two films answer the same question from opposite shores. Ash & Prism looks inward at structural beauty — the quiet miracle that soot and diamond share one atom and differ only in geometry.',
        'The Passing Light looks outward toward the oldest human consensus on beauty: Turner’s glowing air, Song-dynasty mist and emptiness (ma), the wind revealed only by bowing grass, a sunshower opening ripples on jade water, paper lanterns drifting into twilight, and snow erasing the horizon between lake and stars.',
        'Technically, both films run entirely in the browser with zero external libraries or pre-rendered video. The Passing Light pairs a Rayleigh/Mie atmospheric sky, directional FBM clouds, four-layer misty peaks, and Fresnel mirror water (with 16 live ripples and 12 wave-distorted lantern pillars) with premultiplied-alpha HDR botanical sprites and a D♭ major chamber-orchestral score.',
        'If there is a single idea tying both plates together, it is that beauty arrives at a boundary: where light passes through rain, where a flat plane bends around twelve pentagons, and where something brief is noticed with care.'
      ],
      plCues: [
        'Sparse rolled D♭maj9 felt-piano droplets; solo cello enters at 11 s with the lyric theme.',
        'Flowing 6/8 piano arpeggios; solo violin answers cello above warm chamber strings.',
        'Harp raindrop motifs and soft summer rain whisper opening at 90 s into a radiant G♭maj9 sunbreak.',
        'Twilight string quartet & cello elegy carrying 4–3 and 9–8 suspensions.',
        'Crystalline harp harmonics over a deep D♭1 pedal resolving softly into silence.'
      ],
      apCues: [
        'Sub-bass D1/A1 drone; three detuned glass partials converge onto the 15.0 s Hoyle resonance.',
        'Sparse felt piano and carbon-string pizzicato in D Dorian with wide hall silence.',
        'Interlocking 6-note hexagonal arpeggio ostinato in 3-against-2 rhythm.',
        '5-over-6 copper-bell polymeter ascending as the C₆₀ cage closes into a sphere.',
        '1.6 s compression hush followed by a radiant D Lydian prism chord and spectral celesta.',
        'Counterpoint reunion fading into an open D major add9 chord.'
      ]
    },
    zh: {
      brand: '碳',
      lead: '一组探讨“美”的实时双联影像：一卷献给光影、季节与无常；一卷献给对称、重压与几何。',
      pausePreviews: '暂停预览',
      playPreviews: '播放预览',
      p1Tag: '第一卷 · 五幕挽歌 · WEBGL2',
      p1Kicker: '人文之美 · 光影、季节与无常',
      p1About: '朝雾微澜、风拂金草、翠雨晴光、暮河放灯与雪落星渊——由毛毡钢琴、大提琴独奏、小提琴与室内乐弦乐谱写的实时自然诗篇。',
      p1Facts: '3 分 00 秒 · 降 D 大调 · 可选 2.39:1 宽银幕与交互驻留模式',
      p1Cta: '观看《流光》 →',
      p2Tag: '第二卷 · 六乐章 · WEBGL2',
      p2Kicker: '结构之美 · 对称与不变性',
      p2About: '最深邃的烟炱与最澄澈的钻石，竟是完全相同的原子。六个乐章讲述：仅仅改变键合的角度，便能让星火化为墨痕、平面、圆球、虹彩与会呼吸的生命。',
      p2Facts: '3 分 00 秒 · 72 BPM（6³ 拍）· 晶格透镜与 3D 探索',
      p2Cta: '观看《灰烬与棱镜》 →',
      notesSummary: '双联影像创作札记',
      transcriptSummary: '完整脚本与音乐导聆',
      footerLeft: '零外部依赖 · 纯 HTML5、WebGL2 与 Web Audio',
      footerRight: '无常与不变',
      notes: [
        '这两部作品从相反的彼岸回应同一个问题。《灰烬与棱镜》向内凝视结构之美——烟炱与钻石同属一种原子，却因角度不同而呈现截然不同的光辉。',
        '《流光》则向外望向人类最古老的审美共识：透纳般发光的空气、宋代山水的烟云留白、借由弯腰长草才能看见的风、在翡翠水面上泛起涟漪的太阳雨、漂入暮色的纸灯，以及抹平水天边界的飞雪与银河。',
        '两部影片均完全在浏览器中实时生成，无任何外部库或预渲染视频。《流光》以瑞利/米氏大气散射、四层雾霭远山、菲涅耳镜面水波（16 道实时涟漪与 12 道水灯倒影光柱）、预乘透明通道 HDR 植物图元，配以温暖的降 D 大调室内乐合成配乐。',
        '如果有一句话能将两卷联系在一起，那就是：美往往降临在边界上——当阳光穿过雨丝，当平面绕过十二个五边形，当易逝之物被温柔地凝视。'
      ],
      plCues: [
        '稀疏的降 D 大调九和弦毛毡钢琴琶音；11 秒大提琴独奏奏出主旋律。',
        '流动的 6/8 拍钢琴分解和弦；小提琴在弦乐铺底之上与大提琴应答。',
        '竖琴雨滴动机与柔和夏雨声；90 秒处云开雾散，绽放明亮的降 G 大调九和弦。',
        '黄昏弦乐四重奏与大提琴挽歌，交织着温柔的 4–3 与 9–8 延留音。',
        '深沉降 D1 长音之上泛起清透竖琴泛音，最终安静地消融。'
      ],
      apCues: [
        '低音 D1/A1 持续长音；三组微失谐玻璃泛音收敛至 15.0 秒霍伊尔共振。',
        'D 多利亚调式下克制的毛毡钢琴与拨奏。',
        '三对二节奏交织的六音六边形琶音固定音型。',
        '六拍之上的五音铜钟复节奏，随 C₆₀ 球面闭合逐层攀升。',
        '1.6 秒寂静后绽放 D 利底亚棱镜和弦与立体声钢片琴。',
        '钢琴、拨奏与泛音重逢，溶入开放的 D 大调 add9 和弦。'
      ]
    },
    es: {
      brand: 'Carbono',
      lead: 'Un díptico de dos películas en tiempo real sobre la belleza: una nacida de la luz, la estación y lo efímero; la otra de la simetría, la presión y la geometría.',
      pausePreviews: 'Pausar vistas previas',
      playPreviews: 'Reproducir vistas previas',
      p1Tag: 'LÁMINA I · 5 ELEGÍAS · WEBGL2',
      p1Kicker: 'Belleza humana · Luz, estación y transitoriedad',
      p1About: 'Niebla del alba sobre agua calma, viento sobre hierba dorada, lluvia de sol sobre agua de jade, faroles al atardecer y nieve en un espejo estrellado, con piano de fieltro, violonchelo, violín y cuerdas de cámara.',
      p1Facts: '3 min 00 s · Re♭ Mayor · Formato 2.39:1 opcional y modo Habitar',
      p1Cta: 'Ver La Luz que Pasa →',
      p2Tag: 'LÁMINA II · 6 MOVIMIENTOS · WEBGL2',
      p2Kicker: 'Belleza estructural · Simetría e invariancia',
      p2About: 'El hollín más negro y el diamante más claro son exactamente el mismo átomo. Seis movimientos revelan cómo cambiar solo el ángulo transforma la luz estelar en tinta, grafeno, esferas C₆₀, fuego espectral y vida.',
      p2Facts: '3 min 00 s · 72 BPM (6³ pulsos) · Lente cristalina y explorador 3D',
      p2Cta: 'Ver Ceniza y Prisma →',
      notesSummary: 'Notas sobre el díptico',
      transcriptSummary: 'Guiones completos y transcripciones musicales',
      footerLeft: 'Sin dependencias externas · HTML5, WebGL2 y Web Audio puros',
      footerRight: 'Lo efímero y lo invariable',
      notes: [
        'Juntas, estas dos películas responden a la misma pregunta desde orillas opuestas. Ceniza y Prisma mira hacia la belleza estructural: cómo el hollín y el diamante comparten un solo átomo.',
        'La Luz que Pasa mira hacia el consenso estético humano más antiguo: el aire luminoso de Turner, la niebla y el vacío de la pintura Song, el viento revelado por la hierba, la lluvia dorada, los faroles al anochecer y la nieve uniendo el lago y las estrellas.',
        'Ambas obras se generan completamente en vivo en el navegador sin librerías externas ni vídeo pregrabado.',
        'La belleza aparece siempre en una frontera: donde la luz cruza la lluvia, donde un plano se curva con doce pentágonos y donde lo breve es mirado con ternura.'
      ],
      plCues: [
        'Acordes quebrados en Re♭maj9; el violonchelo solo entra a los 11 s.',
        'Arpegios fluidos en 6/8; dúo de violín y violonchelo sobre cuerdas cálidas.',
        'Arpa de lluvia y susurro suave abriéndose a los 90 s en un acorde luminoso de Sol♭maj9.',
        'Elegía de cuerdas y violonchelo al anochecer con suspensiones 4–3 y 9–8.',
        'Armónicos de arpa sobre un pedal grave de Re♭1 que se disuelve en silencio.'
      ],
      apCues: [
        'Bordón grave en Re1/La1; tres armónicos convergen a los 15,0 s.',
        'Piano de fieltro y pizzicato en Re dórico con amplio silencio.',
        'Ostinato hexagonal de seis notas en ritmo 3 contra 2.',
        'Polimetría de 5 sobre 6 con campanas de cobre mientras se cierra el C₆₀.',
        'Silencio de 1,6 s seguido de un acorde en Re lidio y celesta espectral.',
        'Reencuentro contrapuntístico que se funde en Re mayor add9.'
      ]
    },
    ja: {
      brand: '炭素',
      lead: '美をめぐる二篇のリアルタイム映像。ひとつは光と季節と無常から、もうひとつは対称性と圧力と幾何学から。',
      pausePreviews: 'プレビューを一時停止',
      playPreviews: 'プレビューを再生',
      p1Tag: '第一篇 · 五つの挽歌 · WEBGL2',
      p1Kicker: '人の美 · 光、季節、そしてうつろい',
      p1About: '朝霧の湖、金の草を揺らす風、翡翠の水に降る天気雨、夕暮れの灯籠、そして星空を映す雪の鏡。フェルトピアノ、チェロ、ヴァイオリン、室内弦楽のためのリアルタイムの詩。',
      p1Facts: '3分00秒 · 変ニ長調 · 2.39:1 シネスコ対応・インタラクティブ鑑賞',
      p1Cta: '『うつろう光』を見る →',
      p2Tag: '第二篇 · 全六楽章 · WEBGL2',
      p2Kicker: '構造の美 · 対称性と不変性',
      p2About: 'もっとも黒い煤と、もっとも澄んだダイヤモンドは、まったく同じ原子です。結合の角度だけで星の光が墨、グラフェン、C₆₀ 球体、虹の分散、そして生命へと変わる六楽章。',
      p2Facts: '3分00秒 · 72 BPM（6³ 拍）· 格子レンズと 3D 探索',
      p2Cta: '『灰とプリズム』を見る →',
      notesSummary: '二部作についてのノート',
      transcriptSummary: '全文スクリプトと音楽ガイド',
      footerLeft: '外部ライブラリなし · 純粋な HTML5、WebGL2、Web Audio',
      footerRight: '無常と不変',
      notes: [
        'この二篇は、同じ問いに反対の岸から答える試みです。『灰とプリズム』は、煤とダイヤモンドがひとつの原子を共有するという構造の美を見つめています。',
        '『うつろう光』は、人類が長く愛してきた美の記憶へと目を向けます。ターナーの光、宋画の霧と余白、草が伏すことで初めて見える風、天気雨の波紋、夕暮れの灯籠、水と星をひとつにする雪。',
        'どちらも外部ライブラリや事前レンダリング動画を一切使わず、ブラウザ上でリアルタイムに描かれ奏でられます。',
        '美はいつも境界に宿ります。光が雨を抜けるとき、平面が十二の五角形で球になるとき、そして儚いものを誰かがそっと見つめるとき。'
      ],
      plCues: [
        '静かな変ニ長調9のフェルトピアノ。11秒でチェロ独奏の主題が入る。',
        '流れる6/8拍子のアルペジオ。弦楽の上でヴァイオリンがチェロに応える。',
        'ハープの雨粒モチーフと柔らかな雨音。90秒で雲が裂け、変ト長調9が差し込む。',
        '黄昏の弦楽四重奏とチェロによる哀歌。4–3と9–8の係留音。',
        '深い変ニ1のペダルの上で澄んだハープの倍音が響き、静寂へ溶ける。'
      ],
      apCues: [
        'D1/A1の低いドローン。三つの倍音が15.0秒でホイル共鳴和音へ収束。',
        'Dドリアンの静かなフェルトピアノとピチカート。',
        '3対2で絡み合う六音の六角形オスティナート。',
        '6拍子の上に重なる5音の銅鐘ポリリズム。C₆₀が閉じるにつれ上昇。',
        '1.6秒の静寂ののち、Dリディアンの和音とステレオのチェレスタ。',
        '再び交わった響きが開放的なDメジャーadd9へ溶ける。'
      ]
    }
  };

  const $ = (id) => document.getElementById(id);
  const plPairs = [['a1a', 'a1b'], ['a2a', 'a2b'], ['a3a', 'a3b'], ['a4a', 'a4b'], ['a5a', 'coda']];
  const apPairs = [['m1a', 'm1b'], ['m2a', 'm2b'], ['m3a', 'm3b'], ['m4a', 'm4b'], ['m5a', 'm5b'], ['m6a', 'coda']];

  const calmMQ = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = calmMQ.matches;
  let lang = Carbon.Script.pickLanguage();

  function applyLang(next) {
    lang = COPY[next] ? next : 'en';
    const c = COPY[lang];
    const plW = PL.Script.WORDS[lang];
    const apW = Carbon.Script.WORDS[lang];

    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = `${c.brand} | Element 6`;
    $('lang').value = lang;
    $('brand-name').textContent = c.brand;
    $('diptych-lead').textContent = c.lead;
    $('poster-motion').textContent = paused ? c.playPreviews : c.pausePreviews;
    $('lang').setAttribute('aria-label', plW.language);

    $('p1-tag').textContent = c.p1Tag;
    $('p1-kicker').textContent = c.p1Kicker;
    $('p1-title').textContent = plW.title;
    $('p1-about').textContent = c.p1About;
    $('p1-facts').textContent = c.p1Facts;
    $('p1-cta').textContent = c.p1Cta;

    $('p2-tag').textContent = c.p2Tag;
    $('p2-kicker').textContent = c.p2Kicker;
    $('p2-title').textContent = apW.title;
    $('p2-about').textContent = c.p2About;
    $('p2-facts').textContent = c.p2Facts;
    $('p2-cta').textContent = c.p2Cta;

    $('notes-summary').textContent = c.notesSummary;
    $('transcript-summary').textContent = c.transcriptSummary;
    $('footer-left').textContent = c.footerLeft;
    $('footer-right').textContent = c.footerRight;

    $('notes-body').replaceChildren(...c.notes.map((txt) => {
      const p = document.createElement('p');
      p.textContent = txt;
      return p;
    }));

    const tb = $('transcript-body');
    const mkSection = (title, items) => {
      const frag = document.createDocumentFragment();
      const h = document.createElement('p');
      h.className = 'transcript-group-title';
      h.textContent = title;
      const ul = document.createElement('ul');
      ul.className = 'transcript-list';
      ul.append(...items);
      frag.append(h, ul);
      return frag;
    };

    const plItems = PL.Script.ACTS.map((a, i) => {
      const li = document.createElement('li');
      li.className = 'transcript-item';
      const head = document.createElement('div');
      head.className = 'transcript-head';
      head.textContent = `${a.roman} · ${plW.actNames[i]} (${PL.Script.formatTime(a.start)}–${PL.Script.formatTime(a.end)})`;
      const txt = document.createElement('p');
      txt.textContent = `${plW[plPairs[i][0]]} ${plW[plPairs[i][1]]}`;
      const cue = document.createElement('p');
      cue.className = 'transcript-cue';
      cue.textContent = c.plCues[i];
      li.append(head, txt, cue);
      return li;
    });

    const apItems = Carbon.Script.MOVEMENTS.map((m, i) => {
      const li = document.createElement('li');
      li.className = 'transcript-item';
      const head = document.createElement('div');
      head.className = 'transcript-head';
      head.textContent = `${m.roman} · ${apW.mvtNames[i]} (${Carbon.Script.formatTime(m.start)}–${Carbon.Script.formatTime(m.end)}) · ${m.formula}`;
      const txt = document.createElement('p');
      txt.textContent = `${apW[apPairs[i][0]]} ${apW[apPairs[i][1]]}`;
      const cue = document.createElement('p');
      cue.className = 'transcript-cue';
      cue.textContent = c.apCues[i];
      li.append(head, txt, cue);
      return li;
    });

    tb.replaceChildren(
      mkSection(`I · ${plW.title}`, plItems),
      mkSection(`II · ${apW.title}`, apItems)
    );
  }

  let rLight = null;
  let rAsh = null;
  const cLight = $('poster-light');
  const cAsh = $('poster-ash');
  let visLight = true;
  let visAsh = true;

  function fitAll() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rLight) {
      const r = cLight.getBoundingClientRect();
      rLight.resize(Math.max(320, r.width), Math.max(180, r.height), dpr);
    }
    if (rAsh) {
      const r = cAsh.getBoundingClientRect();
      rAsh.resize(Math.max(320, r.width), Math.max(180, r.height), dpr);
    }
  }

  try { rLight = new PL.Renderer(cLight); } catch (e) { console.warn('Light poster WebGL2 unavailable:', e); }
  try { rAsh = new Carbon.Renderer(cAsh); } catch (e) { console.warn('Ash poster WebGL2 unavailable:', e); }
  fitAll();

  if ('IntersectionObserver' in root) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === cLight) visLight = e.isIntersecting;
        if (e.target === cAsh) visAsh = e.isIntersecting;
      }
    });
    io.observe(cLight);
    io.observe(cAsh);
  }

  applyLang(lang);

  $('lang').addEventListener('change', (e) => {
    applyLang(e.target.value);
    try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* ignore */ }
  });

  $('poster-motion').addEventListener('click', () => {
    paused = !paused;
    $('poster-motion').textContent = paused ? COPY[lang].playPreviews : COPY[lang].pausePreviews;
  });

  let pointerX = 0, pointerY = 0;
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  }, { passive: true });
  window.addEventListener('resize', fitAll);

  let anim = 0;
  let lastMs = 0;
  const plActs = new Float32Array(5);
  const apWeights = new Float32Array(6);

  function loop(nowMs) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (nowMs - (lastMs || nowMs)) / 1000);
    lastMs = nowMs;
    if (document.hidden) return;
    if (!paused) anim += dt;

    // Plate I preview: cycle serenely across Dawn Blossoms (0), Golden Meadow (1), Lanterns at Dusk (3)
    if (rLight && visLight) {
      const study = [0, 1, 3];
      const len = 10.0;
      const tot = anim / len;
      const iA = Math.floor(tot) % study.length;
      const iB = (iA + 1) % study.length;
      const frac = tot - Math.floor(tot);
      const b = Math.max(0, Math.min(1, (frac - 0.78) / 0.22));
      const sm = b * b * (3 - 2 * b);
      plActs.fill(0);
      plActs[study[iA]] += 1 - sm;
      plActs[study[iB]] += sm;
      rLight.render({
        dt: paused ? 0 : dt,
        time: study[iA] * 36.0 + 12.0,
        animTime: anim,
        acts: plActs,
        breeze: study[iA] === 1 ? 0.68 : 0.36,
        calm: paused || calmMQ.matches,
        pointerX: pointerX * 0.55,
        pointerY: pointerY * 0.45,
        fade: 1.0
      });
    }

    // Plate II preview: cycle across Graphene (2), Folding C₆₀ (3), Tolkowsky Diamond (4)
    if (rAsh && visAsh) {
      const study = [3, 4, 2];
      const len = 9.0;
      const tot = anim / len;
      const iA = Math.floor(tot) % study.length;
      const iB = (iA + 1) % study.length;
      const frac = tot - Math.floor(tot);
      const b = Math.max(0, Math.min(1, (frac - 0.78) / 0.22));
      const sm = b * b * (3 - 2 * b);
      apWeights.fill(0);
      apWeights[study[iA]] += 1 - sm;
      apWeights[study[iB]] += sm;
      rAsh.render({
        time: 100.0 + anim,
        animTime: anim,
        weights: apWeights,
        calm: paused || calmMQ.matches,
        exploreMode: true,
        exploreMvt: study[iA],
        morphOverride: study[iA] === 3 ? (0.35 + 0.62 * (0.5 + 0.5 * Math.sin(anim * 0.55))) : 0.88,
        pointerX: pointerX * 0.6,
        pointerY: pointerY * 0.6,
        orbitYaw: pointerX * 0.16 + anim * 0.08,
        orbitPitch: 0.22 + pointerY * 0.08,
        zoom: 1.0,
        fade: 1.0
      });
    }
  }

  requestAnimationFrame(loop);
})(window);
