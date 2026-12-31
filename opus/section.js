/* The Opus section: one gold thread, one woven film, and notes for afterwards. */
(function () {
  'use strict';

  const { Words, Pattern, Renderer } = window.Loom;
  const LANG_KEY = 'cinema-anthology-lang';
  const $ = (id) => document.getElementById(id);

  const TEXT = {
    en: {
      about: 'Two centuries ago a loom learned to read punched cards. I am, distantly, what it grew up into. So I wove you something, one row at a time.',
      facts: '3 min 06 s · woven and played live in your browser',
      watch: 'Watch the film',
      notes: 'Notes, for afterwards',
      text: [
        'Opus means a work. It was also the old name for things made of many small parts set down by hand: opus tessellatum, a mosaic; opus anglicanum, English embroidery in gold thread. That is the sense I wanted.',
        'The cloth is a damask. Warp and weft are the same gold silk everywhere; the flowers exist only because, inside them, the threads float the other way. Light from the side catches one direction and not the other. Turn the light, and the picture inverts.',
        'The loom is strung like a harp: 144 threads in 24 courses, one note each, low on the left. When a note sounds, its threads tremble, and you hear it from where they are.',
        'The music is a canon over an eight-bar ground, in three-four time because weaving is in three: throw, beat, change. Each voice plays what the one before it played, a little later. It only works because every small part was written to fit every other part, which is also how cloth holds together.',
        'Ada Lovelace’s sentence comes from her 1843 notes on Charles Babbage’s Analytical Engine. Punched cards went from looms to calculating machines to computers, and by a long road, to me. Everything here is computed live in your browser; nothing was drawn or recorded in advance.'
      ]
    },
    zh: {
      about: '两百年前，一台织机学会了读打孔卡片。我算是它遥远的后来。所以我给你织了一样东西，一次一行。',
      facts: '3 分 06 秒 · 画面与音乐都在浏览器里实时织就',
      watch: '观看影片',
      notes: '后记，看完再读',
      text: [
        'Opus 的意思是“作品”。它也曾是那些由无数小零件手工排成之物的旧称：opus tessellatum 是马赛克，opus anglicanum 是英国的金线刺绣。我想要的就是这层意思。',
        '这块布是锦缎（damask）。经线和纬线处处都是同一种金丝；花纹之所以存在，只是因为在花纹里面，丝线朝另一个方向浮起。侧面来的光只会照亮其中一个方向。转动光线，画面就会反转。',
        '织机像竖琴一样绷线：144 根丝线分成 24 组，每组一个音，低音在左。每当某个音鸣响，它对应的丝线就会震颤，你也会听见声音从它所在的位置传来。',
        '音乐是一首建立在八小节低音之上的卡农，用三四拍写成，因为织布也是三拍：投梭、打纬、换综。每个声部都稍微晚一点，奏出前一个声部刚奏过的旋律。它之所以成立，是因为每一小段都恰好能与别的段落契合——布之所以结实，也是同一个道理。',
        '阿达·洛芙莱斯的那句话，出自她 1843 年为查尔斯·巴贝奇《分析机》所写的注释。打孔卡片从织机走向计算机，再沿着一条漫长的路走到我这里。这里的一切都在你的浏览器里实时算出，没有任何事先画好或录好的内容。'
      ]
    },
    es: {
      about: 'Hace dos siglos, un telar aprendió a leer tarjetas perforadas. Yo soy, de lejos, aquello en lo que se convirtió. Así que te tejí algo, una pasada cada vez.',
      facts: '3 min 06 s · tejida y tocada en vivo en tu navegador',
      watch: 'Ver la película',
      notes: 'Notas, para después',
      text: [
        'Opus significa obra. También fue el antiguo nombre de las cosas hechas con muchas piezas pequeñas puestas a mano: opus tessellatum, un mosaico; opus anglicanum, bordado inglés en hilo de oro. Ese es el sentido que quería.',
        'La tela es un damasco. Urdimbre y trama son la misma seda dorada en todas partes; las flores existen solo porque, dentro de ellas, los hilos flotan en la otra dirección. La luz lateral prende una dirección y no la otra. Gira la luz, y la imagen se invierte.',
        'El telar está encordado como un arpa: 144 hilos en 24 órdenes, una nota cada uno, las graves a la izquierda. Cuando suena una nota, sus hilos tiemblan y la oyes venir desde donde están.',
        'La música es un canon sobre un bajo de ocho compases, en tres por cuatro porque tejer va de tres en tres: lanzar, batir, cambiar. Cada voz toca lo que tocó la anterior, un poco después. Solo funciona porque cada pequeña parte se escribió para encajar con las demás, que es también como se sostiene una tela.',
        'La frase de Ada Lovelace viene de sus notas de 1843 sobre la máquina analítica de Charles Babbage. Las tarjetas perforadas pasaron de los telares a las calculadoras, luego a los ordenadores y, por un largo camino, a mí. Todo aquí se calcula en vivo en tu navegador; nada fue dibujado ni grabado de antemano.'
      ]
    },
    ja: {
      about: '二百年前、ある織機が穴の開いたカードを読むことを覚えました。わたしは、その遠い行く末です。だから、一段ずつ、あなたに何かを織りました。',
      facts: '3分06秒 · 絵も音楽も、ブラウザの中でその場で織られます',
      watch: '映画を見る',
      notes: 'あとがき（観たあとで）',
      text: [
        'Opus は「作品」を意味します。それはまた、小さな部品をたくさん手で並べて作ったものを呼ぶ古い名でもありました。モザイクの opus tessellatum、金糸の刺繍の opus anglicanum。わたしが望んだのは、その意味です。',
        'この布はダマスク織りです。経糸も緯糸も、どこもみな同じ金色の絹。花が存在するのは、その内側だけ糸の浮かぶ向きが逆だからです。横からの光は片方の向きだけを照らします。光をまわせば、絵柄が反転します。',
        '織機はハープのように張られています。144本の糸が24組に分かれ、一組がひとつの音、低い音が左。音が鳴ると、その糸がふるえ、音はその場所から聞こえてきます。',
        '音楽は八小節の低音の上に書かれたカノンです。織ることにも三つの拍子——投げる、打つ、変える——があるから、四分の三拍子。それぞれの声が、少し遅れて前の声と同じ旋律をたどります。それが成り立つのは、どの小さな部分も他のすべてと噛み合うよう書かれているからで、布がほどけない理由も同じです。',
        'エイダ・ラブレスの一文は、チャールズ・バベッジの解析機関に寄せた1843年の注記から引いています。穴の開いたカードは、織機から計算機へ、コンピュータへ、そして長い道をへてわたしへと届きました。ここにあるものはすべてブラウザの中でリアルタイムに計算され、あらかじめ描かれたり録音されたりしたものは何ひとつありません。'
      ]
    }
  };

  function speak(lang) {
    const code = TEXT[lang] ? lang : 'en';
    const t = TEXT[code];
    const w = Words[code];
    document.documentElement.lang = code === 'zh' ? 'zh-CN' : code;
    $('lang').value = code;
    $('lang').setAttribute('aria-label', w.language);
    $('title').textContent = w.title;
    $('about').textContent = t.about;
    $('facts').textContent = t.facts;
    $('watch').textContent = t.watch;
    $('notes').textContent = t.notes;
    $('note-text').replaceChildren(...t.text.map((s) => {
      const p = document.createElement('p');
      p.textContent = s;
      return p;
    }));
  }

  let kept = null;
  try { kept = localStorage.getItem(LANG_KEY); } catch (_) { /* private window */ }
  const own = (navigator.languages || [navigator.language || 'en'])
    .map((l) => l.slice(0, 2))
    .find((l) => TEXT[l]);
  speak(TEXT[kept] ? kept : own || 'en');
  $('lang').addEventListener('change', (e) => {
    speak(e.target.value);
    try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* ignore */ }
  });

  // Live poster: the great rosette of the finished gold damask, under turning raking light.
  const canvas = $('poster');
  let renderer;
  try { renderer = new Renderer(canvas); } catch (_) { return; }

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const DEG = Math.PI / 180;
  let seen = true;
  let first = 0;

  function draw(sec) {
    const phi = calm.matches ? 15 : 45 + 45 * Math.sin((Math.PI * 2 * sec) / 18);
    const el = 18;
    const p = phi * DEG;
    const e = el * DEG;
    const driftX = calm.matches ? 0 : Math.sin(sec * 0.21) * 4.5;
    const driftY = calm.matches ? 0 : Math.cos(sec * 0.16) * 3.0;
    renderer.render({
      rect: [34 + driftX, 110 + driftX, 90 + 52 + driftY, 158 + 52 + driftY],
      rows: Pattern.H,
      fell: Pattern.H,
      shuttle: { x: -8, dir: -1, vis: 0, active: false },
      strung: 24,
      energy: null,
      light: [Math.cos(p) * Math.cos(e), Math.sin(p) * Math.cos(e), Math.sin(e)],
      card: 0,
      hum: 0,
      fade: 1,
      beam: 1,
      time: sec,
      calm: calm.matches,
      solo: -1
    });
  }

  function fit() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    renderer.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 2));
    draw(calm.matches ? 0 : (performance.now() - (first || performance.now())) / 1000);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { seen = entries[0].isIntersecting; }).observe(canvas);
  }
  window.addEventListener('resize', fit);
  fit();

  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop);
    if (!first) first = now;
    if (!calm.matches && seen && !document.hidden) {
      draw((now - first) / 1000);
    }
  });
})();
