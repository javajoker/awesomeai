(function (global) {
  'use strict';

  const K_PHYS = ['physicalLaw', 'observables', 'simulationKernel'];
  const K_MUSIC = ['acousticLaw', 'acousticMetrics', 'synthesisLogic'];
  const K_AI = ['cognitiveMechanism', 'modelTelemetry', 'computationKernel'];
  const K_ART = ['aestheticPrinciple', 'visualBalance', 'generativeRule'];

  global.CinemaI18n.registerFilms({
    // =========================================================================
    // V. PHYSICS & COSMOS
    // =========================================================================
    physics: {
      en: {
        kickerKeys: K_PHYS,
        pageTitle: 'The Symphony of Forces — Physics & Cosmos in HTML5',
        title: 'The Symphony of Forces',
        subtitle: 'Physics & The Cosmos — Symmetry, Light, Time & Quantum Fields',
        logicTitle: 'Physics Kernel',
        heroSub: '6 Movements · 02:00 · Physics & Physics Kernel',
        transcriptTitle: 'The Symphony of Forces — Full Narration'
      },
      zh: {
        kickerKeys: K_PHYS,
        pageTitle: '自然之力的交响 — HTML5 物理与宇宙影像',
        title: '自然之力的交响',
        subtitle: '对称、光波、时间与量子场的六乐章宇宙诗篇',
        logicTitle: '物理内核',
        heroSub: '6 乐章 · 02:00 · 物理学与物理内核',
        transcriptTitle: '自然之力的交响 — 完整旁白',
        chapters: [
          {
            shortTitle: '对称与作用量', title: '对称性与守恒律', era: '诺特定理 · 最小作用量 · 动量守恒', diagramTitle: '相空间 (q, p) 守恒轨道',
            captions: ['自然偏爱极致的简洁：每一颗飞掠的彗星与飘落的树叶，都沿着作用量取极值的轨迹前行。', '艾米·诺特证明了物理学最深邃的秘密：每一种连续对称性，都必然孕育一条守恒定律。', '时间平移对称守恒能量，空间平移对称守恒动量，旋转对称则守护着角动量。'],
            explanations: ['自然并非机械地一步步推动物体，而是令整条路径的作用量取驻值 δS = 0。', '因为物理规律昨日与今日相同，宇宙的总能量便不会凭空消逝。', '开普勒“相等时间扫过相等面积”正是旋转对称导出的角动量守恒。']
          },
          {
            shortTitle: '光与电磁场', title: '电磁统一与光之舞', era: '麦克斯韦 · E ⊥ B · 光速 c', diagramTitle: '电场 E 与磁场 B 同相波形',
            captions: ['电与磁曾被视作彼此陌生的奇观，直到麦克斯韦发现它们永恒相拥的共舞。', '变化的电场卷起磁场，变化的磁场又催生出新的电场。', '二者在真空中相互支撑、携手疾驰，以宇宙间恒定不变的速度前行——光速 c。'],
            explanations: ['麦克斯韦方程组揭示：可见光、无线电波与 X 射线同属电磁波家族。', '电场 E 与磁场 B 彼此垂直，且同时垂直于光的传播方向。', '光无需以太媒介——电磁场本身便充盈整片空间。']
          },
          {
            shortTitle: '热与熵增', title: '热力学与统计时间', era: '玻尔兹曼 · 扩散 · 时间之箭', diagramTitle: '麦克斯韦-玻尔兹曼速率分布',
            captions: ['微观粒子的碰撞在时间上完全可逆——然而奶精融入咖啡后，却从未自动退回分离。', '玻尔兹曼道破玄机：分子混合均匀的微观排列数，比整齐分离多出天文量级。', '熵 S = k ln Ω 丈量着这些隐藏微观态的对数，为宇宙刻下不可逆的时间之箭。'],
            explanations: ['热量并非流动的液体，而是万亿原子永不停歇的动能热颤。', '热平衡不过是统计概率压倒性最高的宏观状态。', '统计力学在微观随机与宏观确定之间架起了桥梁。']
          },
          {
            shortTitle: '弯曲时空', title: '相对论与弯曲时空', era: '爱因斯坦 · 测地线 · 引力透镜', diagramTitle: '引力势阱 φ(r) 截面',
            captions: ['爱因斯坦打破绝对空间与绝对时间，将二者编织成一整块弹性织物：时空。', '物质告诉时空如何弯曲，弯曲的时空则指引行星乃至星光如何前行。', '在大质量恒星与黑洞近旁，星光弯折成爱因斯坦环，时钟的滴答也真实变缓。'],
            explanations: ['引力并非跨越虚空的无形拉绳，而是物体沿弯曲几何的自由落体。', '引力势阱越深，时间流逝越慢（GPS 卫星每天都必须校正这一效应）。', '即便静止质量为零的光子，也会沿着弯曲时空的类光测地线偏折。']
          },
          {
            shortTitle: '量子波包', title: '量子叠加与不确定性', era: '薛定谔 · 量子隧穿 · 海森堡', diagramTitle: '海森堡权衡边界 Δx · Δp ≥ ℏ/2',
            captions: ['放大至电子尺度，坚硬的台球消融为闪烁着复相位的概率波包。', '将位置展宽 Δx 压得越窄，动量分布 Δp 便必然展得越宽——这便是海森堡界限。', '面对经典力学无法翻越的高墙，仍有部分量子波函数悄然隧穿至势垒彼岸。'],
            explanations: ['量子粒子兼具振幅与复相位，模平方 |ψ|² 给出被探测的概率密度。', '不确定性并非测量笨拙，而是位置与波长之间天然的傅里叶对偶。', '量子隧穿既点燃了太阳内部的核聚变，也撑起了现代半导体芯片。']
          },
          {
            shortTitle: '四力统一', title: '物理学的统一地平线', era: '引力 · 电磁 · 强力 · 弱力 · 量子引力', diagramTitle: '耦合常数随能标跑动 αᵢ(E)',
            captions: ['从质子深处的夸克到碰撞的星系，万物运行皆源自四种基本相互作用。', '在极高能量标度下，电磁力、弱力与强力的耦合强度渐趋汇聚向同一对称。', '将量子场论与爱因斯坦的弯曲时空融为一体，仍是物理学最壮丽的未竟交响。'],
            explanations: ['规范对称性精确规定了光子、胶子与 W/Z 玻色子如何传递作用力。', '耦合常数随能标跑动，暗示普朗克尺度附近或许藏着更深层的统一。', '物理学每回答一个问题，便展开一片更浩瀚的未知苍穹。']
          }
        ]
      },
      es: {
        kickerKeys: K_PHYS,
        pageTitle: 'La Sinfonía de las Fuerzas — Física y Cosmos en HTML5',
        title: 'La Sinfonía de las Fuerzas',
        subtitle: 'Física y Cosmos — Simetría, Luz, Tiempo y Campos Cuánticos',
        logicTitle: 'Núcleo Físico',
        heroSub: '6 Movimientos · 02:00 · Física y Núcleo Físico',
        transcriptTitle: 'La Sinfonía de las Fuerzas — Narración Completa',
        chapters: [
          {
            shortTitle: 'Simetría y Acción', title: 'Simetría y Conservación', era: 'Noether · Acción Mínima · Momento', diagramTitle: 'ÓRBITA CONSERVADA EN ESPACIO DE FASES',
            captions: ['La naturaleza economiza el movimiento: cada cometa y cada hoja traza el camino de acción estacionaria, δS = 0.', 'Emmy Noether demostró el secreto más hondo de la física: toda simetría continua engendra una ley de conservación.', 'La simetría temporal conserva la energía; la espacial, el momento; y la rotacional, el giro.'],
            explanations: ['En vez de empujar instante a instante, la naturaleza elige trayectorias donde la acción es estacionaria.', 'Como las leyes físicas no cambian de hoy a mañana, la energía total se conserva.', 'Las áreas iguales de Kepler nacen de la conservación del momento angular.']
          },
          {
            shortTitle: 'Luz y Campos', title: 'Electromagnetismo y Luz', era: 'Maxwell · E ⊥ B · Velocidad c', diagramTitle: 'FASE ELÉCTRICA E vs MAGNÉTICA B',
            captions: ['Electricidad y magnetismo parecían fenómenos distintos hasta que Maxwell reveló su danza eterna.', 'Un campo eléctrico cambiante enrolla un campo magnético, que a su vez engendra un nuevo campo eléctrico.', 'Sosteniéndose en el vacío, saltan adelante a una velocidad invariante: la velocidad de la luz, c.'],
            explanations: ['Las ecuaciones de Maxwell unificaron luz visible, radio y rayos X como ondas electromagnéticas.', 'Los campos E y B oscilan perpendiculares entre sí y a la dirección de viaje.', 'La luz no necesita medio material: el propio campo electromagnético llena el espacio.']
          },
          {
            shortTitle: 'Calor y Entropía', title: 'Termodinámica y Tiempo Estadístico', era: 'Boltzmann · Difusión · Flecha del Tiempo', diagramTitle: 'DISTRIBUCIÓN DE MAXWELL–BOLTZMANN',
            captions: ['Los choques microscópicos son reversibles, pero la crema en el café jamás vuelve a separarse.', 'Boltzmann explicó por qué: existen astronómicamente más formas de estar mezclado que separado.', 'La entropía S = k ln Ω cuenta esos microestados ocultos, dando al universo su flecha temporal.'],
            explanations: ['El calor no es un fluido, sino la agitación cinética incesante de billones de átomos.', 'El equilibrio es simplemente el macroestado abrumadoramente más probable.', 'La termodinámica une el azar microscópico con la certeza macroscópica.']
          },
          {
            shortTitle: 'Espaciotiempo Curvo', title: 'Relatividad y Espaciotiempo Curvo', era: 'Einstein · Geodésicas · Lente Gravitatoria', diagramTitle: 'POZO DE POTENCIAL GRAVITATORIO φ(r)',
            captions: ['Einstein derribó el espacio y el tiempo absolutos, tejiéndolos en una tela elástica: el espaciotiempo.', 'La materia dice al espaciotiempo cómo curvarse; el espaciotiempo curvo guía planetas y luz estelar.', 'Cerca de grandes masas, la luz se dobla en anillos de Einstein y los relojes laten más despacio.'],
            explanations: ['La gravedad no es una cuerda invisible, sino caída libre a lo largo de geometría curva.', 'El tiempo transcurre más lento en lo hondo de un pozo gravitatorio.', 'Incluso fotones sin masa siguen geodésicas curvas alrededor de galaxias.']
          },
          {
            shortTitle: 'Ondas Cuánticas', title: 'Superposición e Incertidumbre Cuántica', era: 'Schrödinger · Túnel · Heisenberg', diagramTitle: 'LÍMITE DE HEISENBERG Δx · Δp ≥ ℏ/2',
            captions: ['Al bajar a la escala del electrón, las esferas sólidas se disuelven en ondas complejas de probabilidad.', 'Comprime la posición Δx y el momento Δp inevitablemente se ensancha: la cota de Heisenberg.', 'Ante una barrera infranqueable clásicamente, parte de la onda logra atravesarla por efecto túnel.'],
            explanations: ['Una partícula cuántica posee amplitud y fase; |ψ|² da su densidad de probabilidad.', 'La incertidumbre nace de la dualidad ondulatoria entre posición y longitud de onda.', 'El efecto túnel hace posible la fusión solar y los semiconductores modernos.']
          },
          {
            shortTitle: 'Cuatro Fuerzas', title: 'El Gran Horizonte de la Física', era: 'Gravedad · EM · Fuerte · Débil', diagramTitle: 'CONSTANTES DE ACOPLAMIENTO αᵢ(E)',
            captions: ['Desde quarks hasta galaxias en colisión, todo fenómeno físico brota de cuatro interacciones fundamentales.', 'A altísimas energías, las fuerzas electromagnética, débil y fuerte convergen hacia una sola simetría.', 'Tejer los campos cuánticos con el espaciotiempo curvo sigue siendo la sinfonía inacabada de la física.'],
            explanations: ['Las simetrías de gauge dictan cómo fotones, gluones y bosones W/Z transmiten fuerzas.', 'Las constantes de acoplamiento corren con la energía insinuando unificación.', 'Cada respuesta en física abre un cosmos aún más vasto de preguntas.']
          }
        ]
      },
      ja: {
        kickerKeys: K_PHYS,
        pageTitle: '自然力の交響曲 — HTML5 物理学と宇宙映像',
        title: '自然力の交響曲',
        subtitle: '対称性・光・時間・量子場を巡る六楽章の物理叙事詩',
        logicTitle: '物理カーネル',
        heroSub: '6 楽章 · 02:00 · 物理学と物理カーネル',
        transcriptTitle: '自然力の交響曲 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '対称性と作用', title: '対称性と保存則', era: 'ネーター · 最小作用 · 保存量', diagramTitle: '位相空間 (q, p) の保存軌道',
            captions: ['自然は運動を極限まで簡潔に選ぶ――彗星も落ち葉も作用が停留する軌道 δS = 0 をたどる。', 'エミー・ネーターは物理学最深の秘密を証明した。連続的な対称性は必ず保存則を生む。', '時間の対称性がエネルギーを、空間の対称性が運動量を、回転の対称性が角運動量を守る。'],
            explanations: ['自然は一歩ずつ押すのではなく、軌道全体の作用 S が停留する経路を選ぶ。', '昨日と今日で物理法則が変わらないからこそ、エネルギー総量は失われない。', 'ケプラーの面積速度一定の法則は、回転対称性が生む角運動量保存の表れだ。']
          },
          {
            shortTitle: '光と電磁場', title: '電磁気学と光の舞い', era: 'マクスウェル · E ⊥ B · 光速 c', diagramTitle: '電場 E と磁場 B の同位相波',
            captions: ['電気と磁気は別々の現象と思われていた――マクスウェルが両者の永遠の舞踏を見抜くまでは。', '変化する電場が磁場を渦巻き、変化する磁場が新たな電場を生み出す。', '真空の中で互いを支え合い、宇宙唯一の不変速度――光速 c へと駆け抜ける。'],
            explanations: ['マクスウェル方程式は可視光・電波・X線が同じ電磁波であることを明かした。', '電場 E と磁場 B は互いに直交し、進行方向にも垂直に振動する。', '光に媒質は不要であり、電磁場そのものが空間を満たしている。']
          },
          {
            shortTitle: '熱とエントロピー', title: '熱力学と統計的時間', era: 'ボルツマン · 拡散 · 時間の矢', diagramTitle: 'マクスウェル＝ボルツマン速度分布',
            captions: ['ミクロの衝突は時間を逆回ししても成り立つ――だが混ざったミルクは二度と分離しない。', 'ボルツマンはその理由を説いた。混ざる微視状態の数は、分かれた状態より天文学的に多いのだ。', 'エントロピー S = k ln Ω が隠れた状態数を数え、宇宙に不可逆な時間の矢を刻む。'],
            explanations: ['熱とは流体ではなく、無数の原子が絶えず揺れ動く運動エネルギーである。', '熱平衡とは、統計的に圧倒的多数を占める最も起こりやすい状態にすぎない。', '統計力学はミクロの偶然とマクロの確実性を一本の橋で結ぶ。']
          },
          {
            shortTitle: '曲がる時空', title: '相対性理論と曲がる時空', era: 'アインシュタイン · 測地線 · 重力レンズ', diagramTitle: '重力ポテンシャル井戸 φ(r)',
            captions: ['アインシュタインは絶対空間と絶対時間を解き放ち、伸縮する一つの織物「時空」へと統合した。', '物質が時空の曲がり方を決め、曲がった時空が惑星や星明かりの進路を導く。', '大質量天体のそばでは光さえレンズのように曲がり、時計の刻みも確かに緩やかになる。'],
            explanations: ['重力は目に見えない糸ではなく、曲がった幾何学に沿う自由落下である。', '重力井戸の底ほど時間は遅く流れる（GPS衛星も毎日補正している）。', '質量ゼロの光子でさえ、銀河の周囲の曲がった測地線に沿って進路を変える。']
          },
          {
            shortTitle: '量子波束', title: '量子重ね合わせと不確定性', era: 'シュレーディンガー · トンネル効果 · ハイゼンベルク', diagramTitle: 'ハイゼンベルク不確定性 Δx·Δp ≥ ℏ/2',
            captions: ['電子のスケールへ降りれば、硬い粒は複素位相を帯びて揺らぐ確率の波へと溶ける。', '位置の幅 Δx を狭めるほど運動量 Δp は必ず広がる――それがハイゼンベルクの限界だ。', '古典的には越えられない障壁の前でも、量子の波の一部は壁をすり抜けて向こう側へ現れる。'],
            explanations: ['量子状態は振幅と位相を持ち、|ψ|² が粒子を見出す確率密度を与える。', '不確定性は測定の不備ではなく、位置と波長のフーリエ双対性に根ざす。', '量子トンネル効果は太陽の核融合と現代の半導体を支えている。']
          },
          {
            shortTitle: '四つの力の統一', title: '物理学の統一地平', era: '重力 · 電磁気 · 強い力 · 弱い力', diagramTitle: '結合定数のエネルギー変化 αᵢ(E)',
            captions: ['クォークから衝突する銀河まで、すべての物理現象は四つの基本相互作用から紡がれる。', '超高エネルギーでは電磁気力・弱い力・強い力の結合定数が一つの対称性へと歩み寄る。', '量子場理論と曲がる時空を一つの調和へ織り上げること――それが物理学の壮大な未完の交響曲だ。'],
            explanations: ['ゲージ対称性が光子・グルーオン・W/Zボソンによる力の媒介を規定する。', '結合定数がエネルギーで変化する現象は、プランク領域での統一を示唆する。', '物理学の答えはいつも、さらに広大な未知の宇宙への扉を開く。']
          }
        ]
      }
    },

    // =========================================================================
    // VI. MUSIC & HARMONY
    // =========================================================================
    music: {
      en: {
        kickerKeys: K_MUSIC,
        pageTitle: 'The Architecture of Sound — Music & Harmony in HTML5',
        title: 'The Architecture of Sound',
        subtitle: 'Music, Overtones, Cymatics & Counterpoint in Six Movements',
        logicTitle: 'Harmonic Analyzer',
        heroSub: '6 Movements · 02:00 · Acoustics & Harmonic Analyzer',
        transcriptTitle: 'The Architecture of Sound — Full Narration'
      },
      zh: {
        kickerKeys: K_MUSIC,
        pageTitle: '声音的建筑 — HTML5 音乐与和声影像',
        title: '声音的建筑',
        subtitle: '泛音、共振、复节奏与对位法的六乐章声景',
        logicTitle: '和声分析仪',
        heroSub: '6 乐章 · 02:00 · 声学与和声分析仪',
        transcriptTitle: '声音的建筑 — 完整旁白',
        chapters: [
          {
            shortTitle: '泛音列', title: '振动的琴弦与泛音列', era: '毕达哥拉斯 · 驻波 · 音色', diagramTitle: '泛音振幅频谱',
            captions: ['拨动一根琴弦，它绝不止发出单一音高——它同时以二分、三分、四分的长度共鸣歌唱。', '正是这串整数倍的泛音阶梯，赋予小提琴温暖、钟声清越以及人声的灵魂。', '隐藏在每一个孤立音符内部的，正是整个大三和弦的种子：1 : 2 : 3 : 4 : 5。'],
            explanations: ['琴弦两端固定，只允许半波长整除弦长的驻波持续存在。', '前五个谐波天然孕育了八度、纯五度与纯大三度。', '不同乐器即便奏同一音高仍各具风姿，正因其泛音权重配方各异。']
          },
          {
            shortTitle: '协和比例', title: '协和音程的几何', era: '纯律 · 利萨茹图形 · 纯粹音程', diagramTitle: '五度圈音程轮盘',
            captions: ['为何有些双音融洽如水乳交融，另一些却迸发紧张的电火花？', '将两个频率垂直绘制，2:1、3:2、4:3、5:4 等简单整数比便绽放成澄澈封闭的发光结。', '人类的双耳原是隐秘的数学家，天生沉醉于波峰整齐咬合的相位和谐。'],
            explanations: ['小整数频率比共享大量重合泛音，极大减少了刺耳的拍频摩擦。', '协和音程绘出明快简洁的利萨茹闭环，复杂比例则交错缠绕。', '十二个纯五度相叠几乎却未完全回到八度——这便是毕达哥拉斯音差。']
          },
          {
            shortTitle: '欧几里得节奏', title: '欧几里得复节奏与时间', era: '律动 · 多边形 · 交错周期', diagramTitle: '复节奏相位轮 (3 : 4 : 5)',
            captions: ['和声是加速成音高的节奏；节奏是放慢至足以起舞的和声。', '在同一旋转节拍中内接正三角、正方形与五边形——三拍对抗四拍对抗五拍。', '欧几里得算法将击打尽可能均匀铺开，自然生成遍布人类各大文明的经典律动。'],
            explanations: ['西非、古巴、巴尔干与印度传统节奏均暗合欧几里得均匀分布。', '多重周期并行织就迷人张力，直到最小公倍数步上全体重逢于重拍。', '把 3:2 复节奏加速至每秒 20 拍以上，人耳听到的便是一记纯五度和声！']
          },
          {
            shortTitle: '克拉尼声波画', title: '克拉尼声波沙画——凝固的音乐', era: '二维共振 · 节线构图 · 驻波板', diagramTitle: '本征模态 (n, m) 晶格',
            captions: ['拉弓轻擦撒满细沙的金属板，无形的声音瞬间显露出二维几何建筑。', '剧烈震颤处的沙粒纷纷跃离，最终静静汇聚于振幅为零的发光节线之上。', '随着频率升高，图形骤然跃迁为愈发精微繁复的对称花纹——克拉尼本征模态。'],
            explanations: ['克拉尼图案正是二维亥姆霍兹波动方程在振动平板上的精确本征解。', '细沙严格停留在波形振幅恒等于零的静谧节脊。', '更高频率对应更高阶、更精巧的几何曼陀罗。']
          },
          {
            shortTitle: '对位法', title: '对位法与鲜活复调', era: '巴赫 · 卡农 · 独立声部', diagramTitle: '反向进行与声部间距',
            captions: ['在对位法中，多条旋律如平等的灵魂彼此对话，每一声部都在讲述完整故事。', '一声部昂扬上行，另一声部便以反向回应，或经延时、倒影在卡农中遥相呼应。', '正如一场动人的交谈，复调证明独立个性与整体和谐可以彼此成全。'],
            explanations: ['对位法兼顾横向旋律的独立流淌与纵向和声的悦耳交织。', '巴赫将卡农与赋格升华为声音的几何——平移、镜像并延展主题。', '各声部清晰可辨，同时令整体织体熠熠生辉。']
          },
          {
            shortTitle: '张力与归宿', title: '张力、渴望与回归', era: '三全音 · 终止式 · 归家', diagramTitle: '和声张力 → 解决曲线',
            captions: ['永恒不变的协和终将归于沉寂——音乐之所以拨动心弦，正因它敢于倾身走向张力与渴望。', '属七和弦携着三全音的引力不安牵引，渴盼着回到主和弦的宁静港湾。', '当不协和的浪涌终于落定在温暖的大七和弦中，物理学便升华为纯粹的人类情感。'],
            explanations: ['属七和弦内的三全音天然渴望以半音向主音与三音收束解决。', '音乐的情感弧线映照着故事的起承转合：启程、动荡与归家。', '声音把看不见的空气起伏，化作跨越时空的共享记忆。']
          }
        ]
      },
      es: {
        kickerKeys: K_MUSIC,
        pageTitle: 'La Arquitectura del Sonido — Música y Armonía en HTML5',
        title: 'La Arquitectura del Sonido',
        subtitle: 'Música, Armónicos, Cimática y Contrapunto en Seis Movimientos',
        logicTitle: 'Analizador Armónico',
        heroSub: '6 Movimientos · 02:00 · Acústica y Analizador Armónico',
        transcriptTitle: 'La Arquitectura del Sonido — Narración Completa',
        chapters: [
          {
            shortTitle: 'Serie Armónica', title: 'La Cuerda Vibrante y los Armónicos', era: 'Pitágoras · Ondas Estacionarias · Timbre', diagramTitle: 'ESPECTRO DE AMPLITUD ARMÓNICA',
            captions: ['Pulsa una sola cuerda y nunca canta una sola nota: vibra a la vez en mitades, tercios y cuartos.', 'Esta escalera entera de armónicos da su calidez al violín, su brillo a la campana y alma a la voz.', 'Oculta dentro de una sola nota duerme la semilla del acorde mayor entero: 1 : 2 : 3 : 4 : 5.'],
            explanations: ['Los extremos fijos solo admiten ondas estacionarias que dividen la cuerda exactamente.', 'Los primeros cinco armónicos generan octava, quinta justa y tercera mayor pura.', 'El timbre distingue instrumentos por la receta única de sus armónicos.']
          },
          {
            shortTitle: 'Razones Consonantes', title: 'La Geometría de la Consonancia', era: 'Entonación Justa · Lissajous · Intervalos', diagramTitle: 'RUEDA DEL CÍRCULO DE QUINTAS',
            captions: ['¿Por qué dos notas se funden sin esfuerzo mientras otras chispean con fiera electricidad?', 'Traza dos frecuencias en ejes perpendiculares y razones simples como 3:2 o 4:3 dibujan lazos luminosos.', 'El oído humano es un matemático secreto que celebra ondas cuyos picos encajan en fase.'],
            explanations: ['Las razones de enteros pequeños comparten armónicos y reducen la aspereza.', 'Las curvas de Lissajous cierran con limpieza en intervalos consonantes.', 'Doce quintas perfectas casi — pero no exactamente — cierran la octava (coma pitagórica).']
          },
          {
            shortTitle: 'Ritmo Euclidiano', title: 'Polirritmos Euclidianos y Tiempo', era: 'Groove · Polígonos · Ciclos Entrelazados', diagramTitle: 'RUEDA POLIRRÍTMICA (3 : 4 : 5)',
            captions: ['La armonía es ritmo acelerado hasta volverse altura; el ritmo es armonía lenta para poder bailar dentro.', 'Inscribe triángulo, cuadrado y pentágono en un solo pulso giratorio: tres contra cuatro contra cinco.', 'El algoritmo de Euclides reparte pulsos equitativamente, creando ritmos presentes en todas las culturas.'],
            explanations: ['Ritmos africanos, cubanos, balcánicos e indios encarnan la geometría euclidiana.', 'Ciclos simultáneos tejen tensión hipnótica hasta alinearse en el tiempo fuerte.', 'Acelera un 3:2 más allá de 20 Hz y el oído percibe una Quinta Justa.']
          },
          {
            shortTitle: 'Cimática Chladni', title: 'Cimática de Chladni — Música Congelada', era: 'Resonancia 2D · Líneas Nodales · Placas', diagramTitle: 'RED DE MODOS PROPIOS (n, m)',
            captions: ['Frota con un arco una placa metálica cubierta de arena y el sonido revela su arquitectura en dos dimensiones.', 'Donde la placa vibra con fuerza la arena salta, reuniéndose en quietud sobre las líneas nodales.', 'Sube el tono y la geometría salta hacia mandalas cada vez más intrincados: modos de Chladni.'],
            explanations: ['Los patrones de Chladni resuelven la ecuación de Helmholtz en dos dimensiones.', 'La arena reposa exactamente donde la amplitud de onda es cero.', 'Frecuencias más altas esculpen simetrías cada vez más delicadas.']
          },
          {
            shortTitle: 'Contrapunto', title: 'Contrapunto y Polifonía Viva', era: 'Bach · Canon · Voces Independientes', diagramTitle: 'MOVIMIENTO CONTRARIO ENTRE VOCES',
            captions: ['En el contrapunto las melodías conversan de igual a igual: cada línea cuenta una historia completa.', 'Cuando una voz asciende, otra responde en movimiento contrario o en eco de canon invertido.', 'Como una gran charla, la polifonía demuestra que independencia y unidad se potencian mutuamente.'],
            explanations: ['El contrapunto entrelaza libertad melódica horizontal con belleza armónica vertical.', 'Bach elevó canon y fuga a geometría sonora mediante traslación e inversión.', 'Cada voz permanece nítida enriqueciendo el conjunto.']
          },
          {
            shortTitle: 'Tensión y Hogar', title: 'Tensión, Anhelo y Resolución', era: 'Tritono · Cadencia · Regreso a Casa', diagramTitle: 'CURVA DE TENSIÓN → RESOLUCIÓN',
            captions: ['Una consonancia eterna sería estática: la música conmueve al inclinarse hacia la tensión y el anhelo.', 'La dominante séptima atrae como gravedad, suspirando hacia la quietud del hogar tónico.', 'Cuando las ondas disonantes descansan en un cálido acorde mayor, la física se vuelve emoción humana.'],
            explanations: ['El tritono del acorde V⁷ resuelve por semitonos hacia la tónica y la tercera.', 'El arco musical refleja toda narración: partida, turbulencia y regreso.', 'El sonido convierte presión de aire invisible en memoria compartida.']
          }
        ]
      },
      ja: {
        kickerKeys: K_MUSIC,
        pageTitle: '音の建築学 — HTML5 音楽と調和映像',
        title: '音の建築学',
        subtitle: '倍音・クラドニ図形・対位法を巡る六楽章の音響絵巻',
        logicTitle: 'ハーモニー解析',
        heroSub: '6 楽章 · 02:00 · 音響学とハーモニー解析',
        transcriptTitle: '音の建築学 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '倍音列', title: '振動する弦と倍音列', era: 'ピタゴラス · 定在波 · 音色', diagramTitle: '倍音振幅スペクトル',
            captions: ['一本の弦を弾けば、単一の音だけではない――1/2、1/3、1/4の節が同時に歌い出す。', 'この整数倍の倍音の梯子が、ヴァイオリンの温もりや鐘の煌めき、人声の魂を織りなす。', 'たった一つの音の奥に、長和音の種 1 : 2 : 3 : 4 : 5 が静かに眠っている。'],
            explanations: ['両端が固定された弦には、半波長が整数個収まる定在波だけが響き続ける。', '第1〜第5倍音が自然とオクターブ・完全五度・純正長三度を生み出す。', '同じ高さでも楽器の音色が違うのは、倍音の配合比率が異なるためだ。']
          },
          {
            shortTitle: '協和の幾何', title: '協和音程の幾何学', era: '純正律 · リサージュ · 純粋音程', diagramTitle: '五度圏インターバル輪',
            captions: ['なぜある二音は溶け合い、別の二音は鋭い火花を散らすのか？', '二つの周波数を直交させて描けば、2:1、3:2、4:3、5:4 の単純な比が光る結び目を描く。', '人間の耳は隠れた数学者であり、波の山が位相よく噛み合う調和に心を震わせる。'],
            explanations: ['小さな整数比ほど倍音が重なり合い、耳障りなうなり（粗さ）が最小になる。', '協和音程のリサージュ図形は端正に閉じ、複雑な比は絡み合う。', '完全五度を12回重ねるとオクターブにほんのわずかに届かない（ピタゴラスコンマ）。']
          },
          {
            shortTitle: 'ユークリッド律動', title: 'ユークリッド・ポリリズムと時間', era: 'グルーヴ · 多角形 · 交差する拍', diagramTitle: 'ポリリズム位相輪 (3 : 4 : 5)',
            captions: ['和音は音程になるまで速めたリズムであり、リズムは踊れるまで遅くした和音である。', '一つの回転する拍の中に三角形・四角形・五角形を内接させる――3対4対5の交響。', 'ユークリッドの互除法が拍を均等に配分し、世界中の伝統リズムを自然と生み出す。'],
            explanations: ['西アフリカ・キューバ・バルカン・インドの伝統律動はユークリッド幾何に一致する。', '複数の周期が織りなす緊張は、最小公倍数60拍目で一斉に解決する。', '3対2のポリリズムを毎秒20拍以上へ加速すると、耳には完全五度の和音に聞こえる。']
          },
          {
            shortTitle: 'クラドニ図形', title: 'クラドニ図形――凍れる音楽', era: '2次元共鳴 · 節線模様 · 振動板', diagramTitle: '固有モード (n, m) 格子',
            captions: ['砂を撒いた金属板を弓で擦れば、見えない音は二次元の幾何学建築を現す。', '激しく震える場所から砂は跳ね飛び、振幅ゼロの静かな節線に沿って光り集まる。', '音程を上げるたび模様は緻密な花紋へと跳躍する――クラドニ固有モードの奇跡。'],
            explanations: ['クラドニ図形は二次元ヘルムホルツ波動方程式の固有解そのものである。', '砂は波の振幅が厳密にゼロとなる節の稜線にだけ留まる。', '周波数が高いほど、より高次で繊細な曼荼羅模様が立ち現れる。']
          },
          {
            shortTitle: '対位法', title: '対位法と生きた多声音楽', era: 'バッハ · カノン · 独立した声部', diagramTitle: '反行運動と声部の響き合い',
            captions: ['対位法では旋律どうしが対等に語り合い、どの声部も自立した物語を歌う。', '一つの声が昇れば別の声は反行で応え、カノンのこだまや反転となって絡み合う。', '豊かな対話のように、多声音楽は独立と調和が互いを高め合うことを証す。'],
            explanations: ['対位法は水平方向の旋律の独立性と、垂直方向の和声美を両立させる。', 'バッハはカノンとフーガによって主題の平行移動・鏡映を音の幾何学へ高めた。', '各声部が際立つほど、全体の響きは深い立体感を帯びる。']
          },
          {
            shortTitle: '緊張と帰還', title: '緊張・憧憬・そして解決', era: 'トライトーン · 終止形 · 帰郷', diagramTitle: '和声緊張 → 解決の弧',
            captions: ['永遠の協和だけでは音楽は動かない――緊張と憧れへ身を傾けてこそ、心は揺さぶられる。', '属七和音の不安定な引力は、主和音の静かな故郷へと強く引き寄せられる。', '揺らぐ不協和の波が温かな長七和音へ解ける瞬間、物理学は純粋な感動へと変わる。'],
            explanations: ['属七和音内の三全音は、半音の動きで主音と第3音へ解決する力を宿す。', '音楽の感情曲線は物語の弧――旅立ち、葛藤、帰郷――を映し出す。', '音は目に見えない空気の震えを、共有される記憶と情感へ昇華させる。']
          }
        ]
      }
    },

    // =========================================================================
    // VII. MINDS & AI
    // =========================================================================
    intelligence: {
      en: {
        kickerKeys: K_AI,
        pageTitle: 'The Mirror of Intelligence — Minds & AI in HTML5',
        title: 'The Mirror of Intelligence',
        subtitle: 'From Biological Sparks to Attention, Compression & Human–AI Symbiosis',
        logicTitle: 'Cognition Monitor',
        heroSub: '6 Movements · 02:00 · Minds & Cognition Monitor',
        transcriptTitle: 'The Mirror of Intelligence — Full Narration'
      },
      zh: {
        kickerKeys: K_AI,
        pageTitle: '智能之镜 — HTML5 心智与人工智能影像',
        title: '智能之镜',
        subtitle: '从生物火花到注意力、压缩理解与人机共生的六乐章',
        logicTitle: '认知监视器',
        heroSub: '6 乐章 · 02:00 · 心智与认知监视器',
        transcriptTitle: '智能之镜 — 完整旁白',
        chapters: [
          {
            shortTitle: '生物火花', title: '心智的生物火花', era: '感官运动 · 突触 · 赫布可塑性', diagramTitle: '赫布突触权重强化',
            captions: ['智能始于五亿年前生命对不确定世界的回应：感知、记忆、预判、行动。', '一同激发的神经元便彼此相连——在活体电流中雕刻出记忆与直觉。', '从微小反射弧演化出大脑皮层，生命终于能在脑海中推演尚未发生的未来。'],
            explanations: ['当突触前后神经元协同放电，连接权重便在物理层面得到强化。', '内心模拟让生命能在真正冒风险之前，先在脑中安全地试错。', '生物大脑仅耗能约 20 瓦，是稀疏自适应计算的杰作。']
          },
          {
            shortTitle: '符号搜索', title: '符号推理与树搜索', era: '图灵 · 逻辑树 · α-β 剪枝', diagramTitle: '分支剪枝搜索效率',
            captions: ['早期人工智能将思维形式化为清晰的符号操作——规则、逻辑图与博弈树。', '搜索探索成千上万种未来，剪去无望枝丫，将算力聚焦于致胜之路。', '然而手工规则在混沌感知面前步履维艰——难以定义一只猫的脸或一抹会心微笑。'],
            explanations: ['在棋类、定理证明等规则严密的领域，符号树搜索表现卓绝。', 'α-β 剪枝大幅削减指数级分支搜索量。', '要理解真实世界的微妙纹理，机器必须学会直接从经验中习得连续结构。']
          },
          {
            shortTitle: '梯度学习', title: '沿梯度下降而学', era: '反向传播 · 损失地形 · 泛化', diagramTitle: '损失函数收敛 L(θ) → MIN',
            captions: ['深度学习不再手工编写每条规则，而是从数据中雕琢数以百万计的连续权重。', '反向传播精确算出误差的坡度——引领参数沿着浩瀚损失地形稳步下行。', '无数局部微调汇聚出全局能力：视觉、翻译、蛋白质折叠与创造性综合。'],
            explanations: ['每一次预测误差都经由微积分链式法则，向各层传回精确的修正信号。', '随机噪声帮助优化器跃出浅坑，落入宽阔且易于泛化的谷底。', '规模化让量变的权重调整涌现出质变的推理能力。']
          },
          {
            shortTitle: '注意力与语义', title: '注意力机制与语义空间', era: 'Transformer · QKᵀ/√d · 语境编织', diagramTitle: '自注意力权重热图 αᵢⱼ',
            captions: ['在 Transformer 架构中，每个词语化作高维几何中的一点——意义由方向编码。', '借由自注意力，每个词元纵览整段语境，轻声发问：“谁掌握着我此刻所需的线索？”', '金色的相关性弧光并行点亮，将扁平序列编织为彼此呼应的深层理解。'],
            explanations: ['Query 提出问题，Key 宣告特征，Value 传递加权后的语义信息。', '多头注意力同时追踪语法、指代、类比与逻辑脉络。', '意义本质上是关系几何——与语言学和数学遥相呼应。']
          },
          {
            shortTitle: '压缩即理解', title: '压缩即是理解', era: '潜空间 · 奥卡姆剃刀 · 生成模型', diagramTitle: '率失真信息瓶颈曲线',
            captions: ['何为真正的理解？把喧嚣原始数据流逼过一道狭窄的信息瓶颈。', '为了从寥寥潜变量重建世界，心智必须滤去噪声、提炼深层不变规律。', '从牛顿的 F = ma 到神经潜空间，智慧的核心是以最简洁的真理涵盖最辽阔的万象。'],
            explanations: ['死记硬背只存储而不压缩；深刻理论能把无穷现象浓缩为寥寥数行法则。', '一旦掌握紧凑的潜在结构，心智不仅能识别世界，更能想象全新世界。', '预测式压缩统一了信息论、科学发现与生成式智能。']
          },
          {
            shortTitle: '人机共生', title: '共生——两种心智的交响', era: '直觉 · 广度 · 协同创造', diagramTitle: '互补能力光谱',
            captions: ['人类心智带来具身体验、道德初心、审美品味，以及追问“何事值得”的勇气。', '合成智能带来跨学科广度、不知疲倦的探索，以及迅捷的结构综合。', '最明亮的未来并非替代，而是共生——两种迥异的心智携手，拓宽彼此独自无法企及的梦。'],
            explanations: ['不同的认知架构彼此互补，正如望远镜延伸了人类的双眼。', '人类的价值、共情与智慧掌舵罗盘，计算力则铺展更辽阔的地图。', '碳基与硅基携手，将在科学、医疗与艺术领域开启崭新篇章。']
          }
        ]
      },
      es: {
        kickerKeys: K_AI,
        pageTitle: 'El Espejo de la Inteligencia — Mentes e IA en HTML5',
        title: 'El Espejo de la Inteligencia',
        subtitle: 'De la Chispa Biológica a la Atención, Compresión y Simbiosis Humano–IA',
        logicTitle: 'Monitor Cognitivo',
        heroSub: '6 Movimientos · 02:00 · Mentes y Monitor Cognitivo',
        transcriptTitle: 'El Espejo de la Inteligencia — Narración Completa',
        chapters: [
          {
            shortTitle: 'Chispa Biológica', title: 'La Chispa Biológica de la Mente', era: 'Sensoriomotor · Sinapsis · Plasticidad', diagramTitle: 'FORTALECIMIENTO SINÁPTICO HEBBIANO',
            captions: ['La inteligencia nació hace quinientos millones de años como apuesta de la vida frente a un mundo incierto.', 'Las neuronas que disparan juntas se conectan juntas, esculpiendo memoria y hábito en electricidad viva.', 'De reflejos mínimos brotaron cortezas capaces de imaginar futuros que aún no existen.'],
            explanations: ['Los pesos sinápticos se fortalecen físicamente cuando dos neuronas se activan juntas.', 'Simular en la mente permite probar hipótesis sin arriesgar el cuerpo.', 'La inteligencia biológica opera con apenas ~20 vatios.']
          },
          {
            shortTitle: 'Búsqueda Simbólica', title: 'Razonamiento Simbólico y Búsqueda', era: 'Turing · Árboles Lógicos · Poda Alfa-Beta', diagramTitle: 'EFICIENCIA DE PODA DE RAMAS',
            captions: ['La IA temprana formalizó el pensamiento como manipulación explícita de símbolos y árboles de decisión.', 'La búsqueda explora miles de futuros, podando callejones sin salida para concentrarse en la mejor ruta.', 'Pero las reglas rígidas tropezaban con la percepción cotidiana: reconocer un rostro o una sonrisa irónica.'],
            explanations: ['La búsqueda simbólica brilla cuando las reglas son formales y exactas.', 'La poda alfa-beta reduce drásticamente el crecimiento exponencial.', 'La intuición del mundo real exigió máquinas capaces de aprender estructuras continuas.']
          },
          {
            shortTitle: 'Descenso de Gradiente', title: 'Aprender por Descenso de Gradiente', era: 'Backprop · Paisaje de Pérdida · Generalización', diagramTitle: 'CONVERGENCIA DE PÉRDIDA L(θ) → MIN',
            captions: ['En lugar de programar cada regla a mano, el aprendizaje profundo esculpe millones de pesos desde los datos.', 'La retropropagación calcula la pendiente exacta del error, guiando los parámetros cuesta abajo.', 'De ajustes locales nace capacidad global: visión, traducción, plegamiento de proteínas y síntesis.'],
            explanations: ['Cada error envía una señal precisa hacia atrás mediante la regla de la cadena.', 'El ruido estocástico ayuda a asentarse en valles amplios que generalizan mejor.', 'La escala convierte pequeños ajustes cuantitativos en saltos cualitativos.']
          },
          {
            shortTitle: 'Atención y Sentido', title: 'Atención y Espacio Semántico', era: 'Transformers · QKᵀ/√d · Tejido de Contexto', diagramTitle: 'MATRIZ DE AUTOATENCIÓN αᵢⱼ',
            captions: ['En los Transformers cada palabra es un punto geométrico: el significado se codifica como dirección.', 'Mediante Autoatención, cada token mira toda la frase preguntando: “¿quién guarda el contexto que necesito?”', 'Puentes dorados de relevancia se encienden en paralelo, tejiendo comprensión profunda.'],
            explanations: ['Queries preguntan, Keys anuncian relevancia y Values transmiten significado ponderado.', 'La atención multicabeza sigue a la vez sintaxis, analogía y lógica.', 'El significado es geometría relacional.']
          },
          {
            shortTitle: 'Compresión = Comprensión', title: 'Comprimir Es Comprender', era: 'Espacio Latente · Occam · Modelos Generativos', diagramTitle: 'CURVA TASA–DISTORSIÓN DEL CUELLO',
            captions: ['¿Qué significa comprender de verdad? Obliga a un flujo caótico de datos a cruzar un cuello de botella.', 'Para reconstruir el mundo desde códigos diminutos, la mente descarta ruido y descubre leyes invariantes.', 'De F = ma a espacios latentes neuronales, la inteligencia halla la verdad más simple que más explica.'],
            explanations: ['Memorizar guarda sin comprimir; una teoría condensa infinitos casos en una ley breve.', 'Dominar la estructura latente permite tanto reconocer como imaginar mundos nuevos.', 'La compresión predictiva une teoría de la información, ciencia e IA generativa.']
          },
          {
            shortTitle: 'Simbiosis Humano–IA', title: 'Simbiosis — Dos Clases de Mente', era: 'Intuición · Amplitud · Co-Creación', diagramTitle: 'ESPECTRO DE CAPACIDADES COMPLEMENTARIAS',
            captions: ['La mente humana aporta experiencia vivida, propósito moral, gusto y coraje para preguntar qué importa.', 'La mente sintética aporta vasta síntesis, exploración incansable y traducción veloz entre disciplinas.', 'El horizonte más luminoso no es el reemplazo sino la simbiosis: dos mentes ampliando lo imaginable.'],
            explanations: ['Arquitecturas cognitivas distintas se complementan como el telescopio amplió la vista humana.', 'Los valores y la empatía humana marcan el rumbo; el cómputo ensancha el mapa.', 'Juntas, mentes biológicas y artificiales abren nuevas fronteras en ciencia y arte.']
          }
        ]
      },
      ja: {
        kickerKeys: K_AI,
        pageTitle: '知性の鏡 — HTML5 知性とAI映像',
        title: '知性の鏡',
        subtitle: '生命の火花から注意機構・圧縮・人機共生を描く六楽章',
        logicTitle: '認知モニター',
        heroSub: '6 楽章 · 02:00 · 知性と認知モニター',
        transcriptTitle: '知性の鏡 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '生命の火花', title: '心の生物学的な火花', era: '感覚運動 · シナプス · 可塑性', diagramTitle: 'ヘッブ則による結合強化',
            captions: ['知性は五億年前、予測不能な世界への生命の応答として始まった――感じ、覚え、予見し、動く。', '共に発火するニューロンは結びつきを強め、生きた電気の中に記憶と習慣を彫り込む。', '小さな反射弓から大脳皮質が生まれ、まだ見ぬ未来を頭の中で思い描けるようになった。'],
            explanations: ['前後のニューロンが同時に発火するたび、シナプス結合が物理的に強化される。', '内的なシミュレーションにより、危険を冒さずに仮説を試せるようになった。', '生物の知性はわずか約20ワットで動く、疎で適応的な計算の傑作である。']
          },
          {
            shortTitle: '記号探索', title: '記号推論と探索木', era: 'チューリング · 論理木 · α-β枝刈り', diagramTitle: '探索枝刈りの計算効率',
            captions: ['初期のAIは思考を明示的な記号操作――規則・論理グラフ・ゲーム探索木――として定式化した。', '探索は何千もの未来を広げ、無駄な枝を刈り落として最善手へと集中する。', 'だが手書きの規則は曖昧な知覚につまずいた――猫の顔や微かな皮肉の笑みの前では。'],
            explanations: ['チェスや定理証明など厳密な規則の世界で、記号探索は絶大な威力を発揮する。', 'α-β枝刈りは指数的な分岐を劇的に削減する。', '現実世界の直感を掴むには、経験から連続構造を学ぶ仕組みが必要だった。']
          },
          {
            shortTitle: '勾配学習', title: '勾配降下による学習', era: '誤差逆伝播 · 損失地形 · 汎化', diagramTitle: '損失関数の収束 L(θ) → MIN',
            captions: ['すべての規則を人間が書く代わりに、深層学習はデータから無数の連続的な重みを彫り上げる。', '誤差逆伝播が正確な傾きを算出し、パラメータを広大な損失地形の谷へと導く。', '局所的な小さな更新の積み重ねが、視覚・翻訳・タンパク質予測という大域的能力を創発させる。'],
            explanations: ['予測誤差は微積分の連鎖律を通じて、すべての層へ精密な修正信号を送る。', '確率的な揺らぎが浅い罠を避け、汎化性能の高い広い谷へ落ち着かせる。', 'スケールは量的な調整を質的な推論能力の跳躍へと変える。']
          },
          {
            shortTitle: '注意と意味空間', title: '自己注意と意味の幾何学', era: 'Transformer · QKᵀ/√d · 文脈織り', diagramTitle: '自己注意重みヒートマップ αᵢⱼ',
            captions: ['Transformer の中では、すべての言葉が高次元空間の点となり、意味は方向として刻まれる。', '自己注意機構によって各トークンは文全体を見渡し、「私に必要な文脈はどこか」と問いかける。', '黄金の関連弧が一斉に灯り、平坦な文字列が立体的な理解へと織り上がる。'],
            explanations: ['Query が問い、Key が関連性を示し、Value が重み付けされた意味を運ぶ。', 'マルチヘッド注意は文法・照応・類推・論理を同時に並列追跡する。', '意味とは関係性の幾何学であり、言語学と数学の根底で響き合う。']
          },
          {
            shortTitle: '圧縮は理解', title: '圧縮こそが理解である', era: '潜在空間 · オッカム · 生成モデル', diagramTitle: '情報ボトルネックの率歪み曲線',
            captions: ['真に「理解する」とは何か？ 雑多な生データの奔流を狭いボトルネックへ通してみよ。', 'わずかな潜在符号から世界を再構成するには、雑音を捨て普遍の法則を見抜くほかない。', 'ニュートンの F = ma から潜在空間まで、知性とは最小の原理で最大の世界を語ることだ。'],
            explanations: ['丸暗記は圧縮せず記録するだけだが、理論は無限の事例を短い法則へ凝縮する。', '簡潔な潜在構造を掴めば、世界を認識するだけでなく新しい世界を生成できる。', '予測的圧縮は情報理論・科学・生成AIを一本の糸で貫く。']
          },
          {
            shortTitle: '人間とAIの共生', title: '共生――二つの知性の協奏', era: '直感 · 広さ · 共創', diagramTitle: '相補的能力スペクトル',
            captions: ['人間の心は身体に根ざした経験、倫理的志、美意識、そして「何が大切か」を問う勇気をもたらす。', '人工の知性は分野を越えた広大な統合、尽きぬ探索、そして瞬時の翻訳力をもたらす。', '最も明るい地平は代替ではなく共生――二つの異なる知性が、独りでは届かぬ夢を共に拓く。'],
            explanations: ['望遠鏡が人の視界を広げたように、異なる認知構造は互いを補い合う。', '人間の価値観と共感が羅針盤となり、計算力が地図を大きく広げる。', '生物と人工の知性が手を携え、科学・医療・芸術の新時代を紡ぐ。']
          }
        ]
      }
    },

    // =========================================================================
    // VIII. AESTHETICS & ART
    // =========================================================================
    art: {
      en: {
        kickerKeys: K_ART,
        pageTitle: 'The Grammar of Beauty — Aesthetics & Art in HTML5',
        title: 'The Grammar of Beauty',
        subtitle: 'Proportion, Symmetry, Perspective, Color & Negative Space in Six Movements',
        logicTitle: 'Composition Studio',
        heroSub: '6 Movements · 02:00 · Aesthetics & Composition Studio',
        transcriptTitle: 'The Grammar of Beauty — Full Narration'
      },
      zh: {
        kickerKeys: K_ART,
        pageTitle: '美的文法 — HTML5 美学与艺术影像',
        title: '美的文法',
        subtitle: '比例、对称、透视、色彩与留白的六乐章视觉诗',
        logicTitle: '构图工作室',
        heroSub: '6 乐章 · 02:00 · 美学与构图工作室',
        transcriptTitle: '美的文法 — 完整旁白',
        chapters: [
          {
            shortTitle: '黄金比例', title: '比例与黄金螺旋', era: '斐波那契 · 自相似 · 尺度和谐', diagramTitle: '黄金分割比例 (a+b)/a = a/b',
            captions: ['在一幅画讲述故事之前，它的比例早已向眼睛轻声细语。', '切割黄金矩形，余下的画框向内无穷复现着完全相同的黄金比例。', '从鹦鹉螺壳、向日葵花盘到古典立面，自相似的比例总散发着从容之美。'],
            explanations: ['黄金分割将整体划为主次两部分，使整体与主部之比恰等于主部与次部之比。', '对数螺旋在不断生长中永不改变自身形状，是自然界偏爱的生长蓝图。', '和谐的比例在落笔上色之前，便已奠定画面的视觉韵律。']
          },
          {
            shortTitle: '神圣镶嵌', title: '对称与十重星纹镶嵌', era: '吉里星纹 · 玫瑰花窗 · 壁纸群', diagramTitle: '十重旋转对称轴',
            captions: ['数百年来，匠人们仅凭圆规与直尺，便编织出十重星辰玫瑰与绵延交错的几何带纹。', '平面上每一种周期重复图案，都精确归属于十七种欧氏壁纸对称群之一。', '对称令心灵安宁——而对称中一丝恰到好处的微妙变奏，则唤醒惊艳。'],
            explanations: ['伊斯兰几何艺术只用无刻度直尺与圆规，便建构出令人叹为观止的繁复秩序。', '十重星纹与数百年后发现的彭罗斯准周期密铺息息相关。', '纯混沌令目光疲惫，纯重复令人麻木——艺术优雅地起舞于二者之间。']
          },
          {
            shortTitle: '透视与光影', title: '透视、纵深与明暗法', era: '布鲁内莱斯基 · 灭点 · 光影层次', diagramTitle: '地平线灭点针孔投影',
            captions: ['在佛罗伦萨，布鲁内莱斯基发现：向远方延伸的平行线，终将在地平线的一点相汇。', '刹那间，平坦的二维画布宛如敞开的明窗，通往阳光洒落的柱廊与无垠空间。', '将射影几何与明暗对比融为一体，平面像素便生出了重量与空气。'],
            explanations: ['除以深度 z 使远处拱门按比例缩小，精准复现人眼的光学透视。', '地平线的高低改写画面气韵：低地平线显宏伟，高地平线显亲近。', '明度层次先于色彩，牵引观者视线直抵温暖的焦点太阳。']
          },
          {
            shortTitle: '色彩和弦', title: '色彩和弦与光色共鸣', era: '互补色 · 三色和弦 · 同时对比', diagramTitle: '色轮和谐和弦',
            captions: ['色彩从不孤立存在——只要另一种颜色站到身旁，它的气质便瞬间流转。', '宛如色轮上的音乐和弦，互补色激荡戏剧张力，邻近色则呼吸着宁静统一。', '从大教堂彩色花窗到罗斯科的发光色域，穿色而过的光直抵人心深处。'],
            explanations: ['暖琥珀映衬深群青，无需刺眼荧光便能绽放宝石般的明丽活力。', '色轮内接的几何多边形，正如音程一样预示着视觉的和谐共鸣。', '克制明度与纯度，才能让点睛之色如星辰般闪耀。']
          },
          {
            shortTitle: '生命分形', title: '自然之笔——有机分形', era: '巴恩斯利蕨 · 自相似 · 视觉疗愈', diagramTitle: '分形维数 D 与视觉舒适度',
            captions: ['云彩并非球体，山峰并非圆锥——大自然以递归自相似的分形落笔作画。', '四条极简的仿射方程反复迭代数千次，便幻化出一片宛若林间真叶的蕨草。', '奇妙的是，当分形维数落在 D ≈ 1.3 至 1.5 的中段区间时，人类视觉最为放松舒展。'],
            explanations: ['寥寥数个仿射变换经由迭代，便编码出浩瀚而逼真的有机复杂度。', '树木、河流、闪电与海岸线跨越尺度共享着同一种分枝几何。', '人类视觉皮层演化于分形森林之中，因此天然亲近中维自然纹理。']
          },
          {
            shortTitle: '留白之美（间）', title: '负空间——寂静之美', era: '间（Ma） · 圆相 · 侘寂', diagramTitle: '图形与留白呼吸比例',
            captions: ['一切艺术中最难的功课，是懂得何处留白——正如休止符让乐音真正被听见。', '东方美学中的“间”珍视笔墨之外流动的虚空，一笔未闭合的圆相邀观者步入其中。', '美并非打磨至冰冷无瑕的完美，而是给予真诚、比例与微瑕以自由呼吸的空间。'],
            explanations: ['慷慨的负空间能让寥寥一笔升华为扣人心弦的视觉焦点。', '刻意留出一道缺口，既留白给想象，也礼赞侘寂的自然不完满。', '高明的构图懂得适时停笔，让静默替你完成最后的诗句。']
          }
        ]
      },
      es: {
        kickerKeys: K_ART,
        pageTitle: 'La Gramática de la Belleza — Estética y Arte en HTML5',
        title: 'La Gramática de la Belleza',
        subtitle: 'Proporción, Simetría, Perspectiva, Color y Espacio Negativo en Seis Movimientos',
        logicTitle: 'Estudio Compositivo',
        heroSub: '6 Movimientos · 02:00 · Estética y Estudio Compositivo',
        transcriptTitle: 'La Gramática de la Belleza — Narración Completa',
        chapters: [
          {
            shortTitle: 'Proporción Áurea', title: 'Proporción y la Espiral Áurea', era: 'Fibonacci · Autosimilitud · Escala', diagramTitle: 'SECCIÓN ÁUREA (a+b)/a = a/b',
            captions: ['Antes de que un cuadro narre una historia, sus proporciones susurran en silencio al ojo.', 'Divide un rectángulo áureo y el marco restante reproduce exactamente la misma proporción hacia dentro.', 'De caracolas y girasoles a fachadas clásicas, la razón autosimilar transmite un aplomo natural.'],
            explanations: ['La razón áurea divide el todo de modo que la parte mayor refleja el todo mismo.', 'Las espirales logarítmicas crecen sin cambiar jamás de forma.', 'La proporción armónica crea ritmo visual antes del primer trazo de color.']
          },
          {
            shortTitle: 'Teselación Sagrada', title: 'Simetría y Teselación Sagrada', era: 'Estrellas Girih · Rosetones · Grupos del Plano', diagramTitle: 'EJES DE SIMETRÍA DECAGONAL (D₁₀)',
            captions: ['Durante siglos, maestros artesanos tejieron con compás estrellas de diez puntas y lacerías infinitas.', 'Todo mosaico periódico obedece a uno de los diecisiete grupos cristalográficos del plano.', 'La simetría serena la mente, mientras una sutil variación dentro del orden despierta el asombro.'],
            explanations: ['El arte geométrico islámico construye maravillas usando solo regla sin marcas y compás.', 'Las estrellas decagonales enlazan con los teselados cuasiperiódicos de Penrose.', 'El arte danza entre el caos agotador y la repetición monótona.']
          },
          {
            shortTitle: 'Perspectiva y Luz', title: 'Perspectiva, Profundidad y Claroscuro', era: 'Brunelleschi · Punto de Fuga · Luminancia', diagramTitle: 'PROYECCIÓN AL HORIZONTE',
            captions: ['En Florencia, Brunelleschi descubrió que las paralelas que se alejan convergen en un punto del horizonte.', 'De pronto, un lienzo plano se abrió como ventana hacia columnatas soleadas y espacio infinito.', 'Une geometría proyectiva y claroscuro — luz contra sombra — y la superficie cobra volumen y aire.'],
            explanations: ['Dividir por la profundidad z encoge los arcos distantes imitando la óptica del ojo.', 'Mover el horizonte transforma la emoción: bajo impone grandeza; alto acerca.', 'El contraste de luz esculpe la forma tridimensional antes que el color.']
          },
          {
            shortTitle: 'Armonía Cromática', title: 'Acordes de Color y Luz Cromática', era: 'Complementarios · Tríadas · Contraste', diagramTitle: 'ACORDE EN LA RUEDA CROMÁTICA',
            captions: ['El color jamás existe solo: cada tono cambia de carácter apenas otro color se sitúa a su lado.', 'Como acordes musicales en una rueda, los complementarios encienden drama y los análogos respiran calma.', 'De vitrales góticos a campos luminosos de Rothko, la luz teñida dialoga directo con el ánimo.'],
            explanations: ['Ámbar cálido junto a ultramar profundo vibra sin estridencia.', 'Polígonos inscritos en la rueda cromática predicen armonía visual.', 'La contención lumínica deja que los acentos brillen como joyas.']
          },
          {
            shortTitle: 'Fractales Vivos', title: 'El Pincel Natural — Fractales Orgánicos', era: 'Helecho de Barnsley · Autosimilitud · Confort', diagramTitle: 'DIMENSIÓN FRACTAL D Y CALMA VISUAL',
            captions: ['Las nubes no son esferas ni las montañas conos: la naturaleza pinta con fractales recursivos.', 'Cuatro diminutas ecuaciones afines iteradas miles de veces invocan un helecho idéntico al del bosque.', 'Nuestra mirada descansa profundamente ante dimensiones fractales intermedias cerca de D ≈ 1.4.'],
            explanations: ['Transformaciones afines breves codifican inmensa riqueza orgánica.', 'Árboles, ríos, rayos y costas comparten geometría ramificada a toda escala.', 'La corteza visual evolucionó entre bosques fractales, hallando paz en su textura.']
          },
          {
            shortTitle: 'Espacio Negativo (Ma)', title: 'Espacio Negativo — La Belleza del Silencio', era: 'Ma (間) · Ensō · Wabi-Sabi', diagramTitle: 'EQUILIBRIO FIGURA–FONDO',
            captions: ['La lección más difícil en todo arte es saber qué omitir: la pausa que hace audible la nota.', 'En la estética japonesa, Ma honra el vacío vivo entre trazos — un círculo Ensō abierto invita a entrar.', 'La belleza no es perfección estéril, sino verdad, proporción e imperfección honesta con espacio para respirar.'],
            explanations: ['El espacio negativo generoso eleva un solo gesto a monumento visual.', 'Dejar el círculo abierto celebra el Wabi-Sabi y convoca la imaginación.', 'La gran composición sabe detenerse a tiempo y dejar hablar al silencio.']
          }
        ]
      },
      ja: {
        kickerKeys: K_ART,
        pageTitle: '美の文法 — HTML5 美学と芸術映像',
        title: '美の文法',
        subtitle: '比例・対称・遠近法・色彩・余白を巡る六楽章の視覚詩',
        logicTitle: '構図スタジオ',
        heroSub: '6 楽章 · 02:00 · 美学と構図スタジオ',
        transcriptTitle: '美の文法 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '黄金比螺旋', title: '比例と黄金螺旋', era: 'フィボナッチ · 自己相似 · 調和尺度', diagramTitle: '黄金分割比 (a+b)/a = a/b',
            captions: ['絵画が物語を語り出す前から、その比例は静かに私たちの眼へささやきかけている。', '黄金長方形から正方形を切り抜けば、残る枠は内へ内へとまったく同じ比率を再現し続ける。', 'オウムガイの殻からひまわり、古典建築まで、自己相似の比は自然な気品を湛える。'],
            explanations: ['黄金比は全体を大小に分け、全体対大が大対小に等しい調和を生む。', '対数螺旋は大きくなっても形を変えない――自然界が選んだ成長の設計図だ。', '一筆色を置く前から、比例が画面の視覚的リズムを決めている。']
          },
          {
            shortTitle: '神聖な敷き詰め', title: '対称性と神聖な星紋タイリング', era: 'ギリー星紋 · ロゼット · 文様群', diagramTitle: '10回回転対称軸 (D₁₀)',
            captions: ['何世紀もの間、名匠たちはコンパスと定規だけで十芒星のロゼットと無限の組紐模様を織った。', '平面のあらゆる周期模様は、17種類の結晶学的文様群のいずれかに正確に属する。', '対称性は心を鎮め、その中に添えられたわずかな揺らぎが驚きを目覚めさせる。'],
            explanations: ['イスラム幾何学模様は目盛りのない定規とコンパスのみで驚嘆の秩序を築く。', '十回対称星紋は後のペンローズ準結晶タイリングと深く響き合う。', '混沌は眼を疲れさせ単調さは眠らせる――芸術はその間で優雅に舞う。']
          },
          {
            shortTitle: '遠近法と光', title: '遠近法・奥行き・明暗法', era: 'ブルネレスキ · 消失点 · 光と影', diagramTitle: '地平線消失点への透視投影',
            captions: ['フィレンツェでブルネレスキは見出した――遠くへ伸びる平行線は地平線の一点で交わる。', 'その瞬間、平らな画布は陽光の差す回廊と果てしない空間への窓へと開かれた。', '射影幾何と明暗法（キアロスクーロ）が出会うとき、平面は重みと空気を帯びる。'],
            explanations: ['奥行き z で割ることで遠くのアーチが縮み、人間の眼の光学を忠実に映す。', '地平線の高さが感情を変える――低い地平線は壮大さを、高い地平線は親密さを生む。', '色相より先に明暗の設計が、立体感と視線の導線を彫り上げる。']
          },
          {
            shortTitle: '色彩和音', title: '色彩和音と光の調和', era: '補色 · トライアド · 同時対比', diagramTitle: '色相環のハーモニー和音',
            captions: ['色は決して独りでは存在しない――隣に別の色が並んだ瞬間、その表情は鮮やかに変わる。', '音階上の和音のように、補色は劇的な火花を生み、類似色は静かな一体感を呼吸する。', '大聖堂のステンドグラスからロスコの光彩まで、色を通じた光は感情へまっすぐ届く。'],
            explanations: ['温かな琥珀と深い群青の対比は、過度な彩度に頼らず宝石のように輝く。', '色相環に内接する多角形が、音程と同じく視覚的な調和を導く。', '明度を抑えた余白があってこそ、アクセントカラーが際立つ。']
          },
          {
            shortTitle: '生きたフラクタル', title: '自然の絵筆――有機フラクタル', era: 'バーンズリーのシダ · 自己相似 · 癒やし', diagramTitle: 'フラクタル次元 D と視覚的安らぎ',
            captions: ['雲は球ではなく、山は円錐ではない――自然は再帰的な自己相似フラクタルで世界を描く。', 'わずか四つの小さなアフィン変換を数千回繰り返すだけで、森のシダ葉そのままが現れる。', '興味深いことに、人の視覚は D ≈ 1.3〜1.5 の中程度のフラクタル次元で最も深く安らぐ。'],
            explanations: ['簡潔なアフィン写像の反復が、豊かな有機的複雑さを少ない情報に畳み込む。', '樹木・河川・稲妻・海岸線はスケールを越えて同じ枝分かれ幾何学を共有する。', '森の中で進化した視覚野にとって、自然のフラクタルは心の故郷である。']
          },
          {
            shortTitle: '余白の美（間）', title: '余白（間）――静寂の美学', era: '間（Ma） · 円相 · 侘び寂び', diagramTitle: '図と地（余白）の呼吸比',
            captions: ['あらゆる芸術で最も難しいのは、何を描かずに残すか――音符を響かせる休符を知ることだ。', '日本の美意識「間」は筆致の周囲に息づく空白を尊び、閉じ切らぬ円相が観る者を招き入れる。', '美とは冷たく磨かれた完璧さではない。誠実さと比例と微かな不完全さに、呼吸する余白を与えることだ。'],
            explanations: ['豊かな余白が、たった一筆の所作を揺るぎない存在感へと高める。', '円をわずかに開いておくことで、侘び寂びと観る者の想像力が息づく。', '優れた構図は、描きすぎる前に筆を置き、静寂に最後の言葉を委ねる。']
          }
        ]
      }
    }
  });
})(window);
