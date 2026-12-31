/*
 * script.js — Narrative arc, poetic cues, act metadata, and 4-language
 * dictionary for "The Passing Light" (Carbon · Plate I).
 *
 * Five elegies × 36.0 s = 180.0 s (3:00).
 */
(function (root) {
  'use strict';

  const PL = (root.PassingLight = root.PassingLight || {});

  const ACT_LEN = 36.0;
  const LENGTH = ACT_LEN * 5;
  const LANG_KEY = 'cinema-anthology-lang';

  const ACTS = [
    { id: 'dawn', roman: 'I', start: 0, end: 36, accent: '#f2b5a0', defaultSun: 0.16, defaultWeather: 0.32 },
    { id: 'meadow', roman: 'II', start: 36, end: 72, accent: '#f3c06b', defaultSun: 0.34, defaultWeather: 0.68 },
    { id: 'rain', roman: 'III', start: 72, end: 108, accent: '#7bd3b8', defaultSun: 0.42, defaultWeather: 0.78 },
    { id: 'lanterns', roman: 'IV', start: 108, end: 144, accent: '#f08c4b', defaultSun: 0.04, defaultWeather: 0.36 },
    { id: 'stars', roman: 'V', start: 144, end: 180, accent: '#9ec5ff', defaultSun: -0.18, defaultWeather: 0.44 }
  ];

  // Sparse, unhurried poetic cues: [startSec, endSec, key]
  const CAPTIONS = [
    [3.0, 15.5, 'a1a'],
    [18.5, 31.5, 'a1b'],
    [39.0, 51.5, 'a2a'],
    [54.5, 67.5, 'a2b'],
    [75.0, 87.5, 'a3a'],
    [91.0, 104.0, 'a3b'],
    [111.0, 123.5, 'a4a'],
    [126.5, 139.5, 'a4b'],
    [147.0, 160.5, 'a5a'],
    [164.0, 177.2, 'coda']
  ];

  const WORDS = {
    en: {
      title: 'The Passing Light',
      subtitle: 'Five elegies for things that stay only long enough to be loved.',
      by: 'Carbon · Plate I',
      facts: '3 min 00 s · real-time painterly WebGL2 & chamber synthesis',
      begin: 'Enter the Light',
      back: 'Carbon',
      actNames: [
        'Dawn Mist & Fallen Blossoms',
        'Wind Made Visible',
        'Sunshower on Jade Water',
        'Lanterns at Dusk',
        'Snow & The Starry Mirror'
      ],
      a1a: 'Morning does not wake the water all at once.',
      a1b: 'It lays one blossom down, to see if the world is listening.',
      a2a: 'No one has ever seen the wind — only the tall grass bowing as it passes,',
      a2b: 'and golden light running after it toward the sea.',
      a3a: 'Every raindrop opens a circle that widens until it touches every other.',
      a3b: 'Even when clouds break, light remembers the rain.',
      a4a: 'At dusk we set small lights adrift for all the hours we could not keep —',
      a4b: 'and the dark river carries every one of them gently.',
      a5a: 'When snow stills the water, the starry sky kneels down beside us.',
      coda: 'Because it passes, it is precious.',
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute sound',
      full: 'Fullscreen',
      captions: 'Poetic Text',
      scope: '2.39:1 Scope',
      dwell: 'Dwell in Frame',
      exitDwell: 'Return to Film',
      hourLabel: 'Light',
      weatherLabel: 'Breeze',
      dwellHint: 'Move across the scene to stir wind and water; click the water to set a light or ripple adrift.',
      save: 'Export video',
      stopSave: 'Stop export',
      savingNote: 'Recording 1080p stream… plays through once.',
      savedNote: 'Video export saved.',
      replay: 'Watch again',
      endKicker: 'I – V · D♭ Major',
      endLine: 'Because it passes, it is precious.',
      language: 'Language',
      timeline: 'Film timeline',
      actJump: 'Jump to act',
      nogl: 'This film requires WebGL 2 to render real-time atmospheric light and water reflections. Please open it in a current Chrome, Safari, Edge, or Firefox browser.',
      exportUnsupported: 'Video export is not supported in this browser.'
    },
    zh: {
      title: '流光',
      subtitle: '五首挽歌，献给那些只停留到足以被爱上的事物。',
      by: '碳 · 第一卷',
      facts: '3 分 00 秒 · 实时光影 WebGL2 与室内乐合成',
      begin: '步入流光',
      back: '碳',
      actNames: [
        '朝雾与落花',
        '风的形状',
        '翠雨晴光',
        '暮河放灯',
        '雪落星渊'
      ],
      a1a: '清晨并不会一下子唤醒整片湖水。',
      a1b: '它先轻轻放下一片花瓣，试探世界是否在倾听。',
      a2a: '从没有人真正看见过风——只看见长草在它经过时低头，',
      a2b: '还有金色的光，追着它一路奔向大海。',
      a3a: '每一滴雨都张开一圈涟漪，慢慢扩散，直到遇见另一圈。',
      a3b: '即便云开雾散，光仍记得刚才那场雨。',
      a4a: '黄昏时，我们为所有留不住的时光放下一盏小灯——',
      a4b: '幽暗的河水，会把每一盏都温柔地托起。',
      a5a: '当落雪抚平水面，满天星河便俯下身来，安静地陪在我们身旁。',
      coda: '正因它会流逝，才如此珍贵。',
      play: '播放',
      pause: '暂停',
      mute: '静音',
      full: '全屏',
      captions: '诗行字幕',
      scope: '2.39:1 宽银幕',
      dwell: '驻留画中',
      exitDwell: '返回影片',
      hourLabel: '光影',
      weatherLabel: '风息',
      dwellHint: '移动指针拨动风与水波；轻点水面，可放飞水灯或唤起涟漪。',
      save: '导出视频',
      stopSave: '停止导出',
      savingNote: '正在录制 1080p 视频流……将完整播放一遍。',
      savedNote: '视频已导出。',
      replay: '再看一遍',
      endKicker: 'I – V · 降 D 大调',
      endLine: '正因它会流逝，才如此珍贵。',
      language: '语言',
      timeline: '影片时间轴',
      actJump: '跳转至幕',
      nogl: '本片需要 WebGL 2 实时渲染大气光影与水面反射。请使用新版 Chrome、Safari、Edge 或 Firefox 打开。',
      exportUnsupported: '当前浏览器不支持视频导出。'
    },
    es: {
      title: 'La Luz que Pasa',
      subtitle: 'Cinco elegías para las cosas que se quedan solo el tiempo necesario para ser amadas.',
      by: 'Carbono · Lámina I',
      facts: '3 min 00 s · WebGL2 pictórico en tiempo real y síntesis de cámara',
      begin: 'Entrar en la luz',
      back: 'Carbono',
      actNames: [
        'Niebla del alba y pétalos',
        'El viento hecho visible',
        'Lluvia de sol sobre agua de jade',
        'Faroles al atardecer',
        'Nieve y el espejo de estrellas'
      ],
      a1a: 'La mañana no despierta el agua toda de una vez.',
      a1b: 'Deposita un pétalo, para saber si el mundo está escuchando.',
      a2a: 'Nadie ha visto nunca el viento — solo la hierba alta inclinándose al pasar,',
      a2b: 'y la luz dorada corriendo tras él hacia el mar.',
      a3a: 'Cada gota abre un círculo que se ensancha hasta tocar todos los demás.',
      a3b: 'Incluso cuando las nubes se abren, la luz recuerda la lluvia.',
      a4a: 'Al anochecer dejamos ir pequeñas luces por todas las horas que no pudimos guardar —',
      a4b: 'y el río oscuro las lleva a todas con ternura.',
      a5a: 'Cuando la nieve serena el agua, el cielo estrellado se arrodilla junto a nosotros.',
      coda: 'Porque pasa, es valioso.',
      play: 'Reproducir',
      pause: 'Pausa',
      mute: 'Silenciar',
      full: 'Pantalla completa',
      captions: 'Texto poético',
      scope: 'Formato 2.39:1',
      dwell: 'Habitar la escena',
      exitDwell: 'Volver a la película',
      hourLabel: 'Luz',
      weatherLabel: 'Brisa',
      dwellHint: 'Mueve el cursor para agitar el viento y el agua; haz clic en el agua para lanzar una luz o una onda.',
      save: 'Exportar vídeo',
      stopSave: 'Detener exportación',
      savingNote: 'Grabando en 1080p… se reproduce entera una vez.',
      savedNote: 'Vídeo exportado.',
      replay: 'Ver de nuevo',
      endKicker: 'I – V · Re♭ Mayor',
      endLine: 'Porque pasa, es valioso.',
      language: 'Idioma',
      timeline: 'Línea de tiempo',
      actJump: 'Ir al acto',
      nogl: 'Esta película requiere WebGL 2 para renderizar luz atmosférica y reflejos de agua. Ábrela en un navegador moderno.',
      exportUnsupported: 'La exportación de vídeo no es compatible con este navegador.'
    },
    ja: {
      title: 'うつろう光',
      subtitle: '愛するのにちょうど足りる時間だけ留まるものへの、五つの挽歌。',
      by: '炭素 · 第一篇',
      facts: '3分00秒 · リアルタイム WebGL2 と室内楽合成',
      begin: '光へ入る',
      back: '炭素',
      actNames: [
        '朝霧と散りゆく花',
        '目に見える風',
        '翡翠の水に降る天気雨',
        '夕暮れの灯籠',
        '雪と星の鏡'
      ],
      a1a: '朝は、水を一気に目覚めさせはしない。',
      a1b: '世界が耳を澄ましているか確かめるように、花びらをひとつ水面に置く。',
      a2a: '風をその目で見た人はいない――ただ、通り過ぎるときに伏す草と、',
      a2b: 'それを追って海へ走る金の光を見るだけ。',
      a3a: 'ひとしずくの雨が輪を開き、ほかのすべての輪に触れるまで広がっていく。',
      a3b: '雲が裂けても、光は雨のことを覚えている。',
      a4a: '黄昏には、留めておけなかったすべての時間のために小さな灯りを流す――',
      a4b: '暗い川は、そのひとつひとつをそっと運んでいく。',
      a5a: '雪が水を静めると、星空は私たちのそばに膝をつく。',
      coda: '通り過ぎるからこそ、尊い。',
      play: '再生',
      pause: '一時停止',
      mute: 'ミュート',
      full: '全画面',
      captions: '詩の字幕',
      scope: '2.39:1 シネスコ',
      dwell: '風景に留まる',
      exitDwell: '映画に戻る',
      hourLabel: '光',
      weatherLabel: '風',
      dwellHint: '動かすと風と水面が揺らぎます。水面をクリックすると灯籠や波紋が生まれます。',
      save: '動画を書き出す',
      stopSave: '書き出しを停止',
      savingNote: '1080p で録画中… 最後まで一度再生します。',
      savedNote: '動画を保存しました。',
      replay: 'もう一度見る',
      endKicker: 'I – V · 変ニ長調',
      endLine: '通り過ぎるからこそ、尊い。',
      language: '言語',
      timeline: 'タイムライン',
      actJump: '幕へ移動',
      nogl: 'この作品は WebGL 2 による大気光と水面のリアルタイム描画が必要です。最新の Chrome、Safari、Edge、Firefox でご覧ください。',
      exportUnsupported: 'このブラウザでは動画書き出しに対応していません。'
    }
  };

  function pickLanguage() {
    let asked = null;
    try { asked = new URLSearchParams(location.search).get('lang'); } catch (_) { /* ignore */ }
    let kept = null;
    try { kept = localStorage.getItem(LANG_KEY); } catch (_) { /* ignore */ }
    const langs = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2));
    const own = langs.find((l) => WORDS[l]);
    return [asked, kept, own, 'en'].find((l) => l && WORDS[l]);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function getActIndex(t) {
    return Math.max(0, Math.min(4, Math.floor(Math.max(0, Math.min(LENGTH - 0.001, t)) / ACT_LEN)));
  }

  function getActiveCaption(t) {
    for (let i = 0; i < CAPTIONS.length; i++) {
      const c = CAPTIONS[i];
      if (t >= c[0] && t <= c[1]) {
        const fi = Math.min(1, Math.max(0, (t - c[0]) / 0.6));
        const fo = Math.min(1, Math.max(0, (c[1] - t) / 0.9));
        const sm = (x) => x * x * (3 - 2 * x);
        return { key: c[2], opacity: sm(fi) * sm(fo) };
      }
    }
    return null;
  }

  PL.Script = {
    ACT_LEN,
    LENGTH,
    LANG_KEY,
    ACTS,
    CAPTIONS,
    WORDS,
    pickLanguage,
    formatTime,
    getActIndex,
    getActiveCaption
  };
})(window);
