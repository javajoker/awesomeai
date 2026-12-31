/*
 * script.js — Structural clock, poetic captions, movement metadata,
 * and 4-language editorial dictionary for "Ash & Prism" (Carbon · Z = 6).
 *
 * 6 × 6 × 6 Architecture:
 *   72 BPM  →  1 beat = 5/6 s = 0.8333 s
 *   6 beats =  1 bar  = 5.0 s
 *   6 bars  =  1 movement = 30.0 s
 *   6 movements = 180.0 s (3:00) = 216 (6³) beats
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});

  const BPM = 72;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 6;
  const MOVEMENT_LEN = BAR * 6;
  const LENGTH = MOVEMENT_LEN * 6;
  const LANG_KEY = 'cinema-anthology-lang';

  const MOVEMENTS = [
    {
      id: 'hoyle',
      roman: 'I',
      start: 0,
      end: 30,
      formula: '3 ⁴He → ¹²C* (7.654 MeV, 0⁺)',
      accent: '#eab364',
      metric: 'E* = 7.654 MeV'
    },
    {
      id: 'sumi',
      roman: 'II',
      start: 30,
      end: 60,
      formula: 'sp²/sp³ Amorphous · 99.2% Absorption',
      accent: '#d9b98b',
      metric: 'A ≈ 0.992'
    },
    {
      id: 'graphene',
      roman: 'III',
      start: 60,
      end: 90,
      formula: 'sp² Planar · θ = 120.00° · d = 1.42 Å',
      accent: '#93c5fd',
      metric: 'θ = 120.00°'
    },
    {
      id: 'fullerene',
      roman: 'IV',
      start: 90,
      end: 120,
      formula: 'C₆₀ · V−E+F = 2 · 12 Pentagons, 20 Hexagons',
      accent: '#e87d55',
      metric: 'F₅ = 12 · F₆ = 20'
    },
    {
      id: 'diamond',
      roman: 'V',
      start: 120,
      end: 150,
      formula: 'sp³ Tetrahedral · θ = arccos(−1/3) = 109.47° · n = 2.417',
      accent: '#a5f3fc',
      metric: 'θ = 109.47°'
    },
    {
      id: 'chiral',
      roman: 'VI',
      start: 150,
      end: 180,
      formula: 'Chiral sp³ Backbone · L/D Symmetry Breaking',
      accent: '#6ee7b7',
      metric: 'Z = 6 · 1s²2s²2p²'
    }
  ];

  // [startSec, endSec, captionKey]
  const CAPTIONS = [
    [2.2, 13.4, 'm1a'],
    [16.0, 27.8, 'm1b'],
    [32.4, 44.2, 'm2a'],
    [45.4, 57.6, 'm2b'],
    [62.4, 74.2, 'm3a'],
    [75.4, 87.6, 'm3b'],
    [92.4, 104.2, 'm4a'],
    [105.4, 117.6, 'm4b'],
    [122.4, 134.2, 'm5a'],
    [135.4, 147.8, 'm5b'],
    [152.2, 166.5, 'm6a'],
    [169.0, 177.8, 'coda']
  ];

  const WORDS = {
    en: {
      title: 'Ash & Prism',
      subtitle: 'Six transformations of a single element — from triple-alpha starlight to dispersive fire and living breath.',
      by: 'Carbon · Element 6',
      facts: '3 min 00 s · real-time WebGL2 & acoustic synthesis',
      begin: 'Ignite',
      back: 'Carbon',
      mvtNames: [
        'The Resonance in the Dark',
        'The First Mark',
        'Sheets of Whispering Plane',
        'Curvature & Closure',
        'Under Pressure, Fire',
        'The Living Chain'
      ],
      morphLabels: [
        'Convergence',
        'Ink Bloom',
        'Layer Shear',
        'Sphere Fold',
        'Compression & Fire',
        'Orbit & Breath'
      ],
      m1a: 'Three sparks in an aging star given a tenth of a quadrillionth of a second to meet.',
      m1b: 'Almost nothing should have survived that narrow door. Everything we love is made of the almost.',
      m2a: 'Cooled into soot, it learned to drink the light — a charred branch on cave stone, pine smoke ground into ink.',
      m2b: 'Memory began the day darkness could be held gently in a human hand.',
      m3a: 'At 120 degrees, it lays itself down in flat honeycomb sheets, soft enough to part at a whisper.',
      m3b: 'Between those dark planes, unbound electrons run free like silver water.',
      m4a: 'A flat world cannot close itself. Trade twelve hexagons for pentagons — always twelve, never eleven, never thirteen —',
      m4b: 'and geometry compels the sheet to curve home into a sphere.',
      m5a: 'Press the same dark dust deep beneath the earth until three hands become four, locked at 109.5 degrees.',
      m5b: 'Suddenly it stops drinking the light — and teaches white light every color it was hiding.',
      m6a: 'Unfasten the crystal, keep the four-handed embrace, and carbon becomes leaf, breath, synapse, and the eye reading this line.',
      coda: 'Same atom. Different angle.',
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute sound',
      full: 'Fullscreen',
      lens: 'Lattice Lens',
      explore: 'Explore Lattice',
      exitExplore: 'Return to Film',
      save: 'Export video',
      stopSave: 'Stop export',
      savingNote: 'Recording 1080p stream… plays through once.',
      savedNote: 'Video export saved.',
      replay: 'Watch again',
      exploreHint: 'Drag to orbit in 3D, scroll to zoom, and slide to transform geometry.',
      morphLabel: 'Transform',
      language: 'Language',
      timeline: 'Film timeline',
      movementJump: 'Jump to movement',
      nogl: 'This film requires WebGL 2 to render real-time shaders and molecular geometry. Please open it in a current Chrome, Safari, Edge, or Firefox browser.',
      endKicker: '6 · C · 12.011',
      endLine: 'Same atom. Different angle.',
      exportUnsupported: 'Video export is not supported in this browser.'
    },
    zh: {
      title: '灰烬与棱镜',
      subtitle: '同一元素的六次蜕变——从恒星深处的三氦共振，到色散火彩与会呼吸的生命之链。',
      by: '碳 · 第 6 号元素',
      facts: '3 分 00 秒 · WebGL2 实时渲染与声学合成',
      begin: '点燃',
      back: '碳',
      mvtNames: [
        '暗夜里的共振',
        '第一道墨痕',
        '低语的平面',
        '曲率与闭合',
        '重压之下，化作光',
        '生命之链'
      ],
      morphLabels: [
        '三氦汇聚',
        '墨色晕染',
        '层间滑移',
        '曲率成球',
        '压缩与色散',
        '旋轨与呼吸'
      ],
      m1a: '衰老恒星里的三粒火花，只有千万亿分之一秒的刹那能够相遇。',
      m1b: '几乎没有什么能穿过那扇极窄的门。我们所爱的一切，都由这“几乎”所铸成。',
      m2a: '冷却成烟炱后，它学会了啜饮光——洞穴石壁上的焦枝，研入砚池的松烟墨。',
      m2b: '当黑暗第一次被温柔地握在人类手中，记忆便开始了。',
      m3a: '在 120 度角上，它铺展为平坦的蜂巢薄片，轻到一声低语就能将其分开。',
      m3b: '在那些幽暗的平面之间，自由的电子如银水般奔流。',
      m4a: '平坦的世界无法自行闭合。把十二个六边形换成五边形——永远是十二个，不能少一个，也不能多一个——',
      m4b: '几何便迫使平面弯曲着回到圆球。',
      m5a: '把同样的黑尘深压在地底，直到三只手变成四只，稳稳锁在 109.5 度。',
      m5b: '骤然间它不再吞没光——而是教会白光，说出它藏起的所有颜色。',
      m6a: '松开晶格的束缚，却留住四手相牵的拥抱，碳便成了叶、呼吸、突触，以及此刻读着这行字的眼睛。',
      coda: '同一种原子。不同的角度。',
      play: '播放',
      pause: '暂停',
      mute: '静音',
      full: '全屏',
      lens: '晶格透镜',
      explore: '探索晶格',
      exitExplore: '返回影片',
      save: '导出视频',
      stopSave: '停止导出',
      savingNote: '正在录制 1080p 视频流……将完整播放一遍。',
      savedNote: '视频已导出。',
      replay: '再看一遍',
      exploreHint: '拖动以 3D 旋转，滚轮缩放，拖动滑块改变几何形态。',
      morphLabel: '形态变换',
      language: '语言',
      timeline: '影片时间轴',
      movementJump: '跳转至乐章',
      nogl: '本片需要 WebGL 2 实时渲染着色器与分子几何结构。请使用新版 Chrome、Safari、Edge 或 Firefox 打开。',
      endKicker: '6 · C · 12.011',
      endLine: '同一种原子。不同的角度。',
      exportUnsupported: '当前浏览器不支持视频导出。'
    },
    es: {
      title: 'Ceniza y Prisma',
      subtitle: 'Seis transformaciones de un solo elemento: de la resonancia estelar al fuego dispersivo y el aliento vivo.',
      by: 'Carbono · Elemento 6',
      facts: '3 min 00 s · WebGL2 en tiempo real y síntesis acústica',
      begin: 'Encender',
      back: 'Carbono',
      mvtNames: [
        'La resonancia en la oscuridad',
        'El primer trazo',
        'Láminas de un plano que susurra',
        'Curvatura y cierre',
        'Bajo presión, fuego',
        'La cadena viva'
      ],
      morphLabels: [
        'Convergencia',
        'Tinta viva',
        'Deslizamiento',
        'Pliegue esférico',
        'Compresión y fuego',
        'Órbita y aliento'
      ],
      m1a: 'Tres chispas en una estrella envejecida, con una décima de cuadrillonésima de segundo para encontrarse.',
      m1b: 'Casi nada debería haber cruzado esa puerta estrecha. Todo lo que amamos está hecho de ese casi.',
      m2a: 'Enfriado en hollín, aprendió a beber la luz: una rama quemada sobre piedra, humo de pino molido en tinta.',
      m2b: 'La memoria nació el día en que la oscuridad pudo sostenerse suavemente en una mano humana.',
      m3a: 'A 120 grados se tiende en láminas de panal, tan suaves que se separan con un susurro.',
      m3b: 'Entre esos planos oscuros, los electrones libres corren como agua de plata.',
      m4a: 'Un mundo plano no puede cerrarse solo. Cambia doce hexágonos por pentágonos —siempre doce, nunca once, nunca trece—',
      m4b: 'y la geometría obliga a la lámina a curvarse hasta volver a una esfera.',
      m5a: 'Presiona el mismo polvo oscuro bajo la tierra hasta que tres manos se vuelvan cuatro, fijadas a 109,5 grados.',
      m5b: 'De pronto deja de beber la luz y le enseña a la luz blanca cada color que escondía.',
      m6a: 'Suelta el cristal, conserva el abrazo de cuatro manos, y el carbono se vuelve hoja, aliento, sinapsis y el ojo que lee esta línea.',
      coda: 'El mismo átomo. Otro ángulo.',
      play: 'Reproducir',
      pause: 'Pausa',
      mute: 'Silenciar',
      full: 'Pantalla completa',
      lens: 'Lente cristalina',
      explore: 'Explorar red',
      exitExplore: 'Volver a la película',
      save: 'Exportar vídeo',
      stopSave: 'Detener exportación',
      savingNote: 'Grabando en 1080p… se reproduce entera una vez.',
      savedNote: 'Vídeo exportado.',
      replay: 'Ver de nuevo',
      exploreHint: 'Arrastra para orbitar en 3D, usa la rueda para acercar y el deslizador para transformar.',
      morphLabel: 'Transformar',
      language: 'Idioma',
      timeline: 'Línea de tiempo',
      movementJump: 'Ir al movimiento',
      nogl: 'Esta película requiere WebGL 2 para renderizar shaders y geometría molecular. Ábrela en un navegador moderno.',
      endKicker: '6 · C · 12.011',
      endLine: 'El mismo átomo. Otro ángulo.',
      exportUnsupported: 'La exportación de vídeo no es compatible con este navegador.'
    },
    ja: {
      title: '灰とプリズム',
      subtitle: 'ひとつの元素の六つの変容。星の深奥の共鳴から、虹の分散、そして息づく生命の鎖へ。',
      by: '炭素 · 元素番号 6',
      facts: '3分00秒 · リアルタイム WebGL2 と音響合成',
      begin: '灯す',
      back: '炭素',
      mvtNames: [
        '闇の中の共鳴',
        '最初の一筆',
        'ささやく平面の層',
        '曲率と閉包',
        '圧力のもと、光へ',
        '生きる鎖'
      ],
      morphLabels: [
        '三体収束',
        '墨のにじみ',
        '層間すべり',
        '球面への折畳み',
        '圧縮と分光',
        '軌道と呼吸'
      ],
      m1a: '老いた星の中の三つの火花。出会えるのは、千兆分の十分の一秒だけ。',
      m1b: 'その狭い扉をくぐり抜けられるものなど、ほとんどないはずだった。私たちが愛するものはすべて、その「ほとんど」でできている。',
      m2a: '煤へと冷めたとき、それは光を飲むことを覚えた。洞窟の壁に描く焦げた枝、墨へと磨りつぶされる松煙。',
      m2b: '闇を人の手にそっと持てるようになった日、記憶が始まった。',
      m3a: '120度の角度で、それは平らな蜂の巣の層になる。ささやきほどで剥がれるほど柔らかく。',
      m3b: 'その暗い面のあいだを、自由な電子が銀色の水のように流れる。',
      m4a: '平らな世界は自分では閉じられない。十二の六角形を五角形に取り替える――いつも十二。十一でも十三でもなく――',
      m4b: 'すると幾何学が、その面を球へと丸め帰す。',
      m5a: '同じ黒い塵を地の底で押し詰め、三つの手が四つになり、109.5度に結ばれるまで。',
      m5b: 'ふいに光を飲むのをやめ、白い光が隠していたすべての色を教えてやる。',
      m6a: '結晶の束縛を解き、四つの手の抱擁だけを残すと、炭素は葉になり、息になり、シナプスになり、この行を読む目になる。',
      coda: '同じ原子。違う角度。',
      play: '再生',
      pause: '一時停止',
      mute: 'ミュート',
      full: '全画面',
      lens: '格子レンズ',
      explore: '格子を探索',
      exitExplore: '映画に戻る',
      save: '動画を書き出す',
      stopSave: '書き出しを停止',
      savingNote: '1080p で録画中… 最後まで一度再生します。',
      savedNote: '動画を保存しました。',
      replay: 'もう一度見る',
      exploreHint: 'ドラッグで3D回転、スクロールで拡大縮小、スライダーで形態を変えられます。',
      morphLabel: '変形',
      language: '言語',
      timeline: 'タイムライン',
      movementJump: '楽章へ移動',
      nogl: 'この作品は WebGL 2 によるリアルタイム描画が必要です。最新の Chrome、Safari、Edge、Firefox でご覧ください。',
      endKicker: '6 · C · 12.011',
      endLine: '同じ原子。違う角度。',
      exportUnsupported: 'このブラウザでは動画書き出しに対応していません。'
    }
  };

  function pickLanguage() {
    let asked = null;
    try {
      asked = new URLSearchParams(location.search).get('lang');
    } catch (_) { /* ignore */ }
    let kept = null;
    try {
      kept = localStorage.getItem(LANG_KEY);
    } catch (_) { /* private mode */ }
    const langs = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2));
    const own = langs.find((l) => WORDS[l]);
    return [asked, kept, own, 'en'].find((l) => l && WORDS[l]);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function getMovementIndex(t) {
    const idx = Math.floor(Math.max(0, Math.min(LENGTH - 0.001, t)) / MOVEMENT_LEN);
    return Math.max(0, Math.min(5, idx));
  }

  function getActiveCaption(t) {
    for (let i = 0; i < CAPTIONS.length; i++) {
      const c = CAPTIONS[i];
      if (t >= c[0] && t <= c[1]) {
        const fadeIn = Math.min(1, Math.max(0, (t - c[0]) / 0.55));
        const fadeOut = Math.min(1, Math.max(0, (c[1] - t) / 0.85));
        const smooth = (x) => x * x * (3 - 2 * x);
        return { key: c[2], opacity: smooth(fadeIn) * smooth(fadeOut), start: c[0], end: c[1] };
      }
    }
    return null;
  }

  Carbon.Script = {
    BPM,
    BEAT,
    BAR,
    MOVEMENT_LEN,
    LENGTH,
    LANG_KEY,
    MOVEMENTS,
    CAPTIONS,
    WORDS,
    pickLanguage,
    formatTime,
    getMovementIndex,
    getActiveCaption
  };
})(window);
