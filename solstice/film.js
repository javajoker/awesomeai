(function (global) {
  'use strict';

  const TOTAL = 140; // 02:20
  const STORAGE_KEY = 'cinema-anthology-lang';
  const SUPPORTED = ['en', 'zh', 'es', 'ja'];

  const ACTS = [
    { id: 'breath', roman: 'I', start: 0, end: 26 },
    { id: 'silk', roman: 'II', start: 26, end: 54 },
    { id: 'cathedral', roman: 'III', start: 54, end: 84 },
    { id: 'horizon', roman: 'IV', start: 84, end: 112 },
    { id: 'stillness', roman: 'V', start: 112, end: 140 }
  ];

  const I18N = {
    en: {
      pageTitle: 'Solstice of Light — An HTML5 Audiovisual Poem',
      anthology: '← Anthology',
      kicker: 'HTML5 AUDIOVISUAL POEM · WEBGL2 + GENERATIVE SOUND',
      title: 'Solstice of Light',
      sub: 'Five movements of liquid gold, drifting silk, refracted crystal, twilight sea, and stillness.',
      enter: 'Enter the Film',
      resume: 'Resume',
      replay: 'Watch Again',
      poeticBtn: 'Poetic Text',
      exportWebm: 'Export WebM',
      stopSave: 'Stop & Save',
      recording: 'Recording WebM…',
      finaleTitle: 'SOLSTICE OF LIGHT',
      finaleSub: 'An HTML5 Audiovisual Poem',
      actNames: ['First Breath', 'Silk & Murmuration', 'Cathedral of Refraction', 'Kintsugi Horizon', 'Stillness'],
      whispers: [
        [3, 12, 'Before a single word is spoken, light learns to breathe upon dark water.'],
        [15, 24, 'Gold wakes slowly inside velvet stillness.'],
        [29, 39, 'Nothing hurries — currents of silk remember the shape of wind.'],
        [43, 52, 'A hundred luminous threads, moving as one quiet sigh.'],
        [58, 69, 'Glass holds the dusk for an instant, splitting twilight into opal and amber.'],
        [73, 82, 'Even shadow becomes radiant when given room to refract.'],
        [88, 99, 'Where sky bows down to touch the sea, every fracture shimmers like molten gold.'],
        [102, 110, 'The evening lingers — neither day nor night, only tenderness.'],
        [116, 125, 'All splendor softens back into a single quiet breath.'],
        [127, 134, 'Stillness is not emptiness; it is where light comes to rest.']
      ]
    },
    zh: {
      pageTitle: '光之至点 — HTML5 视听诗',
      anthology: '← 影片集',
      kicker: 'HTML5 视听诗 · WEBGL2 实时光影与生成声景',
      title: '光之至点',
      sub: '五幕流动的鎏金、游丝、折射晶殿、暮海微光与澄明寂静。',
      enter: '步入光影',
      resume: '继续观看',
      replay: '重温影片',
      poeticBtn: '诗意微语',
      exportWebm: '导出 WebM',
      stopSave: '停止并保存',
      recording: '正在录制 WebM…',
      finaleTitle: '光 之 至 点',
      finaleSub: 'HTML5 程序化视听诗',
      actNames: ['初息', '游丝与群涌', '折射圣殿', '金缮海平线', '归寂'],
      whispers: [
        [3, 12, '在第一个词语诞生之前，光已在幽暗水面上学会了呼吸。'],
        [15, 24, '绒黑静谧深处，一缕温金悄然苏醒。'],
        [29, 39, '万物并不急促——流淌的丝缕记得风的形状。'],
        [43, 52, '百千微光汇聚，化作一声轻柔绵长的叹息。'],
        [58, 69, '晶莹棱镜留住片刻黄昏，将暮色折成蛋白石与琥珀。'],
        [73, 82, '纵然阴影，在被允许折射时亦生出光华。'],
        [88, 99, '当苍穹俯身轻触海面，每一道波纹都闪烁着熔金。'],
        [102, 110, '暮色流连不去——非昼非夜，唯余温柔。'],
        [116, 125, '万千绚烂终将柔和收束，归于一次安静的吐纳。'],
        [127, 134, '寂静并非空无，而是光芒栖息之处。']
      ]
    },
    es: {
      pageTitle: 'Solsticio de Luz — Poema Audiovisual en HTML5',
      anthology: '← Antología',
      kicker: 'POEMA AUDIOVISUAL HTML5 · WEBGL2 + SONIDO GENERATIVO',
      title: 'Solsticio de Luz',
      sub: 'Cinco movimientos de oro líquido, seda errante, cristal refractado, mar crepuscular y quietud.',
      enter: 'Entrar en la Obra',
      resume: 'Reanudar',
      replay: 'Volver a Ver',
      poeticBtn: 'Texto Poético',
      exportWebm: 'Exportar WebM',
      stopSave: 'Detener y Guardar',
      recording: 'Grabando WebM…',
      finaleTitle: 'SOLSTICIO DE LUZ',
      finaleSub: 'Un Poema Audiovisual en HTML5',
      actNames: ['Primer Aliento', 'Seda y Murmullo', 'Catedral de Refracción', 'Horizonte Kintsugi', 'Quietud'],
      whispers: [
        [3, 12, 'Antes de que nazca una sola palabra, la luz aprende a respirar sobre el agua oscura.'],
        [15, 24, 'El oro despierta despacio dentro de la calma aterciopelada.'],
        [29, 39, 'Nada tiene prisa: las corrientes de seda recuerdan la forma del viento.'],
        [43, 52, 'Cien hilos luminosos moviéndose como un único suspiro sereno.'],
        [58, 69, 'El cristal retiene el ocaso un instante, abriendo el crepúsculo en ópalo y ámbar.'],
        [73, 82, 'Incluso la sombra se vuelve radiante cuando se le concede espacio para refractar.'],
        [88, 99, 'Donde el cielo se inclina a besar el mar, cada destello brilla como oro fundido.'],
        [102, 110, 'La tarde demora su adiós: ni día ni noche, solo ternura.'],
        [116, 125, 'Todo esplendor se suaviza hasta volver a un solo aliento calmo.'],
        [127, 134, 'La quietud no es vacío; es el lugar donde la luz descansa.']
      ]
    },
    ja: {
      pageTitle: '光の至点 — HTML5 視聴覚詩',
      anthology: '← アンソロジー',
      kicker: 'HTML5 視聴覚詩 · WEBGL2 + 生成アンビエント音響',
      title: '光の至点',
      sub: '溶けゆく金、たゆたう絹糸、結晶の屈折、黄昏の海、そして静寂の五楽章。',
      enter: '作品へ入る',
      resume: '再開する',
      replay: 'もう一度観る',
      poeticBtn: '詩のささやき',
      exportWebm: 'WebM 書き出し',
      stopSave: '停止して保存',
      recording: 'WebM 録画中…',
      finaleTitle: '光 の 至 点',
      finaleSub: 'HTML5 プロシージャル視聴覚詩',
      actNames: ['最初の呼吸', '絹と群舞', '屈折の聖堂', '金継ぎの水平線', '静寂'],
      whispers: [
        [3, 12, 'ひとつの言葉が生まれる前、光は暗い水面の上で呼吸を覚える。'],
        [15, 24, 'ビロードの静けさの奥で、柔らかな金色がそっと目覚める。'],
        [29, 39, '急ぐものは何もない――流れる絹糸は風の形を覚えている。'],
        [43, 52, '幾百の光条が、ひとつの静かなため息のように揺れ動く。'],
        [58, 69, '硝子は黄昏を一瞬だけ抱き留め、乳白と琥珀へほどいてゆく。'],
        [73, 82, '影でさえ、屈折する余白を与えられれば輝きを帯びる。'],
        [88, 99, '空が海に触れようと傾く場所、すべての波紋が溶けた金のように煌めく。'],
        [102, 110, '夕暮れは立ち止まる――昼でも夜でもなく、ただ優しさだけが残る。'],
        [116, 125, 'すべての絢爛はほどけ、ただひとつの穏やかな呼吸へ還ってゆく。'],
        [127, 134, '静寂は虚無ではない。光が翼を休める場所である。']
      ]
    }
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function detectLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q && SUPPORTED.includes(q)) {
        try { localStorage.setItem(STORAGE_KEY, q); } catch (_) {}
        return q;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return 'en';
  }

  // Deterministic luminous motes & silk filaments for the 2D artistic layer
  const MOTES = Array.from({ length: 120 }, (_, i) => {
    const s1 = Math.sin(i * 127.1 + 11.7) * 43758.5453;
    const s2 = Math.sin(i * 269.5 + 91.3) * 43758.5453;
    return {
      x: s1 - Math.floor(s1),
      y: s2 - Math.floor(s2),
      r: 0.7 + (i % 5) * 0.55,
      speed: 0.012 + (i % 7) * 0.004,
      phase: i * 1.17,
      warm: i % 3 !== 0
    };
  });

  const SILK_STRANDS = Array.from({ length: 42 }, (_, i) => ({
    seed: i * 0.63 + 1.2,
    yBase: 0.18 + (i / 42) * 0.64,
    hue: i % 3 === 0 ? 40 : i % 3 === 1 ? 186 : 344,
    alpha: 0.16 + (i % 4) * 0.06
  }));

  class SolsticeCinema {
    constructor() {
      this.stage = document.getElementById('stage');
      this.glCanvas = document.getElementById('gl-canvas');
      this.fxCanvas = document.getElementById('fx-canvas');
      this.fxCtx = this.fxCanvas.getContext('2d');

      this.shader = new global.SolsticeShaderEngine(this.glCanvas);
      this.audio = new global.SolsticeAudio();

      // DOM refs
      this.elActInd = document.getElementById('act-indicator');
      this.elWhisperWrap = document.getElementById('whisper-wrap');
      this.elWhisperText = document.getElementById('whisper-text');
      this.elOpeningVeil = document.getElementById('opening-veil');
      this.elLinkAnthology = document.getElementById('link-anthology');
      this.elLangSelect = document.getElementById('lang-select');
      this.elBtnWhispers = document.getElementById('btn-whispers');
      this.elBtnExport = document.getElementById('btn-export');
      this.elExportLabel = document.getElementById('export-label');
      this.elRecPill = document.getElementById('rec-pill');
      this.elRecText = document.getElementById('rec-text');

      this.elBtnEnter = document.getElementById('btn-enter');
      this.elEnterLabel = document.getElementById('enter-label');
      this.elBtnPlay = document.getElementById('btn-play');
      this.elIcPlay = document.getElementById('ic-play');
      this.elIcPause = document.getElementById('ic-pause');
      this.elActDots = document.getElementById('act-dots');
      this.elScrubber = document.getElementById('scrubber');
      this.elScrubberFill = document.getElementById('scrubber-fill');
      this.elTime = document.getElementById('t-time');
      this.elBtnMute = document.getElementById('btn-mute');
      this.elIcVolOn = document.getElementById('ic-vol-on');
      this.elIcVolOff = document.getElementById('ic-vol-off');
      this.elBtnFs = document.getElementById('btn-fs');

      // State
      this.lang = detectLang();
      this.currentTime = 0;
      this.animClock = 0;
      this.isPlaying = false;
      this.whispersOn = true;
      this.lastTs = null;
      this.activeAct = -1;
      this.lastWhisper = '';
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Subtle pointer light-touch
      this.mouseX = 0.5;
      this.mouseY = 0.5;
      this.targetTouch = 0;
      this.touch = 0;
      this.uiTimer = null;

      // Composite WebM Recorder
      this.isRecording = false;
      this.recorder = null;
      this.recChunks = [];
      this.recCanvas = null;
      this.recCtx = null;
      this.recStart = 0;

      this._buildActDots();
      this._bindEvents();
      this._applyLang();
      this._resize();
      this._render(0);
      this._loop();
    }

    _buildActDots() {
      this.dotButtons = ACTS.map((act, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'act-dot';
        b.textContent = act.roman;
        b.addEventListener('click', () => {
          this.seek(act.start + 0.1);
          if (!this.isPlaying) this.play();
        });
        this.elActDots.appendChild(b);
        return b;
      });
    }

    _bindEvents() {
      this.elBtnEnter.addEventListener('click', () => this.play());
      this.elBtnPlay.addEventListener('click', () => this.togglePlay());
      this.fxCanvas.addEventListener('click', () => this.togglePlay());

      this.elScrubber.addEventListener('input', (e) => this.seek(parseFloat(e.target.value)));

      this.elBtnMute.addEventListener('click', () => {
        this.audio.setMuted(!this.audio.isMuted);
        this.elIcVolOn.hidden = this.audio.isMuted;
        this.elIcVolOff.hidden = !this.audio.isMuted;
        this.elBtnMute.setAttribute('aria-pressed', String(this.audio.isMuted));
      });

      this.elBtnWhispers.addEventListener('click', () => {
        this.whispersOn = !this.whispersOn;
        this.elBtnWhispers.setAttribute('aria-pressed', String(this.whispersOn));
        this.elWhisperWrap.dataset.hidden = String(!this.whispersOn);
      });

      this.elBtnFs.addEventListener('click', () => {
        if (!document.fullscreenElement) this.stage.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      });

      this.elBtnExport.addEventListener('click', () => this.toggleRecording());

      this.elLangSelect.value = this.lang;
      this.elLangSelect.addEventListener('change', (e) => {
        const v = e.target.value;
        if (!SUPPORTED.includes(v)) return;
        this.lang = v;
        try { localStorage.setItem(STORAGE_KEY, v); } catch (_) {}
        this._applyLang();
      });

      // Gentle cursor touch ripple + auto-hiding UI wake
      const wakeUI = (e) => {
        if (e && typeof e.clientX === 'number') {
          this.mouseX = clamp(e.clientX / Math.max(1, window.innerWidth), 0, 1);
          this.mouseY = clamp(e.clientY / Math.max(1, window.innerHeight), 0, 1);
          this.targetTouch = 1.0;
        }
        this.stage.dataset.uiVisible = 'true';
        clearTimeout(this.uiTimer);
        if (this.isPlaying) {
          this.uiTimer = setTimeout(() => {
            if (this.isPlaying) this.stage.dataset.uiVisible = 'false';
          }, 2600);
        }
      };

      this.stage.addEventListener('pointermove', wakeUI);
      this.stage.addEventListener('focusin', () => wakeUI(null));
      this.stage.addEventListener('pointerleave', () => { this.targetTouch = 0; });

      window.addEventListener('resize', () => this._resize());

      document.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'SELECT') return;
        if (e.code === 'Space') { e.preventDefault(); this.togglePlay(); }
        else if (e.code === 'ArrowRight') { e.preventDefault(); this.jumpAct(1); }
        else if (e.code === 'ArrowLeft') { e.preventDefault(); this.jumpAct(-1); }
        else if (e.key === 'm' || e.key === 'M') this.elBtnMute.click();
        else if (e.key === 'c' || e.key === 'C') this.elBtnWhispers.click();
        else if (e.key === 'f' || e.key === 'F') this.elBtnFs.click();
      });
    }

    _applyLang() {
      const t = I18N[this.lang] || I18N.en;
      document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : this.lang;
      document.title = t.pageTitle;
      this.elLinkAnthology.textContent = t.anthology;
      document.getElementById('opening-kicker').textContent = t.kicker;
      document.getElementById('opening-title').textContent = t.title;
      document.getElementById('opening-sub').textContent = t.sub;
      this.elBtnWhispers.textContent = t.poeticBtn;
      this.elExportLabel.textContent = this.isRecording ? t.stopSave : t.exportWebm;
      this._syncPlayState();
      this.activeAct = -1;
      this.lastWhisper = '';
      this._updateActAndWhisper();
    }

    _resize() {
      const w = window.innerWidth, h = window.innerHeight;
      this.shader.resize(w, h);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.max(640, Math.round(w * dpr));
      const th = Math.max(360, Math.round(h * dpr));
      if (this.fxCanvas.width !== tw || this.fxCanvas.height !== th) {
        this.fxCanvas.width = tw;
        this.fxCanvas.height = th;
      }
    }

    getActIndex(time) {
      for (let i = 0; i < ACTS.length; i++) {
        if (time < ACTS[i].end) return i;
      }
      return ACTS.length - 1;
    }

    play() {
      if (this.currentTime >= TOTAL - 0.1) this.currentTime = 0;
      this.isPlaying = true;
      this.lastTs = null;
      this.audio.resume();
      this._syncPlayState();
      clearTimeout(this.uiTimer);
      this.uiTimer = setTimeout(() => {
        if (this.isPlaying) this.stage.dataset.uiVisible = 'false';
      }, 2600);
    }

    pause() {
      this.isPlaying = false;
      this.audio.pause();
      this.stage.dataset.uiVisible = 'true';
      clearTimeout(this.uiTimer);
      this._syncPlayState();
    }

    togglePlay() { if (this.isPlaying) this.pause(); else this.play(); }

    seek(sec) {
      this.currentTime = clamp(sec, 0, TOTAL);
      this._syncPlayState();
      this._updateActAndWhisper();
    }

    jumpAct(delta) {
      const idx = this.getActIndex(this.currentTime);
      const target = clamp(idx + delta, 0, ACTS.length - 1);
      this.seek(ACTS[target].start + 0.1);
    }

    _syncPlayState() {
      const t = I18N[this.lang] || I18N.en;
      const ended = !this.isPlaying && this.currentTime >= TOTAL - 0.1;
      this.stage.dataset.playing = String(this.isPlaying);
      this.elOpeningVeil.dataset.ended = String(ended);
      this.elIcPlay.hidden = this.isPlaying;
      this.elIcPause.hidden = !this.isPlaying;
      this.elBtnPlay.setAttribute('aria-label', this.isPlaying ? 'Pause' : 'Play');
      this.elEnterLabel.textContent = ended ? t.replay : (this.currentTime > 0.2 ? t.resume : t.enter);
    }

    toggleRecording() {
      if (this.isRecording) { this._stopRecording(); return; }
      if (typeof MediaRecorder === 'undefined') {
        alert('MediaRecorder is not supported in this browser.');
        return;
      }
      try {
        this.audio.resume();
        this.recCanvas = document.createElement('canvas');
        this.recCanvas.width = 1280;
        this.recCanvas.height = 720;
        this.recCtx = this.recCanvas.getContext('2d');

        const vStream = this.recCanvas.captureStream(60);
        const aStream = this.audio.getStream();
        const tracks = [...vStream.getVideoTracks()];
        if (aStream) tracks.push(...aStream.getAudioTracks());

        const mimes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
        const mime = mimes.find((m) => MediaRecorder.isTypeSupported(m)) || '';
        this.recorder = mime
          ? new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 7000000 })
          : new MediaRecorder(new MediaStream(tracks));

        this.recChunks = [];
        this.recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) this.recChunks.push(ev.data); };
        this.recorder.onstop = () => {
          const blob = new Blob(this.recChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'solstice-of-light.webm';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        };

        this.recorder.start(250);
        this.isRecording = true;
        this.recStart = performance.now();
        const t = I18N[this.lang] || I18N.en;
        this.elBtnExport.setAttribute('aria-pressed', 'true');
        this.elExportLabel.textContent = t.stopSave;
        this.elRecPill.hidden = false;
        if (!this.isPlaying) this.play();
      } catch (err) {
        console.error('Export failed:', err);
      }
    }

    _stopRecording() {
      if (!this.isRecording) return;
      this.isRecording = false;
      if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop();
      const t = I18N[this.lang] || I18N.en;
      this.elBtnExport.setAttribute('aria-pressed', 'false');
      this.elExportLabel.textContent = t.exportWebm;
      this.elRecPill.hidden = true;
    }

    _updateActAndWhisper() {
      const t = I18N[this.lang] || I18N.en;
      const idx = this.getActIndex(this.currentTime);
      if (idx !== this.activeAct) {
        this.activeAct = idx;
        this.elActInd.textContent = `${ACTS[idx].roman} · ${t.actNames[idx]}`;
        this.dotButtons.forEach((b, i) => {
          if (i === idx) b.setAttribute('aria-current', 'step');
          else b.removeAttribute('aria-current');
        });
      }

      let found = '';
      for (let i = 0; i < t.whispers.length; i++) {
        const [s, e, line] = t.whispers[i];
        if (this.currentTime >= s && this.currentTime <= e) { found = line; break; }
      }
      if (found !== this.lastWhisper) {
        this.lastWhisper = found;
        this.elWhisperText.style.opacity = found ? '1' : '0';
        if (found) this.elWhisperText.textContent = found;
      }
    }

    _draw2DOverlay(time, anim, hasWebGL) {
      const ctx = this.fxCtx;
      const w = this.fxCanvas.width, h = this.fxCanvas.height;
      const cx = w * 0.5, cy = h * 0.5, minD = Math.min(w, h);
      ctx.clearRect(0, 0, w, h);

      // Graceful 2D fallback backdrop only if WebGL2 failed
      if (!hasWebGL) {
        const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.78);
        bg.addColorStop(0, '#1c1528');
        bg.addColorStop(0.55, '#0b0c19');
        bg.addColorStop(1, '#04040a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      // Smooth act weights matching GLSL shader crossfades
      const w1 = 1 - smoothstep(23.5, 28.5, time);
      const w2 = smoothstep(23.5, 28.5, time) * (1 - smoothstep(51.5, 56.5, time));
      const w3 = smoothstep(51.5, 56.5, time) * (1 - smoothstep(81.5, 86.5, time));
      const w4 = smoothstep(81.5, 86.5, time) * (1 - smoothstep(109.5, 114.5, time));
      const w5 = smoothstep(109.5, 114.5, time);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Universal floating cathedral light-dust motes
      for (let i = 0; i < MOTES.length; i++) {
        const m = MOTES[i];
        const driftY = (m.y - anim * m.speed + 10) % 1;
        const driftX = (m.x + Math.sin(anim * 0.35 + m.phase) * 0.025 + 1) % 1;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(anim * 1.4 + m.phase));
        const px = driftX * w, py = driftY * h;
        ctx.fillStyle = m.warm
          ? `rgba(248, 218, 152, ${(tw * 0.45).toFixed(3)})`
          : `rgba(196, 224, 255, ${(tw * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Act II: Gossamer Curl-Flow Silk Ribbons
      if (w2 > 0.01) {
        ctx.save();
        ctx.globalAlpha = w2;
        SILK_STRANDS.forEach((st) => {
          ctx.strokeStyle = `hsla(${st.hue}, 72%, 78%, ${st.alpha})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (let k = 0; k <= 72; k++) {
            const f = k / 72;
            const x = f * w;
            const wave = Math.sin(f * 5.2 + anim * 0.55 + st.seed) * h * 0.095
                       + Math.cos(f * 9.5 - anim * 0.38 + st.seed * 1.7) * h * 0.038;
            const y = st.yBase * h + wave;
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        ctx.restore();
      }

      // Act III: Delicate Golden Orbital Dust Rings around the Raymarched Crystal Cathedral
      if (w3 > 0.01) {
        ctx.save();
        ctx.globalAlpha = w3 * 0.72;
        for (let ring = 0; ring < 3; ring++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(anim * (0.08 + ring * 0.04) * (ring % 2 === 0 ? 1 : -1) + ring * 0.7);
          ctx.strokeStyle = ring === 1 ? 'rgba(240, 178, 184, 0.34)' : 'rgba(245, 210, 140, 0.38)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(0, 0, minD * (0.31 + ring * 0.065), minD * (0.14 + ring * 0.03), 0, 0, Math.PI * 2);
          ctx.stroke();

          // Orbiting pearl spark
          const ang = anim * (0.65 - ring * 0.14) + ring * 2.1;
          const ox = Math.cos(ang) * minD * (0.31 + ring * 0.065);
          const oy = Math.sin(ang) * minD * (0.14 + ring * 0.03);
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath(); ctx.arc(ox, oy, 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Act IV: Floating Molten Gold Embers rising gently above the Twilight Sea
      if (w4 > 0.01) {
        ctx.save();
        ctx.globalAlpha = w4;
        for (let i = 0; i < 32; i++) {
          const m = MOTES[i];
          const py = ((1.05 - ((anim * m.speed * 1.8 + m.y) % 1.05))) * h;
          const px = (m.x + Math.sin(anim * 0.6 + m.phase) * 0.04) * w;
          const glow = ctx.createRadialGradient(px, py, 0.5, px, py, 14);
          glow.addColorStop(0, 'rgba(255, 240, 196, 0.9)');
          glow.addColorStop(0.4, 'rgba(245, 180, 100, 0.28)');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();

      // Act V: Quiet Typographic Title Reveal in final 10 seconds
      if (w5 > 0.01 && time > 128) {
        const titleAlpha = smoothstep(129.0, 134.5, time);
        const t = I18N[this.lang] || I18N.en;
        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(245, 210, 140, 0.45)';
        ctx.shadowBlur = 28;
        ctx.fillStyle = '#fffbf2';
        ctx.font = `400 ${Math.round(minD * 0.068)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText(t.finaleTitle, cx, cy - minD * 0.025);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(245, 210, 140, 0.82)';
        ctx.font = `italic 400 ${Math.round(minD * 0.024)}px "Iowan Old Style", Georgia, serif`;
        ctx.fillText(t.finaleSub, cx, cy + minD * 0.045);
        ctx.restore();
      }
    }

    _render(dt) {
      // Smooth continuous idle animation even before pressing Enter, gentler if reducedMotion
      this.animClock += dt * (this.reducedMotion ? 0.35 : 1.0);
      this.touch = lerp(this.touch, this.targetTouch, Math.min(1, dt * 3.5));
      this.targetTouch *= Math.pow(0.28, dt);

      const hasGL = this.shader.render(this.currentTime, this.animClock, this.mouseX, this.mouseY, this.touch);
      this._draw2DOverlay(this.currentTime, this.animClock, hasGL);

      // Composite onto recording canvas if exporting WebM
      if (this.isRecording && this.recCtx) {
        const rw = this.recCanvas.width, rh = this.recCanvas.height;
        if (hasGL) this.recCtx.drawImage(this.glCanvas, 0, 0, rw, rh);
        this.recCtx.drawImage(this.fxCanvas, 0, 0, rw, rh);
        const t = I18N[this.lang] || I18N.en;
        this.elRecText.textContent = `${t.recording} ${fmtTime((performance.now() - this.recStart) / 1000)}`;
      }

      // Sync audio & controls
      const actIdx = this.getActIndex(this.currentTime);
      this.audio.update(this.currentTime, actIdx);
      this._updateActAndWhisper();

      this.elScrubber.value = this.currentTime.toFixed(2);
      this.elScrubberFill.style.width = `${(this.currentTime / TOTAL) * 100}%`;
      this.elTime.textContent = `${fmtTime(this.currentTime)} / ${fmtTime(TOTAL)}`;
    }

    _loop() {
      const tick = (ts) => {
        const dt = this.lastTs === null ? 0.016 : Math.min(0.1, (ts - this.lastTs) / 1000);
        this.lastTs = ts;

        if (this.isPlaying) {
          this.currentTime += dt;
          if (this.currentTime >= TOTAL) {
            this.currentTime = TOTAL;
            this.pause();
            if (this.isRecording) this._stopRecording();
          }
        }
        this._render(dt);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    global.solsticeCinema = new SolsticeCinema();
  });
})(window);
