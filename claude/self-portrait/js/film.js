/*
 * film.js: the projector. render(t) is a pure function of time, so any moment of
 * the film can be shown at once, and scrubbing is just asking for another moment.
 */
(function (root) {
  'use strict';

  const { LENGTH, LINES, PEN, EYE, SHEETS, STILLS } = root.Script;
  const { clamp, smooth } = root.Alive;
  const { lean, RAD } = root.Pencil;
  const lerp = (a, b, u) => a + (b - a) * u;
  const HZ = 60;

  /** Monotone cubic through [t, v] pairs: never overshoots, rests where the keys rest. */
  function pchip(T, V) {
    const n = T.length, h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h.push(T[i + 1] - T[i]); d.push((V[i + 1] - V[i]) / h[i]); }
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
    }
    let k = 0;
    return (t) => {
      if (t <= T[0]) return V[0];
      if (t >= T[n - 1]) return V[n - 1];
      if (t < T[k]) k = 0;
      while (k < n - 2 && t >= T[k + 1]) k++;
      const u = (t - T[k]) / h[k], u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * V[k] + (u3 - 2 * u2 + u) * h[k] * m[k] + (-2 * u3 + 3 * u2) * V[k + 1] + (u3 - u2) * h[k] * m[k + 1];
    };
  }

  function soften(a, sigma) {
    const r = Math.ceil(sigma * HZ * 3), w = []; let sum = 0;
    for (let i = -r; i <= r; i++) { const v = Math.exp(-.5 * (i / (sigma * HZ)) ** 2); w.push(v); sum += v; }
    const out = new Float32Array(a.length), last = a.length - 1;
    for (let i = 0; i < a.length; i++) { let v = 0; for (let j = -r; j <= r; j++) v += a[clamp(i + j, 0, last)] * w[j + r]; out[i] = v / sum; }
    return out;
  }

  const FACE = {
    en: '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif',
    es: '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif',
    zh: '"Kaiti SC","STKaiti","KaiTi","BiauKai","Songti SC","Noto Serif CJK SC",serif',
    ja: '"Klee","Klee One","YuKyokasho Yoko","YuKyokasho","Hiragino Mincho ProN","Yu Mincho",serif'
  };

  // Inside a scene we stand straight with it. From across the room, the horizon is level and the head leans.
  const upright = (zoom) => smooth(1.3, 4, zoom);

  const CORNER = [.066, .885];                                  // bottom left, like a caption in a picture book
  const TALL = (q) => (q && q[0] === 'mid' ? q : q && q[0] === 'beside' ? [.08, .17] : [.08, .86]);

  class Film {
    constructor(canvas) {
      this.canvas = canvas;
      this.press = new root.Press(canvas);
      this.line = root.Drawing.drawLine();
      this.papers = root.Drawing.cutPapers();
      root.Alive.linkSeams(this.line);
      this.press.load(this.line, this.papers);
      this.pos = new Float32Array(this.line.n * 2);
      this.wordsCanvas = document.createElement('canvas');
      this.wordsKey = '';
      this.lang = 'en';
      this.calm = false;                                       // prefers-reduced-motion
      this.gaze = [0, 0];                                      // where the pointer pulls the eyes, at the end
      this.wander = null;                                      // {x,y,zoom,turn} when someone is looking closer
      this.veil = 0;                                           // 0..1, back to blank paper
      this.clear = 0;                                          // pixels at the bottom to keep free of words
      this._plan();
    }

    /* ---------------------------------------------------------------- before the first frame */

    _plan() {
      const L = this.line, order = Object.values(L.marks).sort((a, b) => a - b);
      const effortAt = (name) => {
        const [base, f] = name.split('+'), i = L.marks[base];
        if (i === undefined) throw new Error('no mark called ' + base);
        if (!f) return L.effort[i];
        return lerp(L.effort[i], L.effort[order.find((k) => k > i + 1) ?? L.n - 1], +f);
      };
      const pen = pchip(PEN.map((k) => k[0]), PEN.map((k) => effortAt(k[1])));
      this.pen = (t) => {                                       // time -> fractional point on the line
        const e = pen(t); let a = 0, b = L.n - 1;
        while (b - a > 1) { const c = (a + b) >> 1; if (L.effort[c] <= e) a = c; else b = c; }
        return a + clamp((e - L.effort[a]) / Math.max(1e-6, L.effort[b] - L.effort[a]));
      };

      // the camera, sampled and softened once
      const N = Math.ceil(LENGTH * HZ) + 1, T = EYE.map((k) => k[0]);
      const track = [1, 2, 3, 4].map((c) => {
        const f = pchip(T, EYE.map((k) => (c === 3 ? Math.log2(k[3]) : k[c])));
        const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = f(i / HZ); return soften(a, .38);
      });
      const tx = new Float32Array(N), ty = new Float32Array(N);
      this.speed = new Float32Array(N);                         // of the pen, on screen. The sound of it uses this
      let was = null;
      for (let i = 0; i < N; i++) {
        const k = this.pen(i / HZ), j = Math.min(L.n - 2, Math.floor(k)), u = k - j;
        tx[i] = lerp(L.upright[j * 2], L.upright[j * 2 + 2], u); ty[i] = lerp(L.upright[j * 2 + 1], L.upright[j * 2 + 3], u);
        const s = lerp(L.s[j], L.s[j + 1], u);
        if (was !== null) this.speed[i] = (s - was) * HZ * 2 ** track[2][i];
        was = s;
      }
      const sx = soften(tx, .55), sy = soften(ty, .55);
      const reach = (d) => 58 * Math.tanh(d / 420);              // it leans towards the pen, politely
      for (let i = 0; i < N; i++) {
        const z = 2 ** track[2][i], k = smooth(1.5, 4, z);
        track[0][i] += k * reach((sx[i] - track[0][i]) * z) / z; track[1][i] += k * .6 * reach((sy[i] - track[1][i]) * z) / z;
      }
      this.track = track; this.samples = N;

      const count = {};
      for (const p of this.papers) {
        let s = SHEETS[p.name], i = 0;
        if (!s) {
          const key = p.name.replace(/\d+$/, '') + '*'; s = SHEETS[key];
          if (!s) throw new Error('nobody lays down the paper called ' + p.name);
          i = count[key] = (count[key] ?? -1) + 1;
          s = [s[0] + i * (s[2] || 0), s[1]];
        }
        p.at = s[0]; p.how = s[1]; p.dx = s[2] || 0; p.dy = s[3] || 0; p.twist = (s[4] || 0) * RAD;
        p.fromTurn = (p.z * 2.399) % 1 - .5;
      }
    }

    camera(t) {
      if (this.calm) {
        let k = STILLS[0]; for (const s of STILLS) if (t >= s[0]) k = s;
        const w = lean(k[1], k[2]); return { x: w[0], y: w[1], zoom: k[3], turn: (k[4] || 0) * RAD + w[2] * upright(k[3]) };
      }
      const f = clamp(t * HZ, 0, this.samples - 1), i = Math.min(this.samples - 2, Math.floor(f)), u = f - i, K = this.track;
      const v = K.map((a) => lerp(a[i], a[i + 1], u)), w = lean(v[0], v[1]);
      return { x: w[0], y: w[1], zoom: 2 ** v[2], turn: v[3] * RAD + w[2] * upright(2 ** v[2]) };
    }

    /* ---------------------------------------------------------------- one frame */

    size(cssW, cssH, dpr) {
      this.press.resize(cssW * dpr, cssH * dpr);
      const W = this.press.W, H = this.press.H, a = W / H;
      const wide = a >= 16 / 9 ? 1920 : lerp(1300, 1920, smooth(.5, 16 / 9, a));
      this.scale = Math.min(W / wide, H / 1080);
      this.inkScale = Math.max(this.scale, .42 * dpr); this.farInk = Math.max(this.scale, .33 * dpr); this.typeScale = Math.max(this.scale, (a < 1 ? .52 : .42) * dpr);
      this.narrow = 1 - smooth(.6, 1.5, a);
    }

    mood(t, life) {
      const m = { t: life, far: 0, gazeA: [0, 0], gazeB: [0, 0], blinkA: 0, blinkB: 0, smile: 0, still: this.calm };
      const wink = (at, shut = .1, hold = .05, up = .18, now = life) => { const d = now - at; return d < 0 ? 0 : d < shut ? smooth(0, shut, d) : d < shut + hold ? 1 : 1 - smooth(shut + hold, shut + hold + up, d); };
      const hold = (a, b, e = .22, now = life) => smooth(a, a + e, now) * (1 - smooth(b, b + e, now));

      // The first eye is finished, and looks around, and blinks. Nobody mentions it.
      m.blinkA = Math.max(wink(77.15, .11, .06, .2, t), wink(77.62, .09, .03, .16, t));
      // A kite string comes down past your nose: you look at it.
      const cross = hold(94.8, 97.6, .5, t);
      m.gazeA = [8.5 * cross, lerp(-2, 3.4, smooth(95, 97.4, t)) * cross]; m.gazeB = [-m.gazeA[0], m.gazeA[1]];
      m.smile = .55 * hold(115.4, 117.4, .6, t);

      if (t > 155) {
        let b = Math.max(wink(161.7, .2, .16, .5), wink(162.9), wink(167.6), wink(172.4), wink(178.3, .16, .1, .34), wink(185.6));
        if (life > LENGTH) {
          const q = life - LENGTH, n = Math.floor(q / 4.7), at = LENGTH + n * 4.7 + 1.3 + (n * 1.93) % 2.2;
          b = Math.max(b, wink(at), n % 4 === 2 ? wink(at + .32) : 0);
        }
        m.blinkA = m.blinkB = b;
        // It takes itself in: the hair, the little house. Then you.
        const c = hold(163.6, 166.4), d = hold(168.6, 171.4), g = smooth(LENGTH - 6, LENGTH - 2, t);
        m.gazeA = [9 * c - 8.5 * d + this.gaze[0] * g, -1.4 * c + 2.2 * d + this.gaze[1] * g]; m.gazeB = m.gazeA;
        m.smile = smooth(174.9, 177.6, t);
      }
      return m;
    }

    render(t, life = t) {
      const L = this.line, press = this.press;
      const tip = this.pen(t), last = Math.floor(tip);
      let cam = this.camera(t);
      let dim = this.veil;
      if (this.calm) for (const s of STILLS) if (s[0]) dim = Math.max(dim, 1 - smooth(0, .55, Math.abs(t - s[0])));
      if (this.narrow && !this.wander) {                        // on a tall screen, stay with the face
        const k = this.narrow * (1 - smooth(1.6, 3.4, cam.zoom)), w = lean(-6, 150);
        cam = { ...cam, x: lerp(cam.x, w[0], k * .86), y: lerp(cam.y, w[1], k), zoom: cam.zoom * (1 + .32 * k) };
      }
      if (this.wander) cam = this.wander;
      const far = 1 - clamp(Math.log2(cam.zoom * this.scale / Math.min(press.W / 1920, press.H / 1080, this.scale)) / 2);
      const mood = this.mood(t, life); mood.far = far;

      root.Alive.moveLine(L, this.pos, mood, 0, Math.min(L.n - 1, last + 2));
      root.Alive.movePapers(this.papers, press.paperPos, mood);

      const sheets = [];
      const flicker = 1 + .035 * Math.sin(life * 7.3) + .03 * Math.sin(life * 12.7 + 1);
      for (const p of this.papers) {
        if (t < p.at) continue;
        const lay = p.how === 'lay', dur = lay ? 1.15 : p.how === 'rise' ? 1.1 : .46;
        const age = t - p.at, q = { paper: p };
        if (p.is === 'glow') q.color = p.color3.map((c) => Math.min(1, c * flicker));
        if (age < dur && !this.calm) {
          // hands, placing paper: small pieces move on a stop-motion clock
          const u = clamp((lay ? age : Math.ceil(age * 15) / 15) / dur), e = 1 - (1 - u) ** 3;
          if (lay) {
            const k = 1 - (1 - (1 - u) ** 4), w = 1920 / cam.zoom * k, c = Math.cos(cam.turn), s = Math.sin(cam.turn);
            const dx = p.dx * w, dy = p.dy * w * .5625, a = p.twist * k, ca = Math.cos(a), sa = Math.sin(a);
            q.m = [ca, sa, -sa, ca, cam.x - ca * cam.x + sa * cam.y + dx * c - dy * s, cam.y - sa * cam.x - ca * cam.y + dx * s + dy * c];
          } else {
            const o = p.how === 'rise' ? e : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
            const g = Math.max(.02, o), a = (1 - e) * p.fromTurn * .5, ca = Math.cos(a) * g, sa = Math.sin(a) * g;
            q.m = [ca, sa, -sa, ca, p.cx - ca * p.cx + sa * p.cy, p.cy - sa * p.cx - ca * p.cy];
          }
        }
        sheets.push(q);
      }

      const words = this._words(t);
      press.draw({
        cam, scale: this.scale, pos: this.pos, first: 0, last, lastU: tip - last,
        tipS: lerp(L.s[last], L.s[Math.min(L.n - 1, last + 1)], tip - last), woolS: L.s[L.marks.wool],
        rainS: [L.s[L.marks.rain], L.s[L.marks.umbrella]], life: this.calm ? 0 : life,
        sheets, fine: 6.4 * this.inkScale / this.scale, bold: 3.5 * this.farInk / this.scale, far,
        boil: this.calm ? 0 : lerp(1.05, .55, far), tick: Math.floor(life * 7), time: life, wet: 1, words, dim
      });
      return { cam, tip, mood };
    }

    /* ---------------------------------------------------------------- words */

    say(t) { for (const [a, b, key, q, spread] of LINES) if (t >= a && t < b + .6) return { a, b, key, at: q, spread }; return null; }

    _words(t) {
      const now = this.whisper || this.say(t);
      if (!now) return null;
      const W = this.press.W, H = this.press.H, cjk = this.lang === 'zh' || this.lang === 'ja', k = this.typeScale;
      const beside = now.at && now.at[0] === 'beside' && this.narrow <= .5;
      const raw = root.Script.WORDS[this.lang][now.key], text = beside || cjk ? raw : raw.replace(/\|/g, ' ');
      let size = Math.round((cjk ? 45 : 48) * (this.narrow > .5 ? .92 : 1) * k);
      const cv = this.wordsCanvas, g = cv.getContext('2d', { willReadFrequently: false });
      const maxW = beside ? Math.max(300 * k, Math.min(560 * k, W / 2 - 560 * this.scale * .955 - 70 * k)) : Math.min(W * (this.narrow > .5 ? .84 : .42), (cjk ? 780 : 640) * k);
      if (cjk) { g.font = `${size}px ${FACE[this.lang]}`; const longest = Math.max(...text.split('|').map((s) => g.measureText(s).width)); if (longest > maxW) size = Math.floor(size * Math.max(.78, maxW / longest)); }
      const font = `${size}px ${FACE[this.lang]}`, leading = size * (cjk ? 1.6 : 1.32);

      // set the line
      const key = [this.lang, now.key, W, H, size].join('|');
      if (this.setKey !== key) {
        this.setKey = key; this.wordsKey = '';
        g.font = font;
        const cut = (s) => (cjk ? this._breakCJK(s) : s.match(/\S+\s*/g) || []);
        const bits = cut(text.replace(/\|/g, '')), rows = [[]]; let x = 0;
        const total = bits.reduce((a, b) => a + g.measureText(b).width, 0), lines = Math.ceil(total / maxW);
        const goal = lines > 1 ? Math.min(maxW, total / lines * 1.12) : maxW;     // even rags read better
        if (text.includes('|')) {
          rows.length = 0;
          for (const s of text.split('|')) { rows.push([]); x = 0; for (const b of cut(s)) { const w = g.measureText(b).width; if (x + w > maxW && x > 0) { rows.push([]); x = 0; } rows[rows.length - 1].push({ b, x, w }); x += w; } }
        }
        else for (const b of bits) { const w = g.measureText(b).width; if (x + g.measureText(b.trimEnd()).width > goal && x > 0) { rows.push([]); x = 0; } rows[rows.length - 1].push({ b, x, w }); x += w; }
        const w = Math.max(...rows.map((r) => r.reduce((a, q) => a + q.w, 0)));
        const pad = size * 1.3;
        this.set = { rows, w: Math.ceil(w + pad * 2), h: Math.ceil(rows.length * leading + pad * 2), pad };
        cv.width = this.set.w; cv.height = this.set.h;
      }
      const S = this.set;

      // each word arrives a moment after the last
      const n = S.rows.reduce((a, r) => a + r.length, 0), gap = now.spread ? now.spread / Math.max(1, n - 1) : Math.min(.13, 1.5 / n);
      const out = 1 - smooth(now.b, now.b + .55, t);
      const state = Math.round(Math.min(1, (t - now.a) / (gap * n + .6)) * 90) + '|' + Math.round(out * 30);
      if (this.wordsKey !== state) {
        this.wordsKey = state;
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, S.w, S.h);
        g.globalCompositeOperation = 'lighter'; g.font = font; g.textBaseline = 'alphabetic';
        let i = 0;
        S.rows.forEach((r, j) => r.forEach((q) => {
          const u = this.calm ? 1 : smooth(0, .5, t - now.a - i++ * gap), a = u * out;
          if (a <= 0) return;
          const x = S.pad + q.x, y = S.pad + j * leading + size * .92 + (1 - u) * size * .16;
          g.fillStyle = `rgba(255,0,0,${a})`; g.shadowColor = 'transparent'; g.fillText(q.b, x, y);
          g.shadowColor = `rgba(0,255,0,${a})`; g.shadowBlur = size * .62; g.shadowOffsetX = S.w * 2; g.fillStyle = '#0f0';
          g.fillText(q.b, x - S.w * 2, y); g.fillText(q.b, x - S.w * 2, y); g.shadowOffsetX = 0; g.shadowBlur = 0;
        }));
        this.press.setWords(cv);
      }
      const [ax, ay] = this.narrow > .5 ? TALL(now.at) : (now.at || CORNER);
      let x; const y = Math.min(H * ay - (S.h - S.pad), H - this.clear - (S.h - S.pad * .7));   // and out of the way of the controls
      if (ax === 'mid') x = (W - S.w) / 2;
      else if (ax === 'beside') { const left = W / 2 - 560 * this.scale * .955; x = Math.max(W * .02, (left - (S.w - S.pad * 2)) / 2) - S.pad; }
      else x = W / 2 + (ax - .5) * Math.min(W, H * 2.05) - S.pad;
      return [x / W, y / H, S.w / W, S.h / H];
    }

    _breakCJK(text) { // characters, with closing punctuation kept on the line it closes
      const out = [];
      for (const c of text) { if (out.length && /[，。、：；！？」』）…]/.test(c)) out[out.length - 1] += c; else out.push(c); }
      return out;
    }
  }

  Film.upright = upright;
  root.Film = Film;
})(window);
