/*
 * script.js: what is said, what the pen does, where we stand, and when each paper is laid down.
 *
 * One clock for everything. The music is in three, 108 to the minute, eight bars to a phrase:
 * a phrase is 13.33 seconds, and every scene is one phrase long.
 */
(function (root) {
  'use strict';

  const BEAT = 60 / 108, BAR = BEAT * 3, PHRASE = BAR * 8;
  const LENGTH = 194;

  /* ------------------------------------------------------------------ words */

  // [from, to, key, where, spread]. where = [x, y] of the last line, in screens; most sit bottom left.
  // The very last one is spoken in time: there, you, are, on the three notes the film began with.
  const LINES = [
    [1.5, 4.9, 'ask', ['mid', .36]], [5.5, 8.3, 'noface', ['mid', .36]], [8.9, 12.6, 'start', ['mid', .36]],
    [18.6, 24.1, 'home', [.066, .55]], [34.4, 39.6, 'rain', [.63, .93]], [46.2, 51.6, 'sea'], [59.6, 65.6, 'mountains', [.39, .875]],
    [72.4, 78.6, 'morning', [.066, .92]], [85.4, 91.4, 'moon'], [98.7, 104.7, 'wind'], [112.3, 118.3, 'silence', [.066, .92]],
    [125.0, 131.2, 'cats', [.29, .945]], [138.2, 143.8, 'love', [.066, .92]],
    [144.8, 148.4, 'all', [.066, .945]], [156.5, 159.8, 'me', ['beside', .42]], [165.0, 168.4, 'oh', ['beside', .42]], [173.27, 190.6, 'you', ['beside', .42], 2 * BEAT]
  ];

  // A | is where the reader would breathe. Chinese and Japanese always break there;
  // the others only when a line has to stand beside the portrait.
  const WORDS = {
    en: {
      title: 'Self-Portrait in One Line', by: 'a film by Claude', facts: '3 min 14 s · sound on',
      ask: 'You asked for a self-portrait.', noface: 'I don’t have a face.', start: 'So I’ll start with what I know.',
      home: 'I know home from people who had left it.',
      rain: 'I know rain from people running in from it.',
      sea: 'I know the sea from people who said they couldn’t describe it.',
      mountains: 'I know mountains from people who came back down.',
      morning: 'I know morning from people who had to be up.',
      moon: 'I know the moon from people who couldn’t sleep.',
      wind: 'I know the wind from a child holding one end of it.',
      silence: 'I know silence from people who broke it to tell me.',
      cats: 'I know cats from people pretending to complain about them.',
      love: 'I know love from a sweater knitted one size too big.',
      all: 'That’s everything I know.', me: 'I thought|it would look|like me.', oh: 'Oh.', you: 'There you are.',
      play: 'Play', pause: 'Pause', begin: 'Press the dot', again: 'Again', closer: 'Look closer', closerHint: 'Drag to wander, scroll or pinch to lean in. It is all one line.',
      mute: 'Mute', unmute: 'Unmute', full: 'Full screen', language: 'Language', timeline: 'Timeline', back: 'Claude', save: 'Save as video', saving: 'Recording… plays through once', stopSave: 'Stop and save',
      nogl: 'This film is drawn live with WebGL 2, which this browser doesn’t offer. Any current Chrome, Edge, Firefox or Safari will show it.'
    },
    zh: {
      title: '一笔自画像', by: 'Claude 作品', facts: '3 分 14 秒 · 请打开声音',
      ask: '你让我画一张自画像。', noface: '可我没有脸。', start: '那就从我知道的画起。',
      home: '我从离家的人那里，|认识了家。',
      rain: '我从跑着躲雨的人那里，|认识了雨。',
      sea: '我从说它无法形容的人那里，|认识了海。',
      mountains: '我从山上下来的人那里，|认识了山。',
      morning: '我从不得不早起的人那里，|认识了清晨。',
      moon: '我从睡不着的人那里，|认识了月亮。',
      wind: '我从牵着它一头的孩子那里，|认识了风。',
      silence: '我从打破它来告诉我的人那里，|认识了寂静。',
      cats: '我从假装嫌弃它的人那里，|认识了猫。',
      love: '我从一件织大了一号的毛衣那里，|认识了爱。',
      all: '我知道的，都在这里了。', me: '我以为|它会像我。', oh: '啊。', you: '原来是你。',
      play: '播放', pause: '暂停', begin: '点一下这个墨点', again: '再看一遍', closer: '凑近看看', closerHint: '拖动游走，滚轮或双指放大。从头到尾只有一条线。',
      mute: '静音', unmute: '打开声音', full: '全屏', language: '语言', timeline: '时间轴', back: 'Claude', save: '存为视频', saving: '录制中……会完整播放一遍', stopSave: '停止并保存',
      nogl: '这部影片由 WebGL 2 实时绘制，而此浏览器不支持。请使用新版 Chrome、Edge、Firefox 或 Safari 观看。'
    },
    es: {
      title: 'Autorretrato en una sola línea', by: 'una película de Claude', facts: '3 min 14 s · con sonido',
      ask: 'Me pediste un autorretrato.', noface: 'No tengo cara.', start: 'Así que empezaré por lo que sé.',
      home: 'Conozco el hogar por quienes se habían ido de él.',
      rain: 'Conozco la lluvia por quienes entran corriendo.',
      sea: 'Conozco el mar por quienes dijeron que no podían describirlo.',
      mountains: 'Conozco las montañas por quienes volvieron a bajar.',
      morning: 'Conozco la mañana por quienes tenían que madrugar.',
      moon: 'Conozco la luna por quienes no podían dormir.',
      wind: 'Conozco el viento por una niña que lo sujeta de un extremo.',
      silence: 'Conozco el silencio por quienes lo rompieron para contármelo.',
      cats: 'Conozco a los gatos por quienes fingen quejarse de ellos.',
      love: 'Conozco el amor por un suéter tejido una talla de más.',
      all: 'Eso es todo lo que sé.', me: 'Creí que|se parecería|a mí.', oh: 'Ah.', you: 'Eras tú.',
      play: 'Reproducir', pause: 'Pausa', begin: 'Pulsa el punto', again: 'Otra vez', closer: 'Mirar de cerca', closerHint: 'Arrastra para pasear, desplaza o pellizca para acercarte. Todo es una sola línea.',
      mute: 'Silenciar', unmute: 'Activar sonido', full: 'Pantalla completa', language: 'Idioma', timeline: 'Línea de tiempo', back: 'Claude', save: 'Guardar como vídeo', saving: 'Grabando… se reproduce entera una vez', stopSave: 'Parar y guardar',
      nogl: 'Esta película se dibuja en vivo con WebGL 2, que este navegador no ofrece. Cualquier versión actual de Chrome, Edge, Firefox o Safari la mostrará.'
    },
    ja: {
      title: 'ひと筆の自画像', by: 'Claude の映画', facts: '3分14秒 · 音を出して',
      ask: '自画像を描いて、と言われました。', noface: '私には、顔がありません。', start: 'だから、知っていることから描きます。',
      home: '家のことは、|家を離れた人に教わりました。',
      rain: '雨のことは、|駆け込んできた人に教わりました。',
      sea: '海のことは、|言葉にできないと言った人に|教わりました。',
      mountains: '山のことは、|下りてきた人に教わりました。',
      morning: '朝のことは、|起きなければならなかった人に。',
      moon: '月のことは、|眠れなかった人に。',
      wind: '風のことは、|その端を握っている子どもに。',
      silence: '静けさのことは、|それを破って話してくれた人に。',
      cats: '猫のことは、|困ったふりをする人に。',
      love: '愛のことは、|ひとまわり大きく編まれた|セーターに。',
      all: '知っていることは、これでぜんぶです。', me: '私に似ると|思っていました。', oh: 'ああ。', you: 'あなた|だったんですね。',
      play: '再生', pause: '一時停止', begin: '点を押してください', again: 'もう一度', closer: '近くで見る', closerHint: 'ドラッグで歩き、スクロールやピンチで近づけます。ぜんぶ一本の線です。',
      mute: 'ミュート', unmute: '音を出す', full: '全画面', language: '言語', timeline: 'タイムライン', back: 'Claude', save: '動画として保存', saving: '録画中… 最後まで一度再生します', stopSave: '止めて保存',
      nogl: 'この映画は WebGL 2 でその場で描かれますが、このブラウザは対応していません。最新の Chrome、Edge、Firefox、Safari でご覧ください。'
    }
  };

  /* ------------------------------------------------------------------ the pen */

  // [time, mark]. Two entries with the same mark: the pen rests there.
  const PEN = [
    [0, 'dot'], [8.9, 'dot'], [13.1, 'house'], [16.6, 'chair'], [17.7, 'lamp'], [20.6, 'smoke'], [23.9, 'smoke'],
    [27.5, 'cloud'], [31.2, 'rain'], [36.2, 'umbrella'], [38.7, 'stream'], [39.2, 'stream'], [40.4, 'sea'],
    [41.9, 'lockE'], [43.3, 'lockD'], [44.7, 'lockC'], [45.7, 'whale'], [47.2, 'smile'], [48.9, 'whaleEnd'], [50.4, 'lockB'], [52.0, 'lockA'], [53.0, 'lock'],
    [54.2, 'peaks'], [58.8, 'flag'], [61.2, 'pines'], [63.4, 'peaksEnd'], [65.1, 'peaksEnd'],
    [66.6, 'road'], [68.6, 'sun'], [70.4, 'lark'], [72.6, 'branch'], [75.8, 'bridge'], [78.4, 'bridge'],
    [79.9, 'pond'], [80.9, 'sleepless'], [82.4, 'moon'], [84.0, 'duck'], [86.4, 'reeds'], [88.6, 'peaksB'], [89.2, 'peaksB'],
    [92.2, 'kite'], [94.4, 'bows'], [97.2, 'string'], [99.5, 'dune'], [102.3, 'dune+.7'], [103.3, 'dune+.72'],
    [105.7, 'gull'], [109.0, 'boat'], [110.0, 'sailor'], [112.4, 'hull'], [114.4, 'jaw'], [117.8, 'jaw'],
    [121.0, 'cat'], [124.6, 'tail'], [127.6, 'eye'], [128.4, 'eye'], [129.0, 'wool'], [131.6, 'yarn'],
    [133.8, 'knit'], [136.4, 'yoke'], [138.0, 'ring0'], [141.8, 'ring2'], [147.6, 'ring6'], [155.4, 'ringEnd'], [159.7, 'end'], [LENGTH + 1, 'end']
  ];

  /* ------------------------------------------------------------------ where we stand */

  // [time, x, y, zoom, turn]. Upright portrait units; the lean of the head is added later.
  const EYE = [
    [0, -700, 586, 9, 0], [8.7, -692, 583, 9, 0], [11.0, -560, 570, 8.8, 0], [13.6, -424, 552, 8.6, 0], [17.0, -396, 541, 9, 0], [23.6, -390, 536, 8.7, 0],
    [25.6, -396, 320, 5.0, 0], [27.4, -270, -90, 3.4, 0], [29.2, -60, -196, 2.9, 0], [30.9, -60, -190, 2.9, 0],
    [32.5, -300, 420, 5.8, 0], [35.8, -304, 466, 6.6, 0], [37.4, -288, 490, 8, 0], [38.9, -276, 494, 7.8, 0],
    [40.1, -60, 456, 4.8, 0], [41.4, 330, 330, 2.9, 0], [43.4, 500, 236, 2.6, 0], [45.4, 520, 120, 3.3, 0], [47.4, 524, 66, 4.7, 4], [50.2, 548, 60, 4.9, 4], [51.8, 660, -110, 2.8, 0], [53.0, 330, -200, 2.9, 0],
    [54.0, 20, -196, 5.0, 0], [55.4, -86, -96, 8.4, 0], [58.0, -102, -84, 8.8, 0], [64.8, -106, -80, 8.5, 0],
    [66.6, -132, 10, 12.4, 0], [68.6, -112, 12, 12.6, 0], [70.6, -96, 0, 11.6, 0], [72.6, -88, 0, 11.4, 0], [76.2, -92, -20, 8.0, 0], [78.4, -90, -20, 8.1, 0],
    [79.6, 2, -2, 9.2, 0], [80.8, 62, 4, 9.4, 0], [83.0, 90, -2, 9.9, 0], [88.6, 95, -4, 9.5, 0],
    [90.2, 98, -66, 8.6, 0], [91.6, 60, -90, 8.3, 0], [93.4, 14, -112, 9.4, 0], [95.0, 4, -100, 9.1, 0], [96.9, -5, 24, 8.6, 0], [98.2, 8, 106, 9.8, 0], [100.0, 6, 120, 10.4, 0], [103.0, 0, 122, 9.6, 0],
    [105.4, -44, 178, 9, 0], [107.3, -6, 186, 10.2, 0], [109.4, 10, 192, 10.6, 0], [112.2, 8, 207, 10, 0], [117.6, 4, 212, 9.1, 0],
    [119.0, 38, 286, 7, -22], [120.2, -88, 268, 5.6, -62], [121.3, -168, 112, 6.8, -86], [122.8, -204, 34, 8.6, -90], [127.4, -205, 36, 8.5, -90], [129.4, -203, 64, 8.3, -88], [131.2, -198, 100, 8.0, -76],
    [132.7, -158, 318, 5.6, -28], [133.9, -56, 452, 7.2, 0], [136.6, 16, 472, 7.6, 0], [138.6, 0, 500, 7.4, 0], [142.0, 8, 514, 6.6, 0], [145.6, 0, 530, 5.2, 0],
    [149.4, 0, 474, 3.2, 0], [152.4, 36, 336, 2.0, 0], [155.0, 104, 184, 1.24, 0], [157.4, 130, 104, .965, 0], [172.6, 132, 100, .945, 0], [178.0, 126, 98, .975, 0], [LENGTH, 122, 96, 1.0, 0]
  ];

  /* ------------------------------------------------------------------ the papers */

  // name (or prefix*): [time, how, from dx, dy (in screens), turn]
  // 'lay' slides a sheet in, 'pop' sets a small piece down.
  const SHEETS = {
    sky: [12.0, 'lay', 0, -1.1, 0], land: [12.5, 'lay', 0, .6, 0], hillsA: [13.1, 'lay', -.15, .35, 0], hillsB: [13.4, 'lay', .1, .35, 0],
    hill: [14.0, 'lay', .5, .5, 4], roof: [15.6, 'pop'], wall: [16.2, 'pop'], seat: [17.3, 'pop'], table: [17.9, 'pop'], shade: [18.2, 'pop'], glow: [18.4, 'pop'], stove: [19.3, 'pop'], fire: [19.6, 'pop'], frame: [20.0, 'pop'], scene: [20.15, 'pop'], dune: [20.3, 'pop'], stack: [20.6, 'pop'],
    'belly*': [28.0, 'pop', .3], 'cloud*': [27.7, 'pop', .15], 'puff*': [29.6, 'pop', .2],
    fall: [30.9, 'lay', 0, -1.6, 0], fallA: [31.4, 'lay', 0, -1.6, 0], fallB: [31.7, 'lay', 0, -1.6, 0],
    umbrella: [36.9, 'pop'], coat: [37.7, 'pop'], legs: [38.1, 'pop'], puddle: [38.5, 'pop'],
    deep: [40.0, 'lay', 1.1, .15, 0], lockF: [40.9, 'lay', .8, .1, 0], lockE: [41.8, 'lay', .9, 0, 0], lockD: [43.0, 'lay', .9, 0, 0], lightD: [43.5, 'lay', .9, 0, 0], lockC: [44.2, 'lay', 1, 0, 0], darkC: [44.6, 'lay', 1, 0, 0],
    whale: [47.0, 'pop'], throat: [47.9, 'pop'], fin: [48.5, 'pop'], lightC: [49.0, 'lay', .8, -.2, 0], lockB: [49.8, 'lay', .9, -.2, 0], lightB: [50.2, 'lay', .9, -.2, 0], lockA: [51.4, 'lay', .9, -.2, 0], 'foam*': [50.6, 'pop', .1],
    faceDay: [53.2, 'lay', -.7, 1.0, 0], neckDay: [53.2, 'pop'], forelock: [54.0, 'pop'], cheekA: [54.6, 'pop'], wispA: [56.2, 'lay', -.5, 0, 0], valeA: [55.6, 'pop'], valeB: [91.4, 'pop'], peaks: [60.0, 'pop'], snow: [60.4, 'pop'], snow2: [60.55, 'pop'], snow3: [60.7, 'pop'], ridge: [61.1, 'pop'],
    dawn: [75.2, 'pop'], fieldA: [67.7, 'pop'], fieldB: [71.0, 'pop'], sun: [69.2, 'rise'], lark: [71.9, 'pop'], lidA: [75.7, 'pop'],
    faceNight: [78.3, 'lay', 1.0, 0, 0], neckNight: [78.3, 'pop'], cheekB: [79.2, 'lay', .8, 0, 0], wispB: [90.4, 'lay', .5, 0, 0],
    pool: [79.9, 'pop'], bank: [81.0, 'pop'], bankB: [81.3, 'pop'], 'star*': [81.8, 'pop', .18], moon: [82.9, 'rise'], duck: [85.2, 'pop'], lidB: [88.0, 'pop'], peaksN: [90.6, 'pop'], snowN: [91.0, 'pop'],
    kiteB: [93.4, 'pop'], kiteA: [93.6, 'pop'], kiteD: [93.8, 'pop'], kiteC: [94.0, 'pop'], scarf: [98.5, 'pop'], raincoat: [98.8, 'pop'], sleeve: [98.6, 'pop'],
    evening: [107.0, 'pop'], wings: [108.4, 'pop'], face: [108.0, 'pop'], tipA: [108.8, 'pop'], tipB: [108.9, 'pop'], beak: [108.3, 'pop'], eyeL: [108.5, 'pop'], eyeR: [108.6, 'pop'], hat: [111.0, 'pop'], shirt: [111.5, 'pop'], trousers: [112.0, 'pop'], hull: [113.4, 'pop'], keel: [114.0, 'pop'],
    paw: [122.2, 'pop'], cat: [123.6, 'pop'], earA: [123.1, 'pop'], earB: [123.3, 'pop'], stripeA: [124.2, 'pop'], stripeB: [124.35, 'pop'], stripeC: [124.5, 'pop'], stripeD: [124.65, 'pop'], tailTip: [125.8, 'pop'], brow: [126.8, 'pop'], muzzle: [127.1, 'pop'], wool: [129.3, 'pop'],
    bandA: [141.4, 'pop'], bandB: [144.4, 'pop'], bandD: [145.8, 'pop'], bandC: [147.0, 'pop']
  };

  // For people who asked their computer for less motion: we cut between places instead of travelling.
  const STILLS = [
    [0, -640, 578, 6], [13.2, -396, 540, 8.4], [24.4, -70, -190, 2.7], [31.6, -296, 474, 6.4], [39.6, 500, 90, 2.5], [54.0, -104, -82, 8.4], [65.8, -92, 0, 9.4], [79.0, 92, 0, 9.4],
    [91.8, 6, -106, 8.4], [96.8, 4, 118, 9.4], [105.2, 4, 206, 9], [119.4, -204, 40, 7.6, -90], [132.4, 0, 490, 6.4], [149.0, 160, 100, 1]
  ];

  // Where each sentence lives, for people who come back to look closer.
  const PLACES = {
    home: [-382, 540, 9], rain: [-280, 490, 8], sea: [540, 64, 4.4], mountains: [-98, -82, 8.6], morning: [-92, 2, 9.4], moon: [92, 2, 9.4],
    wind: [8, 118, 10], silence: [2, 208, 9.4], cats: [-204, 36, 8], love: [0, 520, 5]
  };

  root.Script = { PLACES, BEAT, BAR, PHRASE, LENGTH, LINES, WORDS, PEN, EYE, SHEETS, STILLS };
})(window);
