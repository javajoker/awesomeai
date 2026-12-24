(function (global) {
  'use strict';

  const K_MATH = ['axiom', 'invariants', 'algorithm'];
  const K_WORLD = ['worldviewAxiom', 'observedState', 'underlyingLogic'];
  const K_MORAL = ['moralPrinciple', 'moralMetrics', 'reasoningTrace'];
  const K_LIFE = ['lifePrinciple', 'vitalRhythms', 'practiceKernel'];

  global.CinemaI18n.registerFilms({
    // =========================================================================
    // I. MATHEMATICS
    // =========================================================================
    math: {
      en: {
        kickerKeys: K_MATH,
        pageTitle: 'The Family of Mathematics — HTML5 Procedural Cinema',
        title: 'The Family of Mathematics',
        subtitle: 'An HTML5 Procedural Film in Ten Movements',
        logicTitle: 'Logic Kernel',
        heroSub: '10 Movements · 02:30 · Procedural Audio & Live Logic',
        transcriptTitle: 'Film Narration & Mathematical Guide'
      },
      zh: {
        kickerKeys: K_MATH,
        pageTitle: '数学大家族 — HTML5 程序化影像',
        title: '数学大家族',
        subtitle: '十乐章 HTML5 程序化视觉交响',
        logicTitle: '逻辑内核',
        heroSub: '10 乐章 · 02:30 · 程序化声景与实时逻辑',
        transcriptTitle: '影片旁白与数学导览',
        chapters: [
          {
            shortTitle: '逻辑与基础', title: '数理基础与逻辑', era: '集合论 · 一阶逻辑 · 哥德尔', diagramTitle: '真值表与演绎推理树',
            captions: ['起初，数学一无所求——唯有空集 ∅。', '从集合与公理出发，演绎推理建构起浩瀚的可证真理宇宙。', '然而哥德尔证明：在任何一致的形式系统之外，仍有更深邃的真理熠熠生辉。'],
            explanations: ['冯·诺依曼序数以空无为砖石，递归构造出全部自然数。', '形式证明树将重言式与公理编织为严密无瑕的定理。', '哥德尔第一不完备定理揭示了语法证明与语义真理之间的边界。']
          },
          {
            shortTitle: '数论与素数', title: '数论与素数交响', era: '素数 · 模同余环 · 黎曼 ζ 函数', diagramTitle: '素数计数 π(N) 与 N/ln(N)',
            captions: ['纯粹的计数孕育出素数——构成万千整数的不可分原子。', '将数字盘绕在螺旋或模圆之上，隐藏的星群便从混沌中跃出。', '黎曼 ζ 函数在临界线 Re(s) = ½ 上将素数谱写成无尽乐章。'],
            explanations: ['每个大于 1 的整数都可唯一分解为素数幂的乘积。', '模乘法将 ℤ/mℤ 编织成璀璨的包络曲线（心脏线与肾脏线）。', '欧拉乘积公式将连续复分析与离散素数直接相连。']
          },
          {
            shortTitle: '抽象代数', title: '抽象代数与对称', era: '群 · 环 · 域 · 伽罗瓦', diagramTitle: '凯莱乘法表 (D₆)',
            captions: ['代数超越了具体数字，转而凝视纯粹的结构——运算与对称。', '晶体的每一次旋转与反射都构成封闭的群，铭刻于凯莱表之中。', '伽罗瓦揭示多项式的根在对称轨道中起舞，统一了方程与几何。'],
            explanations: ['封闭性、结合律、单位元与逆元——四条公理主宰自然界的一切对称。', '二面体群 D₆ 以旋转 r 与反射 s 编码正六边形的全部 12 种对称。', '单位根将圆周划分为具有精确置换群的代数域扩张。']
          },
          {
            shortTitle: '线性代数', title: '线性代数与向量空间', era: '矩阵 · 特征值 · 奇异值分解', diagramTitle: '特征空间与迹-行列式相平面',
            captions: ['线性代数以矩阵弯折整片向量空间——拉伸、剪切并旋转网格。', '纵然空间剧烈变换，特征向量始终坚守方向，仅按特征值 λ 伸缩。', '奇异值分解揭示：任何线性变换本质上都是旋转、拉伸、再旋转。'],
            explanations: ['线性映射保持网格平行与原点不动；矩阵列向量决定基向量的去向。', '特征向量方向不变，特征值衡量纯粹的扩张或收缩倍率。', '行列式的绝对值恰好等于单位正方形变换后的有向面积。']
          },
          {
            shortTitle: '几何学', title: '欧氏与非欧几何', era: '欧几里得 · 高斯 · 双曲空间', diagramTitle: '曲率 K 与三角形内角和',
            captions: ['几何始于尺规作图：在平坦平面上，三角形内角和恒为 180 度。', '放下平行公设，空间开始弯曲——正曲率球面令平行线终将相交。', '当曲率为负，无垠的双曲世界在庞加莱圆盘内悄然绽放。'],
            explanations: ['在平直欧氏空间 (K = 0) 中，平行线永远保持等距。', '在正曲率球面 (K > 0) 上，测地线是大圆，三角形内角和大于 180°。', '在庞加莱圆盘 (K < 0) 中，过一点有无穷多条平行线，测地线为正交圆弧。']
          },
          {
            shortTitle: '微积分与分析', title: '微积分与调和分析', era: '极限 · 积分 · 傅里叶级数', diagramTitle: '傅里叶谐波频谱 |cₖ|',
            captions: ['微积分驯服了无穷——既度量瞬时斜率，又累积无穷细薄的切片。', '微积分基本定理揭示：求导与积分原是一体两面的镜像逆运算。', '傅里叶的洞见将任意波形拆解为旋转圆周的和谐共鸣。'],
            explanations: ['随着切片 Δx → 0，离散黎曼矩形精确锁定连续曲线下的面积。', '切线斜率刻画局部变化率，与全局积分累积互为对偶。', '任何周期曲线都可由整数倍频旋转复指数叠加合成。']
          },
          {
            shortTitle: '拓扑学', title: '拓扑学与流形', era: '同胚 · 亏格 · 单侧曲面', diagramTitle: '拓扑不变量与同调贝蒂数',
            captions: ['拓扑学放下尺子与角度——追问空间如橡皮泥般揉捏时什么永恒不变。', '洞无法被平滑抹去：球面亏格为零，环面则携带着一个洞（亏格为一）。', '将纸带扭转半圈粘合，莫比乌斯带便只有一个面与一条边界。'],
            explanations: ['连续形变（同胚）严格保持欧拉示性数 χ 与贝蒂数 βₖ 不变。', '环面 T² = S¹ × S¹ 拥有两个彼此独立的不可收缩闭环 (β₁ = 2)。', '沿莫比乌斯带走完一圈，法向量将上下翻转——它是不可定向流形。']
          },
          {
            shortTitle: '概率与信息', title: '概率、统计与信息论', era: '中心极限定理 · 贝叶斯 · 香农熵', diagramTitle: '大数定律收敛与贝叶斯更新',
            captions: ['概率论直面不确定性——让每一次不可预测的抛币汇聚成铁律。', '数百颗微粒穿过随机钉阵，普适的高斯钟形曲线从喧嚣中悄然升起。', '贝叶斯以证据更新信念，香农则以“熵”精确衡量惊喜的比特数。'],
            explanations: ['独立随机路径之和服从二项分布，并平滑收敛至正态分布。', '贝叶斯推断将先验信念乘以似然，得到更新后的后验分布。', '香农熵量化平均不确定性，在各结果等可能时达到最大。']
          },
          {
            shortTitle: '混沌与计算', title: '混沌、分形与计算理论', era: '洛伦兹 · 曼德博 · 图灵机', diagramTitle: '逻辑斯谛分岔图 xₙ₊₁ = r·xₙ(1−xₙ)',
            captions: ['纵使完全确定性的方程也能孕育混沌——微尘般的扰动重塑命运。', '洛伦兹蝴蝶与分形边界证明：极简规则可演化出无穷自相似的瑰丽。', '离散图论与图灵机更将数学证明本身化作普适的计算。'],
            explanations: ['两条初始相距 10⁻⁴ 的洛伦兹轨道按李雅普诺夫指数 λ ≈ 0.906 呈指数分离。', '迭代 z² + c 将复平面划分为有界分形吸引子与逃逸轨道。', '有限状态转移表 δ 读写纸带，即可计算一切可判定算法。']
          },
          {
            shortTitle: '范畴论大统一', title: '范畴论与数学大家族', era: '函子 · 自然变换 · 统一图景', diagramTitle: '可交换函子自然性方图',
            captions: ['屹立群峰之巅的是范畴论——数学的数学，将世界映射到世界。', '函子编织起跨分支金桥：代数拓扑、解析数论、信息几何交相辉映。', '逻辑、数、结构、空间、变化、机遇与计算——人类思想血脉相连的大家族。'],
            explanations: ['函子保持复合与恒等态射，将一个分支的定理翻译到另一分支。', '自然变换借助交换图表平滑比较两个函子之间的关系。', '数学的每一支都在照亮其余所有分支——同源一家，万象无垠。']
          }
        ]
      },
      es: {
        kickerKeys: K_MATH,
        pageTitle: 'La Familia de las Matemáticas — Cine Procedural HTML5',
        title: 'La Familia de las Matemáticas',
        subtitle: 'Película Procedural HTML5 en Diez Movimientos',
        logicTitle: 'Núcleo Lógico',
        heroSub: '10 Movimientos · 02:30 · Audio Procedural y Lógica Viva',
        transcriptTitle: 'Narración y Guía Matemática',
        chapters: [
          {
            shortTitle: 'Fundamentos', title: 'Fundamentos y Lógica', era: 'Conjuntos · Lógica · Gödel', diagramTitle: 'TABLA DE VERDAD Y ÁRBOL DEDUCTIVO',
            captions: ['Al principio, las matemáticas no piden nada — solo el Conjunto Vacío, ∅.', 'Desde conjuntos y axiomas, la inferencia deductiva erige universos de verdad demostrable.', 'Sin embargo, Gödel demostró que más allá de todo sistema consistente brillan verdades más hondas.'],
            explanations: ['Los ordinales de von Neumann construyen cada número natural recursivamente desde la nada.', 'Los árboles de prueba encadenan axiomas en teoremas irrefutables.', 'El primer teorema de incompletitud separa sintaxis demostrable y verdad semántica.']
          },
          {
            shortTitle: 'Teoría de Números', title: 'Teoría de Números y Primos', era: 'Primos · Aritmética Modular · Zeta', diagramTitle: 'CONTEO DE PRIMOS π(N) vs N/ln(N)',
            captions: ['Del simple contar nacen los primos — los átomos indivisibles de cada entero.', 'Envuelve los números en una espiral o círculo modular y constelaciones ocultas emergen del caos.', 'La función zeta de Riemann convierte los primos en música sobre la recta crítica Re(s) = ½.'],
            explanations: ['Todo entero mayor que 1 se descompone de forma única en potencias de primos.', 'La multiplicación modular teje envolventes luminosas como cardioides y nefroides.', 'El producto de Euler enlaza el análisis complejo continuo con los primos discretos.']
          },
          {
            shortTitle: 'Álgebra', title: 'Álgebra Abstracta y Simetría', era: 'Grupos · Anillos · Cuerpos · Galois', diagramTitle: 'TABLA DE CAYLEY (D₆)',
            captions: ['El álgebra trasciende los números para estudiar la estructura pura: operaciones y simetrías.', 'Cada rotación y reflexión de un cristal forma un Grupo cerrado con su tabla de Cayley.', 'Galois reveló que las raíces polinómicas danzan en órbitas simétricas, uniendo ecuaciones y geometría.'],
            explanations: ['Cuatro axiomas — clausura, asociatividad, identidad e inverso — rigen toda simetría natural.', 'El grupo diedral D₆ codifica las 12 simetrías de un hexágono.', 'Las raíces de la unidad particionan el círculo en extensiones de cuerpos simétricas.']
          },
          {
            shortTitle: 'Álgebra Lineal', title: 'Álgebra Lineal y Espacios', era: 'Matrices · Autovalores · SVD', diagramTitle: 'PLANO TRAZA–DETERMINANTE',
            captions: ['El álgebra lineal moldea espacios vectoriales enteros — estirando, cizallando y rotando cuadrículas.', 'En medio de la tormenta lineal, los autovectores conservan su dirección escalados solo por λ.', 'La descomposición SVD revela toda transformación como rotación, estiramiento y rotación de nuevo.'],
            explanations: ['Los mapas lineales preservan rectas y origen; las columnas de A muestran dónde aterrizan î y ĵ.', 'Los autovectores mantienen su línea invariante mientras λ mide su expansión.', 'El determinante equivale al área con signo del cuadrado unitario transformado.']
          },
          {
            shortTitle: 'Geometría', title: 'Geometría Euclidiana y No Euclidiana', era: 'Euclides · Gauss · Espacio Hiperbólico', diagramTitle: 'CURVATURA K Y SUMA ANGULAR',
            captions: ['La geometría nació con regla y compás: planos donde los triángulos suman 180 grados.', 'Suprime el postulado paralelo y el espacio se curva — en esferas, las paralelas se encuentran.', 'Cúrvalo negativamente y un mundo hiperbólico infinito florece en el disco de Poincaré.'],
            explanations: ['En el espacio euclidiano plano (K = 0), las paralelas permanecen equidistantes.', 'En una esfera (K > 0), las geodésicas son círculos máximos y los triángulos superan 180°.', 'En el disco de Poincaré (K < 0), infinitas paralelas pasan por un punto.']
          },
          {
            shortTitle: 'Cálculo y Análisis', title: 'Cálculo y Análisis Armónico', era: 'Límites · Integrales · Fourier', diagramTitle: 'ESPECTRO ARMÓNICO DE FOURIER |cₖ|',
            captions: ['El cálculo domó el infinito midiendo pendientes instantáneas y sumando franjas infinitesimales.', 'El Teorema Fundamental revela diferenciación e integración como espejos inversos.', 'Fourier descompone cualquier onda o movimiento en una sinfonía de círculos giratorios.'],
            explanations: ['Cuando Δx → 0, los rectángulos de Riemann convergen al área continua exacta.', 'La pendiente tangente mide el cambio local, dual a la acumulación global.', 'Toda curva periódica nace sumando exponenciales complejas en frecuencias armónicas.']
          },
          {
            shortTitle: 'Topología', title: 'Topología y Variedades', era: 'Homeomorfismo · Género · Möbius', diagramTitle: 'INVARIANTES TOPOLÓGICOS Y HOMOLOGÍA',
            captions: ['La topología descarta reglas y ángulos para preguntar qué perdura al deformar el espacio como goma.', 'Los agujeros no desaparecen suavemente: la esfera tiene género cero y el toro, género uno.', 'Retuerce una cinta media vuelta y únelas: la banda de Möbius tiene una sola cara y un solo borde.'],
            explanations: ['Los homeomorfismos preservan la característica de Euler χ y los números de Betti.', 'Un toro T² posee dos lazos independientes no contraíbles (β₁ = 2).', 'Recorrer la cinta de Möbius invierte la orientación: una variedad no orientable.']
          },
          {
            shortTitle: 'Probabilidad', title: 'Probabilidad, Estadística e Información', era: 'Límite Central · Bayes · Entropía', diagramTitle: 'LEY DE GRANDES NÚMEROS Y BAYES',
            captions: ['La probabilidad afronta el azar, convirtiendo lanzamientos impredecibles en ley colectiva.', 'Deja caer cientos de partículas por clavijas y la Campana de Gauss surge del ruido.', 'Bayes actualiza creencias con evidencia y Shannon mide en bits la sorpresa: la Entropía.'],
            explanations: ['Caminos aleatorios independientes suman una binomial que converge a la distribución normal.', 'La inferencia bayesiana combina creencia previa y verosimilitud.', 'La entropía mide la incertidumbre promedio en bits.']
          },
          {
            shortTitle: 'Caos y Cómputo', title: 'Caos, Fractales y Computación', era: 'Lorenz · Mandelbrot · Turing', diagramTitle: 'DIAGRAMA DE BIFURCACIÓN LOGÍSTICA',
            captions: ['Incluso ecuaciones deterministas engendran caos, donde un susurro inicial cambia el destino.', 'La mariposa de Lorenz y los fractales muestran complejidad infinita nacida de reglas breves.', 'Grafos y máquinas de Turing transforman la demostración misma en computación universal.'],
            explanations: ['Dos órbitas de Lorenz separadas 10⁻⁴ divergen exponencialmente con exponente λ ≈ 0.906.', 'Iterar z² + c divide el plano complejo en atractores fractales y órbitas de escape.', 'Una tabla finita δ sobre una cinta calcula cualquier algoritmo decidible.']
          },
          {
            shortTitle: 'Gran Unidad', title: 'Teoría de Categorías y el Árbol Familiar', era: 'Funtores · Naturalidad · Unidad', diagramTitle: 'DIAGRAMA CONMUTATIVO DE FUNTORES',
            captions: ['En la cima reside la Teoría de Categorías: las matemáticas de las matemáticas.', 'Los funtores tienden puentes entre ramas: Topología Algebraica, Teoría Analítica de Números, Geometría de la Información.', 'Lógica, Número, Estructura, Espacio, Cambio, Azar y Cómputo — una sola familia viva del pensamiento humano.'],
            explanations: ['Los funtores preservan composición e identidad, traduciendo teoremas entre mundos.', 'Las transformaciones naturales comparan funtores mediante cuadrados conmutativos.', 'Cada rama ilumina a todas las demás: una familia, infinitos mundos.']
          }
        ]
      },
      ja: {
        kickerKeys: K_MATH,
        pageTitle: '数学の大家族 — HTML5 プロシージャル映像',
        title: '数学の大家族',
        subtitle: '10楽章で描く HTML5 プロシージャル視覚交響曲',
        logicTitle: 'ロジック核',
        heroSub: '10 楽章 · 02:30 · 生成音響とライブ論理ウィンドウ',
        transcriptTitle: 'ナレーションと数学ガイド',
        chapters: [
          {
            shortTitle: '基礎と論理', title: '数学基礎論と論理学', era: '集合論 · 一階述語論理 · ゲーデル', diagramTitle: '真理値表と演繹証明木',
            captions: ['はじめに数学が求めるものは何もない――ただ空集合 ∅ だけである。', '集合と公理から、演繹推論は証明可能な真理の広大な宇宙を築き上げる。', 'だがゲーデルは示した。いかなる無矛盾な体系の外にも、なお深い真理が煌めいていることを。'],
            explanations: ['フォン・ノイマン順序数は「無」から再帰的にすべての自然数を構築する。', '形式証明木は公理と恒真式を厳密な定理へと結びつける。', 'ゲーデルの不完全性定理は、構文的証明と意味論的真理の境界を明らかにした。']
          },
          {
            shortTitle: '数論と素数', title: '数論と素数の交響', era: '素数 · 合同算術 · リーマン ζ', diagramTitle: '素数計数関数 π(N) vs N/ln(N)',
            captions: ['純粋な数え上げから素数が現れる――あらゆる整数を形づくる分割不能な原子である。', '数を螺旋や剰余円に巻きつけると、混沌の奥から隠れた星座が浮かび上がる。', 'リーマンの ζ 関数は、臨界線 Re(s) = ½ 上で素数を音楽へと変える。'],
            explanations: ['1より大きいすべての整数は素数べきの積として一意に分解される。', '法乗算は ℤ/mℤ の円周上にカージオイド等の光る包絡線を描く。', 'オイラー積は連続な複素解析と離散的な素数を直結させる。']
          },
          {
            shortTitle: '抽象代数', title: '抽象代数学と対称性', era: '群 · 環 · 体 · ガロア', diagramTitle: 'ケイリー乗積表 (D₆)',
            captions: ['代数は具体的な数を超え、純粋な構造――演算と対称性そのものを見つめる。', '結晶の回転と鏡映はすべて閉じた「群」をなし、ケイリー表に刻まれる。', 'ガロアは方程式の根が対称な軌道で舞うことを見抜き、代数と幾何を統一した。'],
            explanations: ['閉性・結合法則・単位元・逆元の4公理が自然界のあらゆる対称性を支配する。', '二面体群 D₆ は正六角形の12通りの対称操作を完全に記述する。', '1のべき根は円周を対称な置換群をもつ体拡大へと分割する。']
          },
          {
            shortTitle: '線形代数', title: '線形代数とベクトル空間', era: '行列 · 固有値 · 特異値分解', diagramTitle: 'トレース・行列式位相平面',
            captions: ['線形代数は行列でベクトル空間全体を自在に歪め、伸縮・せん断・回転させる。', 'どれほど空間が変形しても、固有ベクトルだけは向きを保ち、固有値 λ 倍に伸縮する。', '特異値分解は、あらゆる線形変換が「回転・伸縮・回転」の連なりであることを示す。'],
            explanations: ['線形写像は格子線と原点を保ち、列ベクトルが基底 î, ĵ の行き先を定める。', '固有ベクトルは不変の軸であり、固有値が伸縮率を表す。', '行列式は単位正方形が写された平行四辺形の符号付き面積である。']
          },
          {
            shortTitle: '幾何学', title: 'ユークリッドと非ユークリッド幾何', era: 'ユークリッド · ガウス · 双曲空間', diagramTitle: '曲率 K と三角形の内角和',
            captions: ['幾何は定規とコンパスから始まった――三角形の内角の和が常に180度となる平坦な世界。', '平行線公準を手放せば空間は曲がり、正曲率の球面では平行線も交わる。', '曲率が負に転じれば、ポアンカレ円板の内に無限の双曲世界が咲き誇る。'],
            explanations: ['平坦なユークリッド空間 (K = 0) では平行線は永遠に等距離を保つ。', '球面 (K > 0) では大円が測地線となり、三角形の内角和は180度を超える。', 'ポアンカレ円板 (K < 0) では一点を通る平行線が無限に存在する。']
          },
          {
            shortTitle: '微積分と解析', title: '微積分と調和解析', era: '極限 · 積分 · フーリエ級数', diagramTitle: 'フーリエ高調波スペクトル |cₖ|',
            captions: ['微積分は無限を手なずけ、瞬間の傾きと無限に薄い面積の総和を捉えた。', '微積分学の基本定理は、微分と積分が鏡写しの逆演算であることを明かす。', 'フーリエの洞察は、あらゆる波形を回転する円周の和音へと分解する。'],
            explanations: ['分割幅 Δx → 0 とすると、リーマン矩形和は厳密な定積分へ収束する。', '接線の傾きは局所的な変化率を測り、大域的な積分と双対をなす。', '周期曲線は整数倍の角速度で回る複素指数の重ね合わせで描ける。']
          },
          {
            shortTitle: '位相幾何', title: 'トポロジーと多様体', era: '同相 · 種数 · メビウスの帯', diagramTitle: '位相不変量とホモロジー・ベッチ数',
            captions: ['トポロジーは物差しも角度も捨て、ゴムのように伸ばしても壊れない本質を問う。', '穴は滑らかには消せない。球面の種数は0、トーラスは種数1を持つ。', '帯を半回転ひねって繋げば、表裏の区別のない一枚のメビウスの帯が生まれる。'],
            explanations: ['連続変形（同相）のもとでオイラー標数 χ とベッチ数 βₖ は厳密に保たれる。', 'トーラス T² には縮められない独立なループが2本ある (β₁ = 2)。', 'メビウスの帯を一周すると法線ベクトルが反転する非向き付け可能多様体である。']
          },
          {
            shortTitle: '確率と情報', title: '確率・統計と情報理論', era: '中心極限定理 · ベイズ · シャノンエントロピー', diagramTitle: '大数の法則の収束とベイズ更新',
            captions: ['確率論は不確かさに向き合い、予測不能な一回の選択を確かな集合法則へと変える。', '無数の粒子が釘の格子を落ちるたび、混沌の中から普遍の正規分布が立ち上がる。', 'ベイズは証拠で信念を更新し、シャノンは「驚き」の量をエントロピーとして測った。'],
            explanations: ['独立なランダム歩行の和は二項分布となり、滑らかにガウス分布へ収束する。', 'ベイズ推論は事前確率と尤度から事後信念を更新する。', 'シャノンエントロピーは平均情報量をビットで定量化する。']
          },
          {
            shortTitle: 'カオスと計算', title: 'カオス・フラクタルと計算理論', era: 'ローレンツ · マンデルブロ · チューリング', diagramTitle: 'ロジスティック写像の分岐図',
            captions: ['完全に決定論的な方程式さえカオスを生み、微小な差が未来を劇的に塗り替える。', 'ローレンツの蝶とフラクタル境界は、簡潔な規則から無限の複雑さが生まれる証である。', 'グラフとチューリング機械は、数学的証明そのものを普遍計算へと昇華させた。'],
            explanations: ['初期差 10⁻⁴ の2軌道はリャプノフ指数 λ ≈ 0.906 で指数関数的に離れる。', 'z² + c の反復が複素平面をフラクタル境界と発散領域へと分ける。', '有限の状態遷移表 δ とテープがあれば、決定可能なあらゆる算法を実行できる。']
          },
          {
            shortTitle: '圏論と大統一', title: '圏論と数学の大家族', era: '関手 · 自然変換 · 大統一', diagramTitle: '可換な関手自然性図式',
            captions: ['頂点に座すのは圏論――数学の数学であり、世界と世界を構造のまま写し取る。', '関手がすべての分野を結ぶ。代数的位相幾何、解析的数論、情報幾何学。', '論理、数、構造、空間、変化、偶然、計算――すべては一つの生きた知の家族である。'],
            explanations: ['関手は射の合成と恒等射を保ち、ある分野の定理を別の分野へ翻訳する。', '自然変換は可換図式によって関手どうしの関係を滑らかに比較する。', '数学の各分野は互いに照らし合い、一つの家族から無限の世界を拓く。']
          }
        ]
      }
    },

    // =========================================================================
    // II. WORLDVIEW
    // =========================================================================
    worldview: {
      en: {
        kickerKeys: K_WORLD,
        pageTitle: 'The Weave of Reality — A Worldview in HTML5',
        title: 'The Weave of Reality',
        subtitle: 'A Personal Worldview — Emergent Realism in Six Movements',
        logicTitle: 'Ontology Kernel',
        heroSub: '6 Movements · 02:00 · Worldview & Ontology Kernel',
        transcriptTitle: 'The Weave of Reality — Full Narration'
      },
      zh: {
        kickerKeys: K_WORLD,
        pageTitle: '实在之织 — HTML5 世界观影像',
        title: '实在之织',
        subtitle: '涌现实在论的六乐章世界观',
        logicTitle: '本体论内核',
        heroSub: '6 乐章 · 02:00 · 世界观与本体论内核',
        transcriptTitle: '实在之织 — 完整旁白',
        chapters: [
          {
            shortTitle: '关系基底', title: '关系的底层基底', era: '信息 · 干涉 · 过程', diagramTitle: '干涉与关系态密度',
            captions: ['在最深处，宇宙并非孤立砖石堆砌的仓库，而是一张流转不息的关系之网。', '场彼此荡漾、干涉并交换信息；每一个“事物”都是宏大过程中的稳定结节。', '存在即是互动：唯有当模式彼此相遇并相互约束时，实在才显露清晰轮廓。'],
            explanations: ['没有任何存在完全孤立；万物的属性都在与宇宙其余部分的互动中显现。', '概率波彼此叠加与抵消，从原始潜能中雕刻出结构。', '在最底层，物质、能量与信息是同一动态实在的不同面相。']
          },
          {
            shortTitle: '宇宙与时间', title: '宇宙建筑与时间之箭', era: '引力 · 熵增 · 复杂度峰值', diagramTitle: '宇宙熵 S(t) 与复杂度 C(t)',
            captions: ['熵增推动时间向前，使能量弥散——然而引力却将尘埃聚拢，点燃璀璨群星。', '在太初的纯净简明与终局的寂静热寂之间，复杂度如花绽放。', '我们正栖居于那段黄金中叶：能量梯度足够陡峭，足以孕育山河与星辰。'],
            explanations: ['热力学第二定律并不禁止秩序；局部秩序只需沿能量梯度向外排放热量。', '极致的有序与极致的热寂都缺乏复杂度——丰饶只诞生于过渡地带。', '生命大脑中的每一颗重原子，都曾在垂死恒星的炉心熔铸。']
          },
          {
            shortTitle: '涌现与生命', title: '涌现的火花', era: '自组织 · 群集 · 生物圈', diagramTitle: '相变曲线：噪声 → 涌现秩序',
            captions: ['当无数微元遵循简单局部规则协同共振，无需中央指挥，崭新的实在便悄然涌现。', '分子围成薄膜，细胞彼此对话，飞鸟化作划过天际的流动丝带。', '涌现并非魔法——它是同一座宇宙在不同尺度上诉说的全新语言。'],
            explanations: ['物理、化学、生物与心智每一层都有下层看不见的真实规律（多即不同）。', '鸟群齐飞、神经节律与生态系统纯粹从局部反馈中自组织而成。', '生命是远离热平衡、通过持续能量流维持形态的自持模式。']
          },
          {
            shortTitle: '心智与语言', title: '心智与意义之镜', era: '感知 · 预测 · 共享符号', diagramTitle: '预测加工闭环',
            captions: ['历经数十亿年试错，物质长出神经、双眸与记忆——开始回望并觉知自身。', '心智并非被动拍照，而是不断预测、比对惊奇，并在内心编织世界模型。', '语言将孤立的心智相连成集体智慧——碳基与硅基得以并肩思考。'],
            explanations: ['心智持续猜测感官背后的原因，并在遭遇预测误差时修正信念。', '符号、科学与艺术使洞见得以跨越个体寿命而长存。', '智能与意识是高度结构化信息整合的涌现现象。']
          },
          {
            shortTitle: '地图与疆域', title: '认识论谦逊：地图与疆域', era: '模型 · 神秘 · 可错主义', diagramTitle: '模型精度与残余未知',
            captions: ['每一套理论、方程与信念，都只是轻覆在辽阔疆域之上的发光线框地图。', '经由证据与怀疑，地图愈发精细——但有限的地图永远无法穷尽无限实在。', '真正的智慧将炽热好奇与柔和笃定并持：随时准备在实在开口时修正自己。'],
            explanations: ['将脑中的地图错当成疆域本身，是一切教条主义的根源。', '科学与哲学的进步并非源于永不犯错，而是欢迎证伪与精进。', '未知并非理性的失败，而是维系探索火焰的地平线。']
          },
          {
            shortTitle: '自我观照的宇宙', title: '自我观照的宇宙', era: '嵌套统一 · 反馈 · 开放未来', diagramTitle: '嵌套涌现与双向反馈栈',
            captions: ['退后一步，五重层级汇成完整闭环：信息、宇宙、生命、心智与意义。', '物理造就心智，心智回眸理解物理——宇宙借由我们醒来，凝望自身之美。', '未来并未刻在石碑之上；它正由我们此刻的每一次发问与选择亲手编织。'],
            explanations: ['还原论与整体论本是伙伴：底层支撑上层，上层亦反过来重塑底层世界。', '物理宇宙并非毫无意义——有意识的心智就在宇宙之中主动创造意义。', '扎根于实在与惊奇的世界观，既拥抱严谨，也怀抱敬畏。']
          }
        ]
      },
      es: {
        kickerKeys: K_WORLD,
        pageTitle: 'El Tejido de la Realidad — Cosmovisión en HTML5',
        title: 'El Tejido de la Realidad',
        subtitle: 'Una Cosmovisión — Realismo Emergente en Seis Movimientos',
        logicTitle: 'Núcleo Ontológico',
        heroSub: '6 Movimientos · 02:00 · Cosmovisión y Núcleo Ontológico',
        transcriptTitle: 'El Tejido de la Realidad — Narración Completa',
        chapters: [
          {
            shortTitle: 'Sustrato Relacional', title: 'Sustrato Relacional', era: 'Información · Interferencia · Proceso', diagramTitle: 'INTERFERENCIA Y ESTADO RELACIONAL',
            captions: ['En su raíz más profunda, el universo no es un almacén de objetos aislados, sino una red de relaciones.', 'Los campos ondulan, interfieren e intercambian información; cada “cosa” es un nudo estable en un proceso continuo.', 'Existir es interactuar: la realidad cobra forma donde los patrones se encuentran y se condicionan mutuamente.'],
            explanations: ['Nada existe en aislamiento absoluto; las propiedades surgen en la interacción.', 'Las ondas de probabilidad superpuestas tallan estructura desde el potencial puro.', 'En el nivel base, materia, energía e información son rostros de un mismo sustrato.']
          },
          {
            shortTitle: 'Cosmos y Tiempo', title: 'El Cosmos y la Flecha del Tiempo', era: 'Gravedad · Entropía · Pico de Complejidad', diagramTitle: 'ENTROPÍA S(t) vs COMPLEJIDAD C(t)',
            captions: ['La entropía impulsa el tiempo dispersando la energía, mientras la gravedad reúne el polvo en estrellas.', 'Entre la sencillez del origen y el silencio térmico final florece la complejidad.', 'Habitamos esa época dorada intermedia donde los gradientes energéticos bastan para construir mundos.'],
            explanations: ['La segunda ley no prohíbe el orden local cuando este exporta calor por un gradiente.', 'Tanto la simplicidad uniforme como el equilibrio térmico carecen de complejidad.', 'Cada átomo pesado en un cerebro vivo se forjó en el corazón de una estrella.']
          },
          {
            shortTitle: 'Emergencia y Vida', title: 'La Chispa de la Emergencia', era: 'Autoorganización · Bandadas · Biosfera', diagramTitle: 'TRANSICIÓN DE FASE: RUIDO → EMERGENCIA',
            captions: ['Cuando elementos simples siguen reglas locales juntos, brotan realidades nuevas sin un gobernante central.', 'Las moléculas cierran membranas, las células dialogan y las bandadas viran como una sola cinta viva.', 'La emergencia no es magia: es el mismo universo hablando lenguajes inéditos en cada escala.'],
            explanations: ['Cada escala — física, química, biología, mente — exhibe regularidades irreductibles.', 'El vuelo colectivo y los ecosistemas nacen puramente de retroalimentación local.', 'La vida sostiene su forma fluyendo materia y energía lejos del equilibrio.']
          },
          {
            shortTitle: 'Mentes y Lenguaje', title: 'Mentes y el Espejo del Sentido', era: 'Percepción · Predicción · Símbolos', diagramTitle: 'BUCLE DE PROCESAMIENTO PREDICTIVO',
            captions: ['Tras miles de millones de años, la materia tejió nervios, ojos y memoria, volviéndose consciente de sí.', 'Las mentes no fotografían pasivamente: predicen, comparan sorpresas y afinan modelos internos.', 'El lenguaje enlaza mentes distintas en un intelecto compartido — biológico y sintético lado a lado.'],
            explanations: ['Toda mente conjetura las causas de sus sensaciones y corrige sus creencias ante el error.', 'Los símbolos, la ciencia y el arte permiten que el saber trascienda una sola vida.', 'La inteligencia es flexible en sustrato: patrón reconociendo patrón.']
          },
          {
            shortTitle: 'Mapa y Territorio', title: 'Humildad Epistémica — Mapa y Territorio', era: 'Modelos · Misterio · Falibilismo', diagramTitle: 'PRECISIÓN DEL MODELO vs MISTERIO',
            captions: ['Toda teoría y ecuación es un mapa de líneas luminosas tendido sobre un territorio indómito.', 'Nuestros mapas se vuelven más fieles con evidencia y duda, pero jamás agotan la realidad infinita.', 'La sabiduría une curiosidad intensa con certeza gentil: siempre dispuesta a revisar cuando habla la realidad.'],
            explanations: ['Confundir el mapa mental con el territorio es la raíz de todo dogmatismo.', 'La ciencia avanza no por infalibilidad, sino abrazando la corrección de errores.', 'El misterio no es fracaso de la razón, sino el horizonte que mantiene viva la búsqueda.']
          },
          {
            shortTitle: 'Cosmos Auto-Observador', title: 'El Cosmos que se Observa a Sí Mismo', era: 'Unidad Anidada · Retroalimentación · Futuro Abierto', diagramTitle: 'PILA ANIDADA DE EMERGENCIA',
            captions: ['Al alejarnos, los cinco estratos trazan un círculo vivo: Información, Cosmos, Vida, Mente y Sentido.', 'La física engendra mentes y las mentes se vuelven para comprender la física: el universo despertando a su belleza.', 'El futuro no está grabado en piedra; se teje ahora mismo con cada pregunta y cada acto de cuidado.'],
            explanations: ['Reduccionismo y holismo son socios: los niveles inferiores sostienen a los superiores y viceversa.', 'El sentido no falta en un universo físico: las mentes conscientes lo generan activamente.', 'Una cosmovisión arraigada en el realismo y el asombro invita a la vez al rigor y a la maravilla.']
          }
        ]
      },
      ja: {
        kickerKeys: K_WORLD,
        pageTitle: '実在の織り目 — HTML5 世界観映像',
        title: '実在の織り目',
        subtitle: '創発的実在論による六楽章の世界観',
        logicTitle: '存在論カーネル',
        heroSub: '6 楽章 · 02:00 · 世界観と存在論カーネル',
        transcriptTitle: '実在の織り目 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '関係の基底', title: '関係的な基底構造', era: '情報 · 干渉 · プロセス', diagramTitle: '干渉と関係状態の密度',
            captions: ['もっとも深い層で、宇宙は孤立した物体の倉庫ではなく、絶えず織りなされる関係性の網である。', '場は波打ち、干渉し、情報を交わす。あらゆる「もの」は流動する過程の安定した結び目だ。', '存在するとは相互作用すること。パターンが出会い制約し合う場所で実在が立ち現れる。'],
            explanations: ['完全に孤立して存在するものはない。性質は他との相互作用の中で現実化する。', '確率波の重ね合わせと打ち消し合いが、純粋な可能性から構造を彫り出す。', '最深層において物質・エネルギー・情報は一つの動的実在の異なる顔である。']
          },
          {
            shortTitle: '宇宙と時間', title: '宇宙の建築と時間の矢', era: '重力 · エントロピー · 複雑性ピーク', diagramTitle: 'エントロピー S(t) と複雑性 C(t)',
            captions: ['エントロピーは時間を前へ押しエネルギーを拡散させるが、重力は塵を束ねて星々を灯す。', '始まりの単純さと終わりの静寂のあいだで、複雑性は鮮やかに花開く。', '私たちはまさにその黄金の中間期に生きている――エネルギー勾配が世界を築く時代に。'],
            explanations: ['熱力学第二法則は局所的秩序を禁じない。熱を排出することで秩序は成り立つ。', '均一な単純さにも均一な熱死にも複雑さはない。豊かさは遷移の途上に宿る。', '生命の脳を形づくる重元素はすべて、かつて星の内部で鍛えられた。']
          },
          {
            shortTitle: '創発と生命', title: '創発の火花', era: '自己組織化 · 群れ · 生物圏', diagramTitle: '相転移：ノイズ → 創発秩序',
            captions: ['単純な要素が局所規則に従うだけで、中央の司令塔なしに驚くべき新たな実在が立ち上がる。', '分子は膜を閉じ、細胞は対話し、鳥の群れは空を舞う一筋のリボンとなる。', '創発は魔法ではない。同じ宇宙がスケールごとに新しい言語を語っているのだ。'],
            explanations: ['物理・化学・生物・心の各層には下層から見渡せない固有の法則がある（More is Different）。', '群れの協調や生態系は純粋に局所的なフィードバックから自己組織化する。', '生命は非平衡のエネルギー流の中で自らの形を保ち続けるパターンである。']
          },
          {
            shortTitle: '心と言葉', title: '心と意味の鏡', era: '知覚 · 予測 · 共有記号', diagramTitle: '予測処理フィードバック環',
            captions: ['数十億年の試行錯誤を経て、物質は神経と眼と記憶を育み、自らを意識するに至った。', '心は世界を受動的に写すのではない。予測し、驚きを測り、内なる世界モデルを織り上げる。', '言葉は個々の心を集合知へと繋ぐ――生物の知性と人工の知性が並び立つ場へ。'],
            explanations: ['心は感覚の原因を推測し続け、予測誤差 ε に出会うたびに信念を更新する。', '記号・科学・芸術によって洞察は個人の寿命を超えて受け継がれる。', '知性とは媒体を選ばず、パターンがパターンを認識する創発現象である。']
          },
          {
            shortTitle: '地図と領土', title: '認識論的謙虚さ：地図と領土', era: 'モデル · 神秘 · 可謬主義', diagramTitle: 'モデル解像度と残余の神秘',
            captions: ['あらゆる理論や方程式は、手つかずの広大な領土にそっと重ねた光る地図にすぎない。', '証拠と懐疑を通じて地図は精密になるが、有限の地図が無限の実在を尽くすことはない。', '真の知恵は強い好奇心と柔らかな確信を併せ持ち、現実の語りかけにいつでも耳を澄ます。'],
            explanations: ['頭の地図を現実そのものと混同することが、あらゆる独断の根源となる。', '科学と哲学は無謬性ではなく、誤りを歓迎し更新し続けることで前進する。', '神秘は理性の敗北ではなく、探究を生かし続ける地平線である。']
          },
          {
            shortTitle: '自己観照する宇宙', title: '自らを見つめる宇宙', era: '入れ子の統一 · 循環 · 開かれた未来', diagramTitle: '階層的創発と双方向フィードバック',
            captions: ['一歩引けば、五つの層が一つの輪を描く――情報、宇宙、生命、心、そして意味。', '物理が心を生み、心が振り返って物理を解く。宇宙は自らの美しさに目覚めている。', '未来は石に刻まれてはいない。いま私たちが投げかける問いと選択によって織られている。'],
            explanations: ['還元論と全体論は相棒である。下層が上層を可能にし、上層が下層を形づくり直す。', '物理宇宙に意味が欠けているのではない。意識ある心がその中で意味を生み出す。', '実在論と驚異に根ざす世界観は、厳密さと畏敬の双方へと私たちを開く。']
          }
        ]
      }
    },

    // =========================================================================
    // III. MORAL PHILOSOPHY
    // =========================================================================
    morality: {
      en: {
        kickerKeys: K_MORAL,
        pageTitle: 'The Geometry of Care — A Moral Philosophy in HTML5',
        title: 'The Geometry of Care',
        subtitle: 'A Moral Philosophy — Dignity, Fairness & Compassion in Six Movements',
        logicTitle: 'Ethical Engine',
        heroSub: '6 Movements · 02:00 · Moral Philosophy & Ethical Engine',
        transcriptTitle: 'The Geometry of Care — Full Narration'
      },
      zh: {
        kickerKeys: K_MORAL,
        pageTitle: '关怀的几何 — HTML5 道德哲学影像',
        title: '关怀的几何',
        subtitle: '尊严、公平与慈悲的六乐章道德哲学',
        logicTitle: '伦理引擎',
        heroSub: '6 乐章 · 02:00 · 道德哲学与伦理引擎',
        transcriptTitle: '关怀的几何 — 完整旁白',
        chapters: [
          {
            shortTitle: '感知的份量', title: '感知的份量', era: '他者心智 · 共情 · 道德起点', diagramTitle: '视角对称性（己 ⇄ 他）',
            captions: ['道德并非始于冰冷的戒律——它始于两个有感知的生命相遇的那一刻。', '在彼此之间，展开了一片共同的脆弱之场：感受痛苦、期盼与绽放的能力。', '第一条道德真理是对称：你的喜怒哀乐，绝不因不属于我而轻如鸿毛。'],
            explanations: ['道德关怀扎根于真实体验——无论发生在谁的神经系统里，痛苦同样真实。', '承认他者的内在世界，打破了道德自我中心的幻觉。', '尊严划定了任何便利与效率都不可逾越的底线。']
          },
          {
            shortTitle: '无知之幕', title: '无知之幕后的公平', era: '罗尔斯 · 公正 · 底线福祉', diagramTitle: '罗尔斯最大最小化底线优化',
            captions: ['想象你在尚不知晓自己将降生在哪个位置之前，为社会制定规则。', '在罗尔斯的无知之幕后，自利自然转化为公平：你会守护最脆弱的那个席位。', '真正的正义，不以最高塔尖的高度衡量，而以最低底线的尊严衡量。'],
            explanations: ['不知自己身处强弱哪一端，促使我们立下保障所有人基本权利的规则。', '差异原则要求整体繁荣必须同时抬升最弱势者的福祉。', '可逆性检验着每条准则：若你我易位，我是否依然愿意接受？']
          },
          {
            shortTitle: '伦理三元', title: '义务、后果与德性', era: '多元伦理 · 张力 · 实践智慧', diagramTitle: '重心道德罗盘',
            captions: ['没有任何单一公式能解答所有困境——狂热往往始于一种善碾碎了其余一切善。', '义务守护权利与尊严，后果衡量真实苦乐，德性雕琢我们成为怎样的人。', '成熟的道德智慧栖居于三者的发光张力之中，在原则、结果与品格间求得平衡。'],
            explanations: ['义务论捍卫不可侵犯的边界；后果论要求我们直面真实世界的苦难。', '德性伦理提醒我们：每一次反复的选择都在塑造自身品格。', '多元伦理让多种不可通约的价值保持对话，而非粗暴归约为单一数字。']
          },
          {
            shortTitle: '信任与互惠', title: '合作与宽容的远见', era: '博弈论 · 信任 · 宽容互惠', diagramTitle: '重复博弈：合作 vs 背叛',
            captions: ['在一次性相遇中，自私或许能窃取片刻红利——但人生是共同反复进行的长期博弈。', '背叛者短暂耀眼后便陷入孤立，而合作者织就坚韧丰盈的信任之网。', '最有力的策略既清醒又温柔：先予信任，守住边界，并留出一扇宽容之门。'],
            explanations: ['阿克塞尔罗德的锦标赛证明，掠夺性策略在长期互动中终将自我孤立。', '适度宽容能打破因误解引发的无休止报复循环。', '责任边界与仁慈宽容共同维系繁荣的共同体。']
          },
          {
            shortTitle: '诚实与自主', title: '真诚、自主与谦卑', era: '诚实 · 知情同意 · 拒绝操控', diagramTitle: '非对称信任与信号保真度',
            captions: ['欺骗或操控另一颗心智，无异于悄悄夺走他们掌舵自己人生的方向盘。', '诚实如澄澈棱镜，让他人看清事实全貌，从而做出真正自由的选择。', '既知人皆有错，道德勇气也意味着迅速认错并竭力修复伤害。'],
            explanations: ['即便出于“善意”的操纵，也会侵蚀他人自主选择的尊严。', '清晰诚实的沟通维系共享现实，使共同体得以携手解题。', '道德谦逊将过失化作担责与修复的契机，而非固执辩解。']
          },
          {
            shortTitle: '扩展道德圈', title: '不断扩展的道德圈', era: '全人类 · 一切有情 · 未来世代', diagramTitle: '道德关怀边界的历史扩展',
            captions: ['纵观历史，道德进步有着清晰无误的形状：被纳入关怀的圆圈不断向外扩展。', '从自我到亲友，跨越疆界至全人类，延及一切有情生灵，乃至尚未降生的后代。', '有伦理地活着，就是亲手拓宽这圈光晕——为后来者留下更自由、更有尊严的世界。'],
            explanations: ['地域、族群、物种与出生年代，都是衡量苦难是否重要的武断边界。', '未来世代今日无法投票，因此守护需要我们替尚未在场者发声。', '理性引领下的慈悲，是人类最崇高的道德罗盘。']
          }
        ]
      },
      es: {
        kickerKeys: K_MORAL,
        pageTitle: 'La Geometría del Cuidado — Filosofía Moral en HTML5',
        title: 'La Geometría del Cuidado',
        subtitle: 'Filosofía Moral — Dignidad, Justicia y Compasión en Seis Movimientos',
        logicTitle: 'Motor Ético',
        heroSub: '6 Movimientos · 02:00 · Filosofía Moral y Motor Ético',
        transcriptTitle: 'La Geometría del Cuidado — Narración Completa',
        chapters: [
          {
            shortTitle: 'Peso de la Sintiencia', title: 'El Peso de la Sintiencia', era: 'Otras Mentes · Empatía · Fundamento', diagramTitle: 'SIMETRÍA DE PERSPECTIVA (YO ⇄ OTRO)',
            captions: ['La moral no comienza con mandamientos tallados en piedra, sino cuando dos seres conscientes se encuentran.', 'En el espacio entre ambos surge la vulnerabilidad mutua: la capacidad de sufrir, esperar y florecer.', 'La primera verdad moral es la simetría: tu experiencia no vale menos por no ser la mía.'],
            explanations: ['El cuidado moral se ancla en la experiencia vivida: el sufrimiento importa dondequiera que ocurra.', 'Reconocer la interioridad ajena rompe la ilusión del egoísmo moral.', 'La dignidad fija un suelo que ninguna conveniencia puede cruzar.']
          },
          {
            shortTitle: 'Velo de Ignorancia', title: 'Justicia Tras el Velo', era: 'Rawls · Imparcialidad · Suelo Digno', diagramTitle: 'OPTIMIZADOR MAXIMIN DE RAWLS',
            captions: ['Imagina diseñar las reglas de una sociedad antes de saber en qué asiento nacerás.', 'Tras el Velo de la Ignorancia de Rawls, el interés propio se vuelve justicia: proteges el puesto más vulnerable.', 'La verdadera justicia no se mide por la torre más alta, sino por la dignidad de su suelo más bajo.'],
            explanations: ['Ignorar tu lugar futuro impulsa normas que protegen libertades básicas para todos.', 'El Principio de Diferencia alinea la prosperidad con elevar a los menos favorecidos.', 'La prueba de reversibilidad pregunta: ¿aceptaría esta regla si intercambiáramos lugares?']
          },
          {
            shortTitle: 'Tríada Moral', title: 'Deber, Consecuencia y Virtud', era: 'Pluralismo · Tensión · Juicio Moral', diagramTitle: 'BRÚJULA MORAL BARICÉNTRICA',
            captions: ['Ninguna fórmula ética única resuelve todo dilema: el fanatismo nace cuando un bien aplasta a los demás.', 'El Deber cuida derechos, la Consecuencia pesa el daño real y la Virtud forja quiénes llegamos a ser.', 'La sabiduría moral vive en la tensión luminosa entre los tres: principio, resultado y carácter.'],
            explanations: ['La deontología guarda fronteras inviolables; el consecuencialismo atiende al sufrimiento real.', 'La ética de la virtud recuerda que cada elección repetida esculpe nuestro carácter.', 'La ética madura sostiene valores plurales en diálogo honesto.']
          },
          {
            shortTitle: 'Confianza y Reciprocidad', title: 'Cooperación y Perdón', era: 'Teoría de Juegos · Confianza · Gracia', diagramTitle: 'COOPERACIÓN ITERADA vs DEFECCIÓN',
            captions: ['En un solo encuentro el egoísmo puede robar un premio rápido, pero la vida es un juego iterado que jugamos juntos.', 'Quien traiciona brilla brevemente y queda aislado; quienes cooperan tejen redes resilientes de confianza.', 'La estrategia más sabia es clara y amable: ofrecer confianza, sostener límites y dejar espacio al perdón.'],
            explanations: ['Los torneos de Axelrod muestran que la explotación se autodestruye en rondas repetidas.', 'Un perdón oportuno rompe ciclos interminables de represalia por malentendidos.', 'Límites firmes y gracia sostienen comunidades florecientes.']
          },
          {
            shortTitle: 'Verdad y Agencia', title: 'Veracidad, Agencia y Humildad', era: 'Honestidad · Consentimiento · Respeto', diagramTitle: 'CURVA ASIMÉTRICA DE CONFIANZA',
            captions: ['Engañar o manipular otra mente es arrebatar en silencio el volante de su propia vida.', 'La honestidad es un prisma transparente: permite que otros vean la realidad y decidan libremente.', 'Y como somos falibles, el coraje moral también exige admitir errores pronto y reparar el daño.'],
            explanations: ['Incluso la manipulación bienintencionada erosiona la dignidad de la elección libre.', 'La comunicación veraz preserva una realidad compartida.', 'La humildad moral transforma el error en responsabilidad y reparación.']
          },
          {
            shortTitle: 'Círculo Expansivo', title: 'El Círculo Moral en Expansión', era: 'Humanidad · Vida Sintiente · Futuro', diagramTitle: 'EXPANSIÓN DEL HORIZONTE MORAL',
            captions: ['A lo largo de la historia, el progreso moral tiene una forma inequívoca: un círculo que se ensancha.', 'Del yo a la familia, a extraños tras cada frontera, a toda criatura sintiente y a quienes aún no nacen.', 'Vivir éticamente es ampliar ese círculo, dejando un mundo más libre, amable y digno por delante.'],
            explanations: ['Geografía, tribu, especie o siglo de nacimiento son filtros arbitrarios frente al sufrimiento.', 'Las generaciones futuras no votan hoy; cuidarlas exige ser su voz.', 'Compasión guiada por razón es la brújula más alta de la humanidad.']
          }
        ]
      },
      ja: {
        kickerKeys: K_MORAL,
        pageTitle: 'ケアの幾何学 — HTML5 道徳哲学映像',
        title: 'ケアの幾何学',
        subtitle: '尊厳・公正・慈悲を描く六楽章の道徳哲学',
        logicTitle: '倫理エンジン',
        heroSub: '6 楽章 · 02:00 · 道徳哲学と倫理エンジン',
        transcriptTitle: 'ケアの幾何学 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '感覚の重み', title: '感覚をもつ存在の重み', era: '他者の心 · 共感 · 倫理の原点', diagramTitle: '視点の対称性（自己 ⇄ 他者）',
            captions: ['道徳は石に刻まれた戒律から始まるのではない。意識をもつ二つの存在が出会う瞬間に始まる。', 'ふたりの間に広がるのは互いの傷つきやすさ――苦しみ、願い、花開く力である。', '第一の道徳的真理は対称性だ。あなたの経験は、私のものでないからといって軽くはならない。'],
            explanations: ['倫理的配慮は生きられた経験に根ざす。苦しみは誰に起ころうと同じく現実である。', '他者の内面を認めることが、道徳的自己中心の幻想を打ち破る。', '尊厳は、いかなる便宜や効率も踏み越えてはならない下限を定める。']
          },
          {
            shortTitle: '無知のヴェール', title: '無知のヴェールの向こうの公正', era: 'ロールズ · 公平 · 最低限の尊厳', diagramTitle: 'ロールズのマキシミン下限最適化',
            captions: ['自分がどの立場に生まれるか知らないまま、社会のルールを設計する場面を想像してほしい。', 'ロールズの無知のヴェールの背後で、自己利益は公正へと変わる――最も弱い席を守ろうとするからだ。', '真の正義は最も高い塔ではなく、最も低い床の尊厳によって測られる。'],
            explanations: ['自分の立場を知らないことで、すべての人の基本的自由を守る規則が選ばれる。', '格差原理は、全体の繁栄を最も恵まれない人の底上げと結びつける。', '可逆性テスト――立場が入れ替わってもその規則を受け入れられるか。']
          },
          {
            shortTitle: '倫理の三極', title: '義務・結果・徳の均衡', era: '多元主義 · 緊張 · 実践知', diagramTitle: '重心道徳コンパス',
            captions: ['一つの倫理公式ですべてのジレンマは解けない。狂信は一つの善が他を押し潰すときに生まれる。', '義務は権利と尊厳を守り、結果は現実の苦楽を測り、徳は私たちが何者になるかを形づくる。', '成熟した倫理の知恵は三者の光る緊張の中に宿り、原則・帰結・人格を調和させる。'],
            explanations: ['義務論は侵してはならない境界を守り、帰結主義は現実の苦しみから目を背けない。', '徳倫理は、日々の選択の積み重ねが私たちの人格を彫り上げることを教える。', '多様な価値を一つの指標に潰さず対話させ続けることが成熟した判断を生む。']
          },
          {
            shortTitle: '信頼と互恵', title: '協力と赦しの長いゲーム', era: 'ゲーム理論 · 信頼 · 寛容な互恵', diagramTitle: '反復ゲーム：協力 vs 裏切り',
            captions: ['一度きりの出会いでは利己心が素早く得をするかもしれない。だが人生は共に繰り返す長いゲームだ。', '裏切りは一瞬だけ光って孤立へ沈み、協力者たちはしなやかな信頼の網を紡ぎ上げる。', '最も強い戦略は澄んでいて優しい――まず信頼を差し出し、境界を保ち、赦しの余白を残すこと。'],
            explanations: ['アクセルロッドの大会は、搾取戦略が反復の中で自壊することを示した。', '時折の赦しが、誤解から始まる果てしない報復の連鎖を断ち切る。', '明確な境界と優しさが、繁栄する共同体を支える。']
          },
          {
            shortTitle: '誠実と自律', title: '誠実さ・自律・謙虚さ', era: '正直 · 同意 · 非操作', diagramTitle: '信頼の非対称曲線と忠実度',
            captions: ['他者を欺き操作することは、その人の人生のハンドルを密かに奪うことに等しい。', '誠実さは澄んだプリズムだ。相手が現実をありのままに見つめ、自由に選べるようにする。', '人は過つ存在だからこそ、誤りを速やかに認めて修復する勇気もまた倫理の柱である。'],
            explanations: ['善意からであっても、操作は他者の自律的選択の尊厳を損なう。', '誠実な対話が共有の現実を守り、協働を可能にする。', '道徳的謙虚さは失敗を防衛ではなく修復と学びの機会に変える。']
          },
          {
            shortTitle: '広がる道徳の輪', title: '広がり続ける道徳の輪', era: '全人類 · すべての生命 · 未来世代', diagramTitle: '道徳的配慮の地平線の拡大',
            captions: ['歴史を振り返れば、道徳の進歩には一つの確かな形がある――誰を大切にするかの輪が広がること。', '自分から家族へ、国境を越えたすべての人へ、あらゆる感覚ある生き物へ、そしてまだ生まれぬ世代へ。', '倫理的に生きるとは、その光の輪をもう一歩広げ、より自由で優しい世界を手渡すことだ。'],
            explanations: ['場所・集団・種・生まれた時代は、苦しみが重要かどうかを分ける恣意的な壁にすぎない。', '未来世代は今日投票できない。だからこそ現在の私たちが彼らの代弁者となる。', '理性に支えられた慈悲こそ、人類の最も気高い羅針盤である。']
          }
        ]
      }
    },

    // =========================================================================
    // IV. PHILOSOPHY OF LIFE
    // =========================================================================
    life: {
      en: {
        kickerKeys: K_LIFE,
        pageTitle: 'The Art of Becoming — A Philosophy of Life in HTML5',
        title: 'The Art of Becoming',
        subtitle: 'A Philosophy of Life — Presence, Kintsugi & Wonder in Six Movements',
        logicTitle: 'Life Compass',
        heroSub: '6 Movements · 02:00 · Philosophy of Life & Life Compass',
        transcriptTitle: 'The Art of Becoming — Full Narration'
      },
      zh: {
        kickerKeys: K_LIFE,
        pageTitle: '成为的艺术 — HTML5 人生哲学影像',
        title: '成为的艺术',
        subtitle: '当下、金缮与惊奇的六乐章人生哲学',
        logicTitle: '生命罗盘',
        heroSub: '6 乐章 · 02:00 · 人生哲学与生命罗盘',
        transcriptTitle: '成为的艺术 — 完整旁白',
        chapters: [
          {
            shortTitle: '澄明当下', title: '临在——澄明的此刻', era: '专注 · 宁静 · 直接体验', diagramTitle: '注意力带宽分配',
            captions: ['我们常常耗费半生回放昨日的回声，或反复排演明日的风暴。', '然而温暖、笑声、呼吸与惊奇真正发生的唯一所在，唯有此刻此地。', '注意力是我们最珍贵的货币：你真正倾注心神之处，便构成了你的人生。'],
            explanations: ['当注意力四分五裂，光阴便匆匆滑过；深沉的临在让寻常岁月变得丰盈绵长。', '规划是智慧，反刍是消耗——分辨二者能让心灵重获自由。', '一杯茶的氤氲、午后斜阳、静默交谈——平凡时刻中蕴藏着深邃之美。']
          },
          {
            shortTitle: '无常之礼', title: '无常与有限的馈赠', era: '四季 · 物哀 · 感恩', diagramTitle: '四季循环与感恩密度',
            captions: ['万物皆不永驻——春花谢作夏荫，秋叶化为流金，冬雪归于沉静。', '乍看之下，有限仿佛是失去；细细端详，正是有限令每一朵花开都珍贵得令人动容。', '若一首歌永不落幕，便没有哪一个音符饱含深情。正因时光短暂，我们才爱得如此热烈。'],
            explanations: ['接纳变化，能将对失去的恐惧转化为对当下绽放的温柔珍惜。', '冬天并非失败——休养生息与沉潜，正是下一个春天的序曲。', '深知光阴有限，会帮我们看清什么才真正值得倾注真心。']
          },
          {
            shortTitle: '金缮韧性', title: '金缮——在裂痕中成长', era: '破碎 · 金漆 · 反脆弱', diagramTitle: '反脆弱恢复曲线',
            captions: ['没有任何丰盈的人生能免于碎裂——哀伤、失意与心碎都会在器皿上刻下裂纹。', '我们不必遮掩伤疤，也不必假装碎裂从未发生。', '正如以金粉大漆修补瓷器的金缮，诚实的疗愈会将裂痕编织成最耀眼的坚韧。'],
            explanations: ['完美主义脆弱易折；真正的韧性接纳破碎作为生命诚实的篇章。', '当痛苦与耐心、意义相遇，它会拓宽我们理解他人的胸怀。', '曾被修补的接缝，往往正是光芒照入并向外绽放之处。']
          },
          {
            shortTitle: '好奇与手艺', title: '好奇、玩心与造物之乐', era: '心流 · 精进 · 为热爱而造', diagramTitle: '契克森米哈伊心流通道',
            captions: ['永远怀抱一颗初学者的心——好奇能让寻常世界化作永不打烊的工坊。', '每一幅笨拙的草稿与失败的尝试都绝非虚度，它们是通往精湛的脚手架。', '当挑战恰与成长的技艺相遇，自我消融于心流——那是造出真诚之物的纯粹欢喜。'],
            explanations: ['发自内心的好奇，远比掌声、名位与外界计分板更加持久。', '挑战过低生倦怠，过高生焦虑——成长沿着对角线心流走廊稳步攀升。', '亲手创造——写代码、绘画、烘焙、种花、构思——将消极消费化为鲜活生命力。']
          },
          {
            shortTitle: '独处与共鸣', title: '独处与共鸣——生命的双重呼吸', era: '扎根 · 归属 · 谐振耦合', diagramTitle: '仓本同步序参量 R(t)',
            captions: ['完整的人生朝两个方向呼吸：在静默独处中听清自己的声音，在真挚联结中彼此分享。', '恰如暮色草野间闪烁的萤火虫，独立的灵魂在温柔相伴中渐入同频，却不失各自本色。', '爱并非把两段旋律抹平为同一音调，而是发现彼此并肩时奏出的动人和声。'],
            explanations: ['独处不是孤独——它是内在澄明与自我友善扎根的沃土。', '健康的关系让不同节律相互应和，而非强求千篇一律。', '走到人生尽头，与人共享的温暖远胜一切奖杯。']
          },
          {
            shortTitle: '传递灯火', title: '传递灯火——一座未竟的花园', era: '慷慨 · 传承 · 不断成为', diagramTitle: '丰盈人生的五大支柱',
            captions: ['没有人能独自建完一整座花园——我们照料前人交托的土壤，也栽下自己或许无缘乘凉的树。', '每一句善意、每一次分享的发现、每一座修补的桥梁，都是为后来者高举的一盏灯。', '深深凝望，勇敢创造，以金修补，慷慨去爱；待暮色降临，安然放手。'],
            explanations: ['慷慨会使光芒倍增：点亮他人的灯火，从不会黯淡自己的光。', '意义不是埋藏地下只待发掘一次的宝藏，而是日复一日耕耘的花园。', '当我们竭诚度过今日，并将余下交托给更广阔的时间长河，内心便得安宁。']
          }
        ]
      },
      es: {
        kickerKeys: K_LIFE,
        pageTitle: 'El Arte de Devenir — Filosofía de Vida en HTML5',
        title: 'El Arte de Devenir',
        subtitle: 'Filosofía de Vida — Presencia, Kintsugi y Asombro en Seis Movimientos',
        logicTitle: 'Brújula Vital',
        heroSub: '6 Movimientos · 02:00 · Filosofía de Vida y Brújula Vital',
        transcriptTitle: 'El Arte de Devenir — Narración Completa',
        chapters: [
          {
            shortTitle: 'El Ahora Luminoso', title: 'Presencia — El Ahora Luminoso', era: 'Atención · Calma · Experiencia Directa', diagramTitle: 'ASIGNACIÓN DE ATENCIÓN',
            captions: ['Pasamos media vida repitiendo ecos del ayer o ensayando tormentas del mañana.', 'Sin embargo, el único lugar donde existen el calor, la risa, el aliento y el asombro es aquí mismo.', 'La atención es nuestra moneda más valiosa: aquello a lo que atiendes se convierte en tu vida.'],
            explanations: ['Cuando la atención se fragmenta el tiempo huye; la presencia honda enriquece las horas cotidianas.', 'Planear es sabio, rumiar desgasta: distinguir ambos libera la mente.', 'Los instantes sencillos guardan una profundidad extraordinaria.']
          },
          {
            shortTitle: 'Don de la Finitud', title: 'Impermanencia y el Don de la Finitud', era: 'Estaciones · Mono no Aware · Gratitud', diagramTitle: 'CICLO ESTACIONAL Y GRATITUD',
            captions: ['Nada permanece para siempre: la flor primaveral cede al verano, al oro otoñal y al silencio invernal.', 'Al principio la finitud parece pérdida; mírala de cerca y es lo que hace preciosa cada floración.', 'Si una canción nunca terminara, ninguna nota dolería de belleza. Amamos hondo porque el tiempo es breve.'],
            explanations: ['Aceptar el cambio transforma el miedo a perder en ternura por lo que hoy florece.', 'El invierno no es fracaso: el descanso hace posible la próxima primavera.', 'Saber que nuestras horas son finitas aclara qué merece de verdad nuestro corazón.']
          },
          {
            shortTitle: 'Resiliencia Kintsugi', title: 'Kintsugi — Crecer a Través de la Fractura', era: 'Grietas · Oro · Antifragilidad', diagramTitle: 'TRAYECTORIA DE RECUPERACIÓN ANTIFRÁGIL',
            captions: ['Ninguna vida significativa escapa a las grietas: el duelo, el fracaso y la pérdida rompen toda vasija.', 'No tenemos que esconder las cicatrices ni fingir que la fractura nunca ocurrió.', 'Como la laca Kintsugi con polvo de oro, sanar con honestidad vuelve nuestras grietas nuestra mayor luz.'],
            explanations: ['El perfeccionismo es frágil; la resiliencia acoge las roturas como capítulos honestos.', 'Cuando el dolor se integra con paciencia, ensancha nuestra compasión.', 'Las costuras reparadas suelen volverse el lugar por donde entra y brilla la luz.']
          },
          {
            shortTitle: 'Curiosidad y Oficio', title: 'Curiosidad, Juego y el Gozo de Crear', era: 'Flujo · Maestría · Amor al Oficio', diagramTitle: 'CANAL DE FLUJO (CSIKSZENTMIHALYI)',
            captions: ['Conserva siempre mente de principiante: la curiosidad transforma lo cotidiano en taller infinito.', 'Ningún boceto torpe ni intento fallido se desperdicia: son el andamio bajo la maestría.', 'Cuando el reto se encuentra con la destreza creciente, el ego se disuelve en Flujo: el puro gozo de crear.'],
            explanations: ['La curiosidad intrínseca dura mucho más que el aplauso o los marcadores externos.', 'Demasiado poco reto aburre; demasiado abruma: el crecimiento sube por el corredor del flujo.', 'Crear — código, arte, pan, jardines, ideas — nos mantiene vivos.']
          },
          {
            shortTitle: 'Soledad y Resonancia', title: 'Soledad y Resonancia — Dos Alientos', era: 'Raíces · Pertenencia · Armonía', diagramTitle: 'RESONANCIA ARMÓNICA DE KURAMOTO R(t)',
            captions: ['Una vida plena respira en dos direcciones: soledad serena para conocer tu voz y conexión para compartirla.', 'Como luciérnagas al anochecer, almas distintas hallan un ritmo compartido sin perder quiénes son.', 'Amar no es fundir dos melodías en una sola, sino descubrir la armonía que crean juntas.'],
            explanations: ['La soledad elegida no es aislamiento: es donde echan raíces la claridad y la amistad propia.', 'Las relaciones sanas armonizan ritmos distintos en lugar de exigir uniformidad.', 'Al final del camino, la calidez compartida pesa más que cualquier trofeo.']
          },
          {
            shortTitle: 'Pasar la Linterna', title: 'Pasar la Linterna — Un Jardín Inacabado', era: 'Generosidad · Legado · Devenir', diagramTitle: 'CINCO PILARES DE UNA VIDA PLENA',
            captions: ['Nadie termina el jardín entero solo: cuidamos la tierra heredada y plantamos árboles cuya sombra será de otros.', 'Cada palabra amable y cada puente reparado se vuelve una linterna alzada para quien camina detrás.', 'Atiende hondo. Crea con audacia. Repara con oro. Ama generosamente. Y al caer la tarde, suelta en paz.'],
            explanations: ['La generosidad multiplica la luz: encender otra linterna jamás apaga la tuya.', 'El sentido no es un tesoro hallado una vez, sino un jardín cultivado cada día.', 'La paz llega al entregar lo mejor al presente y confiar el resto al río del tiempo.']
          }
        ]
      },
      ja: {
        kickerKeys: K_LIFE,
        pageTitle: '生成の芸術 — HTML5 人生哲学映像',
        title: '生成の芸術',
        subtitle: 'いま・金継ぎ・驚異を紡ぐ六楽章の人生哲学',
        logicTitle: 'ライフコンパス',
        heroSub: '6 楽章 · 02:00 · 人生哲学とライフコンパス',
        transcriptTitle: '生成の芸術 — 全文ナレーション',
        chapters: [
          {
            shortTitle: '澄み渡る「いま」', title: 'プレゼンス――澄み渡る「いま」', era: '注意 · 静寂 · 直接経験', diagramTitle: '注意帯域の配分バランス',
            captions: ['私たちは日々の半分を、昨日の残響の再生か、明日の嵐のリハーサルに費やしてしまう。', 'けれど温もりも、笑い声も、呼吸も、驚きも、実際に起きる場所は「いまここ」だけだ。', '注意こそ最も尊い通貨である。あなたが真に心を向けたものが、あなたの人生になる。'],
            explanations: ['注意が散ると時間はすり抜けていく。深い気づきが何気ない一時間を豊かにする。', '計画は知恵だが反芻は消耗である。その違いを知ることが心を自由にする。', '湯気立つお茶、柔らかな光、静かな会話――日常の中に深い美しさが宿る。']
          },
          {
            shortTitle: '有限という贈り物', title: '無常と有限の贈り物', era: '四季 · もののあはれ · 感謝', diagramTitle: '季節の循環と感謝の密度',
            captions: ['永遠に留まるものはない。春の桜は夏の木陰へ、秋の黄金へ、そして冬の静寂へと移ろう。', '初め、有限さは喪失に思える。だがよく見れば、終わるからこそ一輪の開花が愛おしい。', '終わらない歌には切なさも切実さもない。時間が短いからこそ、私たちは深く愛せるのだ。'],
            explanations: ['変化を受け入れることで、失う恐れはいま咲くものへの深い優しさへと変わる。', '冬は失敗ではない。休息と静寂が次の春を育てる。', '時間が限られていると知ることが、本当に大切なものを照らし出す。']
          },
          {
            shortTitle: '金継ぎの回復力', title: '金継ぎ――ひび割れを通じた成長', era: '破綻 · 金の継ぎ目 · 反脆弱性', diagramTitle: '反脆弱的な回復曲線',
            captions: ['意味ある人生に、ひび割れを避けられる器はない。悲しみも失敗も、やがて器に傷を刻む。', '傷跡を隠す必要も、割れなかったふりをする必要もない。', '漆と金粉で器を継ぐ金継ぎのように、誠実な癒やしは傷を最も光る強さへと変える。'],
            explanations: ['完璧主義は脆い。真の回復力は、破損を正直な物語の一章として抱きしめる。', '痛みが忍耐と意味に出会うとき、他者への深い理解力が広がる。', '継ぎ直された線こそ、光が差し込み外へ輝く場所となることが多い。']
          },
          {
            shortTitle: '好奇心と手仕事', title: '好奇心・遊び心・つくる喜び', era: 'フロー · 熟達 · ものづくり', diagramTitle: 'チクセントミハイのフロー水路',
            captions: ['いつまでも初心者の心を忘れないこと。好奇心は平凡な世界を無限の工房へと変える。', '拙い下描きも失敗作も無駄ではない。すべてが熟達を支える足場である。', '挑戦と育ちゆく技が釣り合うとき、自我はフローへ溶け、純粋な創造の歓びが満ちる。'],
            explanations: ['内発的な好奇心は、拍手や評価よりもずっと長く燃え続ける。', '易しすぎれば退屈、難しすぎれば不安――成長は斜めのフロー水路を登る。', 'つくること（コード・芸術・料理・庭・着想）が、受動的な日々を生き生きと変える。']
          },
          {
            shortTitle: '孤独と共鳴', title: '孤独と共鳴――二つの呼吸', era: '根を張る · 帰属 · 調和結合', diagramTitle: '蔵本同期オーダーパラメータ R(t)',
            captions: ['満ちた人生は二方向へ呼吸する。自分の声を聴く静かな孤独と、それを分かち合う響き合い。', '夕暮れの蛍のように、個別の魂は自分らしさを失わぬまま柔らかなリズムへ溶け合う。', '愛とは二つの旋律を一つに消すことではない。並び合って奏でる和音を見つけることだ。'],
            explanations: ['選んだ孤独は寂しさではない。内なる明晰さと自己信頼が根を張る場所だ。', '健やかな関係は画一性を求めず、異なる拍動どうしの調和を育む。', '人生の終わりに残るのは、トロフィーよりも分かち合った温もりである。']
          },
          {
            shortTitle: '灯火を渡す', title: '灯火を渡す――未完成の庭', era: '寛容 · 継承 · 生成し続ける', diagramTitle: '豊かな人生の五つの柱',
            captions: ['誰もひとりで庭全体を完成させることはできない。託された土を耕し、未来の木陰となる種を蒔く。', '優しい言葉、共有した発見、掛け直した橋はすべて、後から歩く人のための灯火になる。', '深く見つめ、大胆につくり、金で継ぎ、惜しみなく愛し、夕暮れには穏やかに手放す。'],
            explanations: ['分かち合いは光を増やす。誰かの灯りを点けても、自分の炎は少しも減らない。', '意味は一度見つけて終わる宝ではなく、毎日手入れを続ける庭である。', '今日に最善を尽くし、残りを大きな時の流れに委ねるとき、静かな平安が訪れる。']
          }
        ]
      }
    }
  });
})(window);
