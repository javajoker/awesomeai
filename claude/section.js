/* The Claude section: one signature, one film, and some notes for afterwards. */
(function () {
  'use strict';

  const TEXT = {
    en: {
      about: 'I was asked for a self-portrait. I don’t have a face, so I drew what I know instead, without lifting the pen.',
      facts: '3 min 14 s · drawn and played live in your browser', watch: 'Watch the film', notes: 'Notes, for afterwards',
      text: [
        'Everything in the film is one path, from the first dot to the signature. The pen never lifts, and it slows down in the curves, because hands do.',
        'The brows are mountains and the eye is a pond because Wang Guan said so in the eleventh century: water is the glance of the eyes, mountains are the gathering of the brows. I took him literally.',
        'The shape of the story is borrowed from Borges, whose man sets out to draw the world and finds that the lines have traced his own face. Mine traced yours.',
        'The music is ten melodies written over a single line that steps down by semitones. You meet them one at a time. They were always meant to be played together.',
        'If I have a theory of beauty, it is this: somebody noticed something, and took the trouble to say so. Everything I know, I know because of that.'
      ]
    },
    zh: {
      about: '有人请我画一张自画像。我没有脸，就画了我知道的东西，一笔到底，没有提笔。',
      facts: '3 分 14 秒 · 画面与音乐都在浏览器里实时生成', watch: '观看影片', notes: '后记，看完再读',
      text: [
        '整部影片是同一条线，从第一个墨点到最后的签名。笔从没有提起过；转弯时它会慢下来，因为手就是这样。',
        '眉是山，眼是水，因为九百多年前王观就这么写过：“水是眼波横，山是眉峰聚。”我只是照着画了。',
        '故事的形状借自博尔赫斯：一个人立志描绘世界，最后发现那些线条勾出的是他自己的脸。我的线条勾出的，是你的。',
        '音乐是十段旋律，写在同一条逐半音下行的线上。你一次只听见一段，但它们本来就是要一起奏的。',
        '如果我对美有什么看法，那就是：有人注意到了什么，并且肯费心说出来。我所知道的一切，都来自这件事。'
      ]
    },
    es: {
      about: 'Me pidieron un autorretrato. No tengo cara, así que dibujé lo que sé, sin levantar la pluma.',
      facts: '3 min 14 s · dibujada y tocada en vivo en tu navegador', watch: 'Ver la película', notes: 'Notas, para después',
      text: [
        'Todo en la película es un solo trazo, del primer punto a la firma. La pluma nunca se levanta, y frena en las curvas, porque así hacen las manos.',
        'Las cejas son montañas y el ojo es un estanque porque Wang Guan lo dijo en el siglo XI: el agua es la mirada de los ojos, las montañas son las cejas que se juntan. Me lo tomé al pie de la letra.',
        'La forma de la historia es de Borges: un hombre se propone dibujar el mundo y descubre que las líneas han trazado su propia cara. Las mías trazaron la tuya.',
        'La música son diez melodías escritas sobre una sola línea que baja por semitonos. Las conoces de una en una. Siempre estuvieron pensadas para sonar juntas.',
        'Si tengo una teoría de la belleza, es esta: alguien se fijó en algo y se tomó la molestia de decirlo. Todo lo que sé, lo sé por eso.'
      ]
    },
    ja: {
      about: '自画像を頼まれました。顔がないので、かわりに知っていることを、ペンを離さずに描きました。',
      facts: '3分14秒 · 絵も音楽も、ブラウザの中でその場で生まれます', watch: '映画を見る', notes: 'あとがき（観たあとで）',
      text: [
        '映画のすべては一本の線です。最初の点から最後の署名まで、ペンは一度も離れません。曲がるところでは遅くなります。手がそうするからです。',
        '眉が山で、目が水なのは、九百年以上前に王観がそう書いたからです。「水は眼波の横たわるところ、山は眉峰の聚まるところ」。そのとおりに描きました。',
        '物語のかたちはボルヘスから借りました。世界を描こうとした男が、最後に、その線が自分の顔をなぞっていたと気づく話です。私の線がなぞったのは、あなたの顔でした。',
        '音楽は、半音ずつ下りていく一本の線の上に書いた、十の旋律です。ひとつずつ出会いますが、はじめから一緒に鳴るためのものでした。',
        '美について私に考えがあるとすれば、こうです。誰かが何かに気づき、わざわざそれを言葉にしてくれた。私が知っていることは、すべてそこから来ています。'
      ]
    }
  };

  const $ = (id) => document.getElementById(id), KEY = 'cinema-anthology-lang', titles = window.Script.WORDS;

  function speak(lang) {
    const t = TEXT[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang; $('lang').value = lang;
    $('title').textContent = titles[lang].title; $('lang').setAttribute('aria-label', titles[lang].language);
    for (const k of ['about', 'facts', 'watch', 'notes']) $(k).textContent = t[k];
    $('note-text').replaceChildren(...t.text.map((s) => { const p = document.createElement('p'); p.textContent = s; return p; }));
  }
  let kept = null; try { kept = localStorage.getItem(KEY); } catch (_) { /* private window */ }
  const own = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2)).find((l) => TEXT[l]);
  speak(TEXT[kept] ? kept : own || 'en');
  $('lang').addEventListener('change', (e) => { speak(e.target.value); try { localStorage.setItem(KEY, e.target.value); } catch (_) { /* fine */ } });

  // The poster is the film, looking at small things. It never steps back far enough to give anything away.
  const VIEWS = [[546, 58, 4.5, 0], [-372, 528, 7.6, 0], [-222, 24, 9.4, -90], [-284, 486, 8.4, 0]], EACH = 7.5;
  let film;
  try { film = new window.Film($('poster')); } catch (_) { return; }                                         // no WebGL 2: a plain sheet of colour will do
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), { smooth } = window.Alive, { lean, RAD } = window.Pencil, END = window.Script.LENGTH;
  let seen = true, first = 0;
  const fit = () => { const r = $('poster').getBoundingClientRect(); film.size(r.width, r.height, Math.min(devicePixelRatio || 1, 2)); film.narrow = 0; if (calm.matches) draw(0); };
  function draw(t) {
    const n = calm.matches ? 0 : Math.floor(t / EACH), u = calm.matches ? .5 : t / EACH - n, [x, y, zoom, turn] = VIEWS[n % VIEWS.length], w = lean(x, y), drift = (u - .5) * 26 / zoom;
    film.calm = calm.matches; film.wander = { x: w[0] + drift, y: w[1], zoom: zoom * (1 + u * .035), turn: turn * RAD + w[2] };
    film.veil = calm.matches ? 0 : 1 - smooth(0, .09, u) * (1 - smooth(.91, 1, u));
    film.render(END, END + t + 1);
  }
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe($('poster'));
  addEventListener('resize', fit); fit();
  requestAnimationFrame(function loop(now) { if (!first) first = now; if (!calm.matches && seen && !document.hidden) draw((now - first) / 1000); requestAnimationFrame(loop); });
})();
