(function (global) {
  'use strict';

  const STORAGE_KEY = 'cinema-anthology-lang';
  const SUPPORTED = ['en', 'zh', 'es', 'ja'];

  const LANG_LABELS = {
    en: 'English',
    zh: '中文',
    es: 'Español',
    ja: '日本語'
  };

  const UI = {
    en: {
      anthologyBack: '← Anthology',
      floatPip: 'Float PiP',
      dockPanel: 'Dock Panel',
      transcript: 'Transcript',
      exportWebm: 'Export WebM',
      stopSave: 'Stop & Save',
      recordingPrefix: 'Recording WebM…',
      watchFilm: 'Watch the Film',
      resumeFilm: 'Resume Film',
      replayFilm: 'Replay the Film',
      skipToPlayer: 'Skip to cinema player',
      play: 'Play',
      pause: 'Pause',
      prevMovement: 'Previous movement',
      nextMovement: 'Next movement',
      mute: 'Mute soundtrack',
      unmute: 'Unmute soundtrack',
      captions: 'Toggle captions',
      fullscreen: 'Enter fullscreen',
      speed: 'Playback speed',
      jump: 'Jump',
      live: 'LIVE',
      keyLawPrefix: 'Core Principle',
      shortcutsHtml: 'Shortcuts: <kbd>Space</kbd> Play/Pause · <kbd>←</kbd>/<kbd>→</kbd> Movements · <kbd>L</kbd> Logic · <kbd>C</kbd> Captions · <kbd>M</kbd> Mute · <kbd>F</kbd> Fullscreen',
      footerTech: 'Pure HTML5 Canvas 2D + Web Audio API + MediaRecorder · 60 FPS Procedural Cinema',
      stepLabels: {
        LAW: 'LAW', THESIS: 'THESIS', NORM: 'NORM', PRACTICE: 'PRACTICE',
        RULE: 'RULE', STAGE: 'STAGE', CRAFT: 'CRAFT', PRINCIPLE: 'PRINCIPLE'
      },
      kickers: {
        axiom: 'FORMAL AXIOM / LAW',
        invariants: 'COMPUTED INVARIANTS',
        algorithm: 'UNDERLYING ALGORITHM',
        worldviewAxiom: 'WORLDVIEW AXIOM',
        observedState: 'OBSERVED STATE',
        underlyingLogic: 'UNDERLYING LOGIC',
        moralPrinciple: 'MORAL PRINCIPLE',
        moralMetrics: 'MORAL METRICS',
        reasoningTrace: 'REASONING TRACE',
        lifePrinciple: 'LIFE PRINCIPLE',
        vitalRhythms: 'VITAL RHYTHMS',
        practiceKernel: 'PRACTICE KERNEL',
        physicalLaw: 'PHYSICAL LAW',
        observables: 'OBSERVABLES',
        simulationKernel: 'SIMULATION KERNEL',
        acousticLaw: 'ACOUSTIC LAW',
        acousticMetrics: 'ACOUSTIC METRICS',
        synthesisLogic: 'SYNTHESIS LOGIC',
        cognitiveMechanism: 'COGNITIVE MECHANISM',
        modelTelemetry: 'MODEL TELEMETRY',
        computationKernel: 'COMPUTATION KERNEL',
        aestheticPrinciple: 'AESTHETIC PRINCIPLE',
        visualBalance: 'VISUAL BALANCE',
        generativeRule: 'GENERATIVE RULE'
      },
      hub: {
        pageTitle: 'HTML5 Procedural Cinema Anthology — Eight Films',
        kicker: 'HTML5 Procedural Cinema Anthology · 8 Films',
        heading: 'Structure, Reality, Ethics, Life, Cosmos, Sound, Mind & Beauty',
        lead: 'Eight real-time 60 FPS HTML5 films — each with its own procedural Web Audio score, downloadable WebM export, and a synchronized Logic Window revealing the formal machinery beneath every scene.',
        watchCta: 'Watch →',
        footer: 'Zero external dependencies · Pure HTML5 Canvas 2D + Web Audio API + MediaRecorder WebM Export',
        cards: {
          math: { badge: 'I · MATHEMATICS', duration: '10 Movements · 02:30', title: 'The Family of Mathematics', desc: 'Logic, Primes, Abstract & Linear Algebra, Non-Euclidean Geometry, Calculus, Topology, Probability, Chaos, and Category Theory.', logic: 'Logic Kernel' },
          worldview: { badge: 'II · WORLDVIEW', duration: '6 Movements · 02:00', title: 'The Weave of Reality', desc: 'Emergent realism across quantum relations, cosmic complexity peaks, self-organizing life, predictive minds, and epistemic humility.', logic: 'Ontology Kernel' },
          morality: { badge: 'III · MORAL PHILOSOPHY', duration: '6 Movements · 02:00', title: 'The Geometry of Care', desc: 'Sentience, Rawls’s Veil of Ignorance, Duty–Consequence–Virtue, generous cooperation, truthful agency, and the expanding moral circle.', logic: 'Ethical Engine' },
          life: { badge: 'IV · PHILOSOPHY OF LIFE', duration: '6 Movements · 02:00', title: 'The Art of Becoming', desc: 'Presence in the Now, the gift of impermanence, Kintsugi resilience, curiosity and flow, solitude in harmony with love, and passing the lantern.', logic: 'Life Compass' },
          physics: { badge: 'V · PHYSICS & COSMOS', duration: '6 Movements · 02:00', title: 'The Symphony of Forces', desc: 'Noether symmetry, Maxwell’s E⊥B light waves, statistical entropy, Einstein’s curved spacetime, quantum tunneling, and force unification.', logic: 'Physics Kernel' },
          music: { badge: 'VI · MUSIC & HARMONY', duration: '6 Movements · 02:00', title: 'The Architecture of Sound', desc: 'Overtones, Lissajous consonance ratios, Euclidean polyrhythms, Chladni cymatics, polyphonic counterpoint, and harmonic resolution.', logic: 'Harmonic Analyzer' },
          intelligence: { badge: 'VII · MINDS & AI', duration: '6 Movements · 02:00', title: 'The Mirror of Intelligence', desc: 'Hebbian plasticity, symbolic search trees, gradient descent, Transformer Self-Attention, compression as insight, and Human–AI symbiosis.', logic: 'Cognition Monitor' },
          art: { badge: 'VIII · AESTHETICS & ART', duration: '6 Movements · 02:00', title: 'The Grammar of Beauty', desc: 'Golden proportion spirals, 10-fold Girih star rosettes, Renaissance perspective, color chords, Barnsley fractals, and negative space (Ma).', logic: 'Composition Studio' },
          solstice: { badge: 'SIGNATURE · PURE AESTHETIC FILM', duration: '5 Acts · 02:20 · WebGL2', title: 'Solstice of Light', desc: 'An unhurried full-viewport audiovisual poem — liquid gold caustics, aurora silk, a raymarched crystal cathedral, twilight mirror sea, and breathing stillness over a cathedral-reverb felt piano score.', logic: 'Full-Screen WebGL2 Cinema' }
        }
      }
    },

    zh: {
      anthologyBack: '← 影片集',
      floatPip: '悬浮画中画',
      dockPanel: '停靠侧栏',
      transcript: '旁白文稿',
      exportWebm: '导出 WebM',
      stopSave: '停止并保存',
      recordingPrefix: '正在录制 WebM…',
      watchFilm: '观看影片',
      resumeFilm: '继续播放',
      replayFilm: '重新播放',
      skipToPlayer: '跳至播放器',
      play: '播放',
      pause: '暂停',
      prevMovement: '上一乐章',
      nextMovement: '下一乐章',
      mute: '静音',
      unmute: '取消静音',
      captions: '开关字幕',
      fullscreen: '进入全屏',
      speed: '播放速度',
      jump: '跳转',
      live: '实时',
      keyLawPrefix: '核心法则',
      shortcutsHtml: '快捷键：<kbd>Space</kbd> 播放/暂停 · <kbd>←</kbd>/<kbd>→</kbd> 切换乐章 · <kbd>L</kbd> 逻辑窗 · <kbd>C</kbd> 字幕 · <kbd>M</kbd> 静音 · <kbd>F</kbd> 全屏',
      footerTech: '纯 HTML5 Canvas 2D + Web Audio API + MediaRecorder · 60 FPS 程序化影像',
      stepLabels: {
        LAW: '定律', THESIS: '命题', NORM: '准则', PRACTICE: '修行',
        RULE: '规律', STAGE: '阶段', CRAFT: '技法', PRINCIPLE: '原理'
      },
      kickers: {
        axiom: '形式公理 / 定律',
        invariants: '实时计算不变量',
        algorithm: '底层演算法',
        worldviewAxiom: '世界观公理',
        observedState: '观测状态',
        underlyingLogic: '底层逻辑',
        moralPrinciple: '道德原则',
        moralMetrics: '伦理度量',
        reasoningTrace: '推理轨迹',
        lifePrinciple: '人生准则',
        vitalRhythms: '生命节律',
        practiceKernel: '践行核心',
        physicalLaw: '物理定律',
        observables: '物理观测量',
        simulationKernel: '模拟核心',
        acousticLaw: '声学规律',
        acousticMetrics: '声学指标',
        synthesisLogic: '合成逻辑',
        cognitiveMechanism: '认知机制',
        modelTelemetry: '模型遥测',
        computationKernel: '计算核心',
        aestheticPrinciple: '美学原理',
        visualBalance: '视觉平衡',
        generativeRule: '生成规则'
      },
      hub: {
        pageTitle: 'HTML5 程序化影像全集 — 八部哲思与科学短片',
        kicker: 'HTML5 程序化影像全集 · 8 部影片',
        heading: '结构、实在、伦理、人生、宇宙、音乐、心智与美学',
        lead: '八部 60 FPS 实时渲染的纯 HTML5 影像——每部均配有程序化 Web Audio 声景、可下载 WebM 视频导出，以及同步展示底层形式逻辑的独立视窗。',
        watchCta: '观看影片 →',
        footer: '零外部依赖 · 纯 HTML5 Canvas 2D + Web Audio API + MediaRecorder WebM 导出',
        cards: {
          math: { badge: 'I · 数学全景', duration: '10 乐章 · 02:30', title: '数学大家族', desc: '涵盖数理逻辑、素数、抽象与线性代数、非欧几何、微积分、拓扑学、概率论、混沌与范畴论的视觉交响。', logic: '逻辑内核' },
          worldview: { badge: 'II · 世界观', duration: '6 乐章 · 02:00', title: '实在之织', desc: '诠释涌现实在论：量子关系、宇宙复杂度峰值、生命自组织、预测心智、认识论谦逊与自我观照的宇宙。', logic: '本体论内核' },
          morality: { badge: 'III · 道德哲学', duration: '6 乐章 · 02:00', title: '关怀的几何', desc: '多元关怀伦理：感知的份量、罗尔斯无知之幕、义务-后果-德性三角、宽容合作、诚实自主与不断扩展的道德圈。', logic: '伦理引擎' },
          life: { badge: 'IV · 人生哲学', duration: '6 乐章 · 02:00', title: '成为的艺术', desc: '关于好好生活的诗意沉思：澄明当下、无常之礼、金缮韧性、好奇与心流、独处与共鸣、以及传递灯火。', logic: '生命罗盘' },
          physics: { badge: 'V · 物理与宇宙', duration: '6 乐章 · 02:00', title: '自然之力的交响', desc: '诺特定理对称性、麦克斯韦电磁光波、统计熵增、爱因斯坦弯曲时空、量子隧穿与基本作用力的统一地平线。', logic: '物理内核' },
          music: { badge: 'VI · 音乐与和声', duration: '6 乐章 · 02:00', title: '声音的建筑', desc: '泛音列、纯律利萨茹协和图形、欧几里得复节奏、克拉尼声波沙画、多声部对位法与张力回归。', logic: '和声分析仪' },
          intelligence: { badge: 'VII · 心智与人工智能', duration: '6 乐章 · 02:00', title: '智能之镜', desc: '赫布突触可塑性、符号树搜索、梯度下降损失地形、Transformer 自注意力、压缩即理解与人机共生。', logic: '认知监视器' },
          art: { badge: 'VIII · 美学与艺术', duration: '6 乐章 · 02:00', title: '美的文法', desc: '黄金比例螺旋、十重几何星纹镶嵌、文艺复兴透视与明暗、色彩和弦、巴恩斯利分形蕨与东方留白（间）。', logic: '构图工作室' },
          solstice: { badge: '特别献映 · 纯粹美学视听诗', duration: '5 幕 · 02:20 · WebGL2', title: '光之至点', desc: '全屏沉浸式视听诗——流动鎏金焦散、极光游丝、实时光线步进晶殿、暮色镜海与澄明寂静，配以大教堂混响毡音钢琴。', logic: '全屏 WebGL2 纯粹影像' }
        }
      }
    },

    es: {
      anthologyBack: '← Antología',
      floatPip: 'Flotar PiP',
      dockPanel: 'Acoplar Panel',
      transcript: 'Transcripción',
      exportWebm: 'Exportar WebM',
      stopSave: 'Detener y Guardar',
      recordingPrefix: 'Grabando WebM…',
      watchFilm: 'Ver la Película',
      resumeFilm: 'Reanudar',
      replayFilm: 'Volver a Ver',
      skipToPlayer: 'Ir al reproductor',
      play: 'Reproducir',
      pause: 'Pausar',
      prevMovement: 'Movimiento anterior',
      nextMovement: 'Siguiente movimiento',
      mute: 'Silenciar audio',
      unmute: 'Activar audio',
      captions: 'Alternar subtítulos',
      fullscreen: 'Pantalla completa',
      speed: 'Velocidad',
      jump: 'Ir a',
      live: 'VIVO',
      keyLawPrefix: 'Principio clave',
      shortcutsHtml: 'Atajos: <kbd>Space</kbd> Reproducir/Pausar · <kbd>←</kbd>/<kbd>→</kbd> Movimientos · <kbd>L</kbd> Lógica · <kbd>C</kbd> Subtítulos · <kbd>M</kbd> Silencio · <kbd>F</kbd> Pantalla completa',
      footerTech: 'HTML5 Canvas 2D + Web Audio API + MediaRecorder · Cine Procedural a 60 FPS',
      stepLabels: {
        LAW: 'LEY', THESIS: 'TESIS', NORM: 'NORMA', PRACTICE: 'PRÁCTICA',
        RULE: 'REGLA', STAGE: 'ETAPA', CRAFT: 'OFICIO', PRINCIPLE: 'PRINCIPIO'
      },
      kickers: {
        axiom: 'AXIOMA FORMAL / LEY',
        invariants: 'INVARIANTES CALCULADOS',
        algorithm: 'ALGORITMO SUBYACENTE',
        worldviewAxiom: 'AXIOMA DE COSMOVISIÓN',
        observedState: 'ESTADO OBSERVADO',
        underlyingLogic: 'LÓGICA SUBYACENTE',
        moralPrinciple: 'PRINCIPIO MORAL',
        moralMetrics: 'MÉTRICAS MORALES',
        reasoningTrace: 'TRAZA DE RAZONAMIENTO',
        lifePrinciple: 'PRINCIPIO DE VIDA',
        vitalRhythms: 'RITMOS VITALES',
        practiceKernel: 'NÚCLEO DE PRÁCTICA',
        physicalLaw: 'LEY FÍSICA',
        observables: 'OBSERVABLES',
        simulationKernel: 'NÚCLEO DE SIMULACIÓN',
        acousticLaw: 'LEY ACÚSTICA',
        acousticMetrics: 'MÉTRICAS ACÚSTICAS',
        synthesisLogic: 'LÓGICA DE SÍNTESIS',
        cognitiveMechanism: 'MECANISMO COGNITIVO',
        modelTelemetry: 'TELEMETRÍA DEL MODELO',
        computationKernel: 'NÚCLEO COMPUTACIONAL',
        aestheticPrinciple: 'PRINCIPIO ESTÉTICO',
        visualBalance: 'EQUILIBRIO VISUAL',
        generativeRule: 'REGLA GENERATIVA'
      },
      hub: {
        pageTitle: 'Antología de Cine Procedural HTML5 — Ocho Películas',
        kicker: 'Antología de Cine Procedural HTML5 · 8 Películas',
        heading: 'Estructura, Realidad, Ética, Vida, Cosmos, Sonido, Mente y Belleza',
        lead: 'Ocho películas HTML5 en tiempo real a 60 FPS — cada una con banda sonora procedural Web Audio, exportación descargable en WebM y una Ventana Lógica sincronizada.',
        watchCta: 'Ver →',
        footer: 'Sin dependencias externas · HTML5 Canvas 2D + Web Audio API + Exportación WebM',
        cards: {
          math: { badge: 'I · MATEMÁTICAS', duration: '10 Movimientos · 02:30', title: 'La Familia de las Matemáticas', desc: 'Lógica, Primos, Álgebra Abstracta y Lineal, Geometría No Euclidiana, Cálculo, Topología, Probabilidad, Caos y Teoría de Categorías.', logic: 'Núcleo Lógico' },
          worldview: { badge: 'II · COSMOVISIÓN', duration: '6 Movimientos · 02:00', title: 'El Tejido de la Realidad', desc: 'Realismo emergente: relaciones cuánticas, picos de complejidad cósmica, vida autoorganizada, mentes predictivas y humildad epistémica.', logic: 'Núcleo Ontológico' },
          morality: { badge: 'III · FILOSOFÍA MORAL', duration: '6 Movimientos · 02:00', title: 'La Geometría del Cuidado', desc: 'Sintiencia, Velo de la Ignorancia de Rawls, Deber–Consecuencia–Virtud, cooperación generosa, agencia veraz y el círculo moral expansivo.', logic: 'Motor Ético' },
          life: { badge: 'IV · FILOSOFÍA DE VIDA', duration: '6 Movimientos · 02:00', title: 'El Arte de Devenir', desc: 'Presencia en el Ahora, el don de la impermanencia, resiliencia Kintsugi, curiosidad y flujo, soledad en armonía con el amor y pasar la linterna.', logic: 'Brújula Vital' },
          physics: { badge: 'V · FÍSICA Y COSMOS', duration: '6 Movimientos · 02:00', title: 'La Sinfonía de las Fuerzas', desc: 'Simetría de Noether, luz electromagnética E⊥B de Maxwell, entropía estadística, espaciotiempo curvo, túnel cuántico y unificación.', logic: 'Núcleo Físico' },
          music: { badge: 'VI · MÚSICA Y ARMONÍA', duration: '6 Movimientos · 02:00', title: 'La Arquitectura del Sonido', desc: 'Armónicos, consonancia Lissajous, polirritmos euclidianos, cimática de Chladni, contrapunto polifónico y resolución tonal.', logic: 'Analizador Armónico' },
          intelligence: { badge: 'VII · MENTES E IA', duration: '6 Movimientos · 02:00', title: 'El Espejo de la Inteligencia', desc: 'Plasticidad hebbiana, búsqueda simbólica, descenso de gradiente, autoatención Transformer, compresión como comprensión y simbiosis humano-IA.', logic: 'Monitor Cognitivo' },
          art: { badge: 'VIII · ESTÉTICA Y ARTE', duration: '6 Movimientos · 02:00', title: 'La Gramática de la Belleza', desc: 'Espiral áurea, rosetones Girih decagonales, perspectiva renacentista, acordes cromáticos, fractales de Barnsley y espacio negativo (Ma).', logic: 'Estudio Compositivo' },
          solstice: { badge: 'OBRA INSIGNIA · POEMA VISUAL PURO', duration: '5 Actos · 02:20 · WebGL2', title: 'Solsticio de Luz', desc: 'Un poema audiovisual a pantalla completa — cáusticas de oro líquido, seda errante, catedral de cristal por raymarching, mar crepuscular y quietud sobre piano atmosférico.', logic: 'Cine WebGL2 Pantalla Completa' }
        }
      }
    },

    ja: {
      anthologyBack: '← アンソロジー',
      floatPip: 'フローティング PiP',
      dockPanel: 'パネルを固定',
      transcript: 'ナレーション全文',
      exportWebm: 'WebM 書き出し',
      stopSave: '停止して保存',
      recordingPrefix: 'WebM 録画中…',
      watchFilm: '映像を再生',
      resumeFilm: '再生を再開',
      replayFilm: 'もう一度見る',
      skipToPlayer: 'プレーヤーへ移動',
      play: '再生',
      pause: '一時停止',
      prevMovement: '前の楽章',
      nextMovement: '次の楽章',
      mute: 'ミュート',
      unmute: 'ミュート解除',
      captions: '字幕を切替',
      fullscreen: '全画面表示',
      speed: '再生速度',
      jump: '移動',
      live: 'LIVE',
      keyLawPrefix: '核心原理',
      shortcutsHtml: 'ショートカット：<kbd>Space</kbd> 再生/停止 · <kbd>←</kbd>/<kbd>→</kbd> 楽章移動 · <kbd>L</kbd> ロジック窓 · <kbd>C</kbd> 字幕 · <kbd>M</kbd> 消音 · <kbd>F</kbd> 全画面',
      footerTech: '純 HTML5 Canvas 2D + Web Audio API + MediaRecorder · 60 FPS プロシージャル映像',
      stepLabels: {
        LAW: '法則', THESIS: '命題', NORM: '規範', PRACTICE: '実践',
        RULE: '規則', STAGE: '段階', CRAFT: '技法', PRINCIPLE: '原理'
      },
      kickers: {
        axiom: '形式公理 / 法則',
        invariants: 'リアルタイム不変量',
        algorithm: '基底アルゴリズム',
        worldviewAxiom: '世界観の公理',
        observedState: '観測状態',
        underlyingLogic: '基底ロジック',
        moralPrinciple: '倫理原則',
        moralMetrics: '倫理指標',
        reasoningTrace: '推論トレース',
        lifePrinciple: '人生の指針',
        vitalRhythms: '生命リズム',
        practiceKernel: '実践カーネル',
        physicalLaw: '物理法則',
        observables: '物理観測量',
        simulationKernel: 'シミュレーション核',
        acousticLaw: '音響法則',
        acousticMetrics: '音響指標',
        synthesisLogic: '合成ロジック',
        cognitiveMechanism: '認知メカニズム',
        modelTelemetry: 'モデル計測値',
        computationKernel: '計算カーネル',
        aestheticPrinciple: '美学原理',
        visualBalance: '視覚バランス',
        generativeRule: '生成ルール'
      },
      hub: {
        pageTitle: 'HTML5 プロシージャル映像アンソロジー — 全8作品',
        kicker: 'HTML5 プロシージャル映像アンソロジー · 全 8 作品',
        heading: '構造・実在・倫理・人生・宇宙・音楽・知性・美',
        lead: '純粋な HTML5 で 60 FPS リアルタイム描画される 8 本の映像作品。各作品に生成 Web Audio 音響、WebM 動画書き出し、そして背後にある論理を可視化する専用ウィンドウを備えています。',
        watchCta: '視聴する →',
        footer: '外部依存ゼロ · HTML5 Canvas 2D + Web Audio API + MediaRecorder WebM 書き出し',
        cards: {
          math: { badge: 'I · 数学の全体像', duration: '10 楽章 · 02:30', title: '数学の大家族', desc: '論理学・素数・抽象/線形代数・非ユークリッド幾何・微積分・位相幾何・確率・カオス・圏論を巡る視覚交響曲。', logic: 'ロジック核' },
          worldview: { badge: 'II · 世界観', duration: '6 楽章 · 02:00', title: '実在の織り目', desc: '創発的実在論：量子関係・宇宙の複雑性ピーク・生命の自己組織化・予測する心・認識論的謙虚さと自己観照する宇宙。', logic: '存在論カーネル' },
          morality: { badge: 'III · 道徳哲学', duration: '6 楽章 · 02:00', title: 'ケアの幾何学', desc: '感覚の重み、ロールズの無知のヴェール、義務・結果・徳の均衡、寛容な協力、誠実な自律、広がり続ける道徳の輪。', logic: '倫理エンジン' },
          life: { badge: 'IV · 人生哲学', duration: '6 楽章 · 02:00', title: '生成の芸術', desc: '「いま」への気づき、無常の贈り物、金継ぎの回復力、好奇心とフロー、孤独と共鳴の呼吸、そして灯火を次へ渡すこと。', logic: 'ライフコンパス' },
          physics: { badge: 'V · 物理学と宇宙', duration: '6 楽章 · 02:00', title: '自然力の交響曲', desc: 'ネーターの対称性、マクスウェルの直交電磁波、統計エントロピー、曲がる時空、量子トンネル効果、力の統一地平。', logic: '物理カーネル' },
          music: { badge: 'VI · 音楽と調和', duration: '6 楽章 · 02:00', title: '音の建築学', desc: '倍音列、純正律リサージュ協和図形、ユークリッド・ポリリズム、クラドニ図形、対位法、そして緊張と解決。', logic: 'ハーモニー解析' },
          intelligence: { badge: 'VII · 知性とAI', duration: '6 楽章 · 02:00', title: '知性の鏡', desc: 'ヘッブ可塑性、記号探索木、勾配降下の損失地形、Transformer の自己注意、圧縮と理解、人間とAIの共生。', logic: '認知モニター' },
          art: { badge: 'VIII · 美学と芸術', duration: '6 楽章 · 02:00', title: '美の文法', desc: '黄金比螺旋、10回対称ギリー星紋、ルネサンス遠近法、色彩和音、バーンズリーのシダ、そして「間（余白）」の美学。', logic: '構図スタジオ' },
          solstice: { badge: '特別作品 · 純粋美学の視聴覚詩', duration: '5 幕 · 02:20 · WebGL2', title: '光の至点', desc: '全画面没入の視聴覚詩――溶ける黄金の集光模様、たゆたう絹糸、レイマーチングの結晶聖堂、黄昏の鏡海、静寂を大聖堂リバーブのピアノと共に。', logic: '全画面 WebGL2 シネマ' }
        }
      }
    }
  };

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('lang');
      if (q && SUPPORTED.includes(q)) {
        try { localStorage.setItem(STORAGE_KEY, q); } catch (_) {}
        return q;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return 'en'; // English as default
  }

  const FILM_DATA = {};
  const listeners = [];
  let currentLang = detectInitialLang();

  function registerFilms(map) {
    Object.assign(FILM_DATA, map);
  }

  function getLang() {
    return currentLang;
  }

  function getUI(lang) {
    return UI[lang || currentLang] || UI.en;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang) || lang === currentLang) return;
    currentLang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    listeners.forEach((fn) => {
      try { fn(lang); } catch (e) { console.error(e); }
    });
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function getFilmMeta(filmId, lang) {
    const l = lang || currentLang;
    const f = FILM_DATA[filmId];
    if (!f || !f[l]) return null;
    return f[l];
  }

  function getLocalizedChapter(filmId, baseChapter, index, lang) {
    const l = lang || currentLang;
    if (l === 'en') return baseChapter;
    const f = FILM_DATA[filmId];
    const loc = f && f[l] && f[l].chapters && f[l].chapters[index];
    if (!loc) return baseChapter;

    // Preserve exact timestamps from baseChapter.captions while replacing text
    const localizedCaptions = baseChapter.captions.map((entry, ci) => [
      entry[0],
      entry[1],
      (loc.captions && loc.captions[ci]) ? loc.captions[ci] : entry[2]
    ]);

    return Object.assign({}, baseChapter, {
      shortTitle: loc.shortTitle || baseChapter.shortTitle,
      title: loc.title || baseChapter.title,
      era: loc.era || baseChapter.era,
      diagramTitle: loc.diagramTitle || baseChapter.diagramTitle,
      explanations: loc.explanations || baseChapter.explanations,
      captions: localizedCaptions
    });
  }

  function mountLanguageSwitcher(containerSelector) {
    const host = document.querySelector(containerSelector || '.header-actions');
    if (!host || document.getElementById('lang-select')) return null;

    const select = document.createElement('select');
    select.id = 'lang-select';
    select.className = 'ctrl-select lang-select';
    select.setAttribute('aria-label', 'Language');
    SUPPORTED.forEach((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = LANG_LABELS[code];
      if (code === currentLang) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', (e) => setLang(e.target.value));
    host.appendChild(select);

    onChange((lang) => {
      if (select.value !== lang) select.value = lang;
    });
    return select;
  }

  function applyCommonFilmChrome(filmId, isFloating, isPlaying, isEnded, isRecording) {
    const ui = getUI();
    const meta = getFilmMeta(filmId);
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : currentLang;

    const skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = ui.skipToPlayer;

    const back = document.querySelector('.header-actions a.pill-btn');
    if (back) back.textContent = ui.anthologyBack;

    const h1 = document.querySelector('.brand-text h1');
    const sub = document.querySelector('.brand-subtitle');
    const logicTitle = document.querySelector('.logic-title');
    const logicToggleSpan = document.querySelector('#btn-toggle-logic span:last-child');
    const heroSub = document.querySelector('.hero-play-sub');
    const transcriptTitle = document.getElementById('transcript-title');

    if (meta) {
      if (meta.pageTitle) document.title = meta.pageTitle;
      if (h1 && meta.title) h1.textContent = meta.title;
      if (sub && meta.subtitle) sub.textContent = meta.subtitle;
      if (logicTitle && meta.logicTitle) logicTitle.textContent = meta.logicTitle;
      if (logicToggleSpan && meta.logicTitle) logicToggleSpan.textContent = meta.logicTitle;
      if (heroSub && meta.heroSub) heroSub.textContent = meta.heroSub;
      if (transcriptTitle && meta.transcriptTitle) transcriptTitle.textContent = meta.transcriptTitle;
    }

    const dockSpan = document.querySelector('#btn-dock-mode span');
    if (dockSpan) dockSpan.textContent = isFloating ? ui.dockPanel : ui.floatPip;

    const transSpan = document.querySelector('#btn-transcript span');
    if (transSpan) transSpan.textContent = ui.transcript;

    const recLabel = document.getElementById('record-label');
    if (recLabel) recLabel.textContent = isRecording ? ui.stopSave : ui.exportWebm;

    const heroTitle = document.querySelector('.hero-play-title');
    if (heroTitle) {
      heroTitle.textContent = isEnded ? ui.replayFilm : (isPlaying ? ui.resumeFilm : ui.watchFilm);
    }

    const livePill = document.querySelector('.logic-live-pill');
    if (livePill) livePill.textContent = ui.live;

    // Update logic card kickers via data-i18n-kicker if present, or by card index
    const cards = document.querySelectorAll('.logic-body .logic-card');
    if (cards.length >= 4 && meta && meta.kickerKeys) {
      const k0 = cards[0].querySelector('.logic-kicker');
      const k2 = cards[2].querySelector('.logic-kicker');
      const k3 = cards[3].querySelector('.logic-kicker');
      if (k0 && ui.kickers[meta.kickerKeys[0]]) k0.textContent = ui.kickers[meta.kickerKeys[0]];
      if (k2 && ui.kickers[meta.kickerKeys[1]]) k2.textContent = ui.kickers[meta.kickerKeys[1]];
      if (k3 && ui.kickers[meta.kickerKeys[2]]) k3.textContent = ui.kickers[meta.kickerKeys[2]];
    }

    const footerP = document.querySelectorAll('.app-footer p');
    if (footerP[0]) footerP[0].innerHTML = ui.shortcutsHtml;
    if (footerP[1]) footerP[1].textContent = ui.footerTech;
  }

  global.CinemaI18n = {
    SUPPORTED,
    LANG_LABELS,
    registerFilms,
    getLang,
    setLang,
    getUI,
    getFilmMeta,
    getLocalizedChapter,
    onChange,
    mountLanguageSwitcher,
    applyCommonFilmChrome
  };
})(window);
