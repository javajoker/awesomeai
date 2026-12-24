(function (global) {
  'use strict';

  const FilmCore = (global.FilmCore = global.FilmCore || {});

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  FilmCore.formatTime = formatTime;
  FilmCore.clamp = clamp;
  FilmCore.lerp = lerp;
  FilmCore.smoothstep = smoothstep;

  /**
   * Shared Logic Window controller — takes a film's `drawLogicDiagram(idx, ctx, w, h, chapter, state, lt)` callback.
   */
  class LogicPanelController {
    constructor(drawDiagramFn) {
      this.drawDiagramFn = drawDiagramFn;
      this.canvas = document.getElementById('logic-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.elBranchTag = document.getElementById('logic-branch-tag');
      this.elStepBadge = document.getElementById('logic-step-badge');
      this.elFormula = document.getElementById('logic-formula');
      this.elExplanation = document.getElementById('logic-explanation');
      this.elDiagramTitle = document.getElementById('logic-diagram-title');
      this.elTelemetry = document.getElementById('logic-telemetry');
      this.elCode = document.getElementById('logic-code');

      this.lastChapterId = null;
      this.lastStepIdx = -1;
      this.lastCodeLine = -1;
      this.telemetryCounter = 0;
      this.resize();
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(160, Math.round(rect.width * dpr));
      const targetH = Math.max(90, Math.round(rect.height * dpr));
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }

    update(frameState) {
      const { chapter, index, stepIdx, codeLine, telemetry, logicState } = frameState;
      const i18n = global.CinemaI18n;
      const lang = i18n ? i18n.getLang() : 'en';
      const chapterKey = `${chapter.id}:${lang}`;
      const chapterChanged = this.lastChapterId !== chapterKey;
      if (chapterChanged) {
        this.lastChapterId = chapterKey;
        this.lastStepIdx = -1;
        this.lastCodeLine = -1;
        if (this.elBranchTag) this.elBranchTag.textContent = chapter.tag;
        if (this.elDiagramTitle) this.elDiagramTitle.textContent = chapter.diagramTitle;
        this._renderCodeBlock(chapter.code, codeLine);
      }

      if (this.lastStepIdx !== stepIdx) {
        this.lastStepIdx = stepIdx;
        const ui = i18n ? i18n.getUI() : null;
        const rawLabel = chapter.stepLabel || 'PRINCIPLE';
        const locLabel = (ui && ui.stepLabels && ui.stepLabels[rawLabel]) || rawLabel;
        if (this.elStepBadge) this.elStepBadge.textContent = `${locLabel} ${stepIdx + 1}/${chapter.formulas.length}`;
        if (this.elFormula) this.elFormula.textContent = chapter.formulas[stepIdx] || chapter.formulas[0];
        if (this.elExplanation) this.elExplanation.textContent = chapter.explanations[stepIdx] || chapter.explanations[0];
      }

      if (this.lastCodeLine !== codeLine) {
        this.lastCodeLine = codeLine;
        this._highlightCodeLine(codeLine);
      }

      this.telemetryCounter++;
      if (chapterChanged || this.telemetryCounter % 4 === 0 || this.telemetryCounter === 1) {
        this._renderTelemetry(telemetry);
      }

      if (this.ctx && this.canvas.offsetParent !== null) {
        this.resize();
        const w = this.canvas.width;
        const h = this.canvas.height;
        this.ctx.clearRect(0, 0, w, h);
        this.ctx.fillStyle = '#040711';
        this.ctx.fillRect(0, 0, w, h);
        if (this.drawDiagramFn) {
          this.drawDiagramFn(index, this.ctx, w, h, chapter, logicState || {}, frameState.localT);
        }
      }
    }

    _renderCodeBlock(lines, activeIdx) {
      if (!this.elCode) return;
      this.elCode.textContent = '';
      lines.forEach((line, i) => {
        const span = document.createElement('span');
        span.className = 'code-line' + (i === activeIdx ? ' code-line--active' : '');
        span.textContent = `${i + 1}  ${line}`;
        this.elCode.appendChild(span);
      });
    }

    _highlightCodeLine(activeIdx) {
      if (!this.elCode) return;
      const children = this.elCode.children;
      for (let i = 0; i < children.length; i++) {
        children[i].classList.toggle('code-line--active', i === activeIdx);
      }
    }

    _renderTelemetry(pairs) {
      if (!this.elTelemetry || !pairs) return;
      if (this.elTelemetry.children.length !== pairs.length) {
        this.elTelemetry.textContent = '';
        for (let i = 0; i < pairs.length; i++) {
          const wrap = document.createElement('div');
          wrap.className = 'telemetry-item';
          wrap.appendChild(document.createElement('dt'));
          wrap.appendChild(document.createElement('dd'));
          this.elTelemetry.appendChild(wrap);
        }
      }
      for (let i = 0; i < pairs.length; i++) {
        const item = this.elTelemetry.children[i];
        item.children[0].textContent = pairs[i][0];
        item.children[1].textContent = pairs[i][1];
      }
    }
  }

  /**
   * Shared HTML5 Procedural Cinema Player.
   * Configured per-film via `FilmCore.mountFilm({ chapters, exportFilename, soundProfile, renderScene, drawLogicDiagram })`.
   */
  class ProceduralCinemaPlayer {
    constructor(config) {
      this.config = config;
      this.filmId = config.filmId || document.body.dataset.film || (window.location.pathname.split('/').filter(Boolean).slice(-2, -1)[0] || '');
      this.baseChapters = config.chapters;
      this.chapters = this._localizeChapters();
      this.totalDuration = this.chapters[this.chapters.length - 1].end;

      this.canvas = document.getElementById('main-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.canvasFrame = document.getElementById('canvas-frame');
      this.stage = document.getElementById('cinema-stage');
      this.logicWindow = document.getElementById('logic-window');
      this.logicDragHandle = document.getElementById('logic-drag-handle');

      this.hudNum = document.getElementById('hud-movement-num');
      this.hudName = document.getElementById('hud-movement-name');
      this.hudEra = document.getElementById('hud-era');
      this.captionsOverlay = document.getElementById('captions-overlay');
      this.captionText = document.getElementById('caption-text');
      this.centerOverlay = document.getElementById('center-overlay');

      this.btnHeroPlay = document.getElementById('btn-hero-play');
      this.btnPlayPause = document.getElementById('btn-play-pause');
      this.iconPlay = document.getElementById('icon-play');
      this.iconPause = document.getElementById('icon-pause');
      this.btnPrev = document.getElementById('btn-prev-chapter');
      this.btnNext = document.getElementById('btn-next-chapter');
      this.btnMute = document.getElementById('btn-mute');
      this.iconVolOn = document.getElementById('icon-vol-on');
      this.iconVolOff = document.getElementById('icon-vol-off');
      this.volumeSlider = document.getElementById('volume-slider');
      this.timeReadout = document.getElementById('time-readout');
      this.scrubber = document.getElementById('timeline-scrubber');
      this.tooltip = document.getElementById('timeline-tooltip');
      this.chapterMarkers = document.getElementById('chapter-markers');
      this.chapterList = document.getElementById('chapter-list');
      this.speedSelect = document.getElementById('speed-select');
      this.btnCaptions = document.getElementById('btn-captions');
      this.btnFullscreen = document.getElementById('btn-fullscreen');

      this.btnToggleLogic = document.getElementById('btn-toggle-logic');
      this.btnDockMode = document.getElementById('btn-dock-mode');
      this.btnLogicPopmode = document.getElementById('btn-logic-popmode');
      this.btnLogicClose = document.getElementById('btn-logic-close');
      this.btnTranscript = document.getElementById('btn-transcript');
      this.transcriptDialog = document.getElementById('transcript-dialog');
      this.btnCloseTranscript = document.getElementById('btn-close-transcript');
      this.transcriptContent = document.getElementById('transcript-content');
      this.btnRecord = document.getElementById('btn-record');
      this.recordLabel = document.getElementById('record-label');
      this.recordingBanner = document.getElementById('recording-banner');
      this.recordingStatusText = document.getElementById('recording-status-text');

      this.scrubber.max = String(this.totalDuration);
      this.scrubber.setAttribute('aria-valuemax', String(this.totalDuration));

      this.audio = new FilmCore.ProceduralAudioEngine(config.soundProfile);
      this.logicInspector = new LogicPanelController(config.drawLogicDiagram);

      this.currentTime = 0;
      this.isPlaying = false;
      this.playbackRate = 1.0;
      this.captionsEnabled = true;
      this.logicVisible = true;
      this.isFloatingLogic = false;
      this.lastTimestamp = null;
      this.activeChapterIndex = -1;
      this.lastCaption = '';
      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.reducedMotionQuery.matches;

      this.mediaRecorder = null;
      this.recordedChunks = [];
      this.isRecording = false;
      this.recordStartTime = 0;

      this._buildChapterUI();
      this._buildTranscript();
      this._bindEvents();
      this._initDragLogicWindow();
      this._initI18n();
      this._resizeCanvas();

      this._renderFrame();
      this._startLoop();
    }

    _localizeChapters() {
      const i18n = global.CinemaI18n;
      if (!i18n || !this.filmId) return this.baseChapters;
      return this.baseChapters.map((ch, idx) => i18n.getLocalizedChapter(this.filmId, ch, idx));
    }

    _initI18n() {
      const i18n = global.CinemaI18n;
      if (!i18n) return;
      i18n.mountLanguageSwitcher('.header-actions');
      const apply = () => {
        this.chapters = this._localizeChapters();
        this.activeChapterIndex = -1;
        this.lastCaption = '';
        this._updateChapterLabels();
        this._buildTranscript();
        this._applyLocalizedChrome();
        this._renderFrame();
      };
      i18n.onChange(apply);
      apply();
    }

    _applyLocalizedChrome() {
      const i18n = global.CinemaI18n;
      if (!i18n) return;
      const isEnded = !this.isPlaying && this.currentTime >= this.totalDuration - 0.1;
      i18n.applyCommonFilmChrome(this.filmId, this.isFloatingLogic, this.currentTime > 0.2 && !isEnded, isEnded, this.isRecording);
      const ui = i18n.getUI();
      this.btnPlayPause.setAttribute('aria-label', this.isPlaying ? ui.pause : ui.play);
      this.btnPrev.setAttribute('aria-label', ui.prevMovement);
      this.btnNext.setAttribute('aria-label', ui.nextMovement);
      this.btnCaptions.setAttribute('aria-label', ui.captions);
      this.btnFullscreen.setAttribute('aria-label', ui.fullscreen);
      this.speedSelect.setAttribute('aria-label', ui.speed);
    }

    _updateChapterLabels() {
      this.chapters.forEach((ch, idx) => {
        const btn = this.chapterButtons[idx];
        if (!btn) return;
        const nameEl = btn.querySelector('.chapter-btn-name');
        if (nameEl) nameEl.textContent = ch.shortTitle;
      });
    }

    getChapterAt(time) {
      const t = Math.max(0, Math.min(this.totalDuration - 0.0001, time));
      for (let i = 0; i < this.chapters.length; i++) {
        const ch = this.chapters[i];
        if (t >= ch.start && t < ch.end) {
          return { chapter: ch, index: i, localT: t - ch.start, progress: (t - ch.start) / (ch.end - ch.start) };
        }
      }
      const last = this.chapters[this.chapters.length - 1];
      return { chapter: last, index: this.chapters.length - 1, localT: last.end - last.start, progress: 1 };
    }

    getCaptionAt(chapter, time) {
      for (let i = 0; i < chapter.captions.length; i++) {
        const [s, e, text] = chapter.captions[i];
        if (time >= s && time <= e) return text;
      }
      return chapter.captions[chapter.captions.length - 1][2];
    }

    _buildChapterUI() {
      const total = this.totalDuration;
      this.segFills = [];
      this.chapterButtons = [];

      this.chapters.forEach((ch) => {
        const seg = document.createElement('div');
        seg.className = 'chapter-seg';
        seg.style.flex = String((ch.end - ch.start) / total);
        seg.style.setProperty('--seg-color', ch.accent);
        const fill = document.createElement('div');
        fill.className = 'chapter-seg-fill';
        seg.appendChild(fill);
        this.chapterMarkers.appendChild(seg);
        this.segFills.push(fill);

        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-btn';
        btn.style.setProperty('--ch-accent', ch.accent);
        btn.innerHTML = `<span class="chapter-btn-num">${ch.num} · ${formatTime(ch.start)}</span><span class="chapter-btn-name">${ch.shortTitle}</span>`;
        btn.addEventListener('click', () => {
          this.seek(ch.start + 0.05);
          if (!this.isPlaying) this.play();
        });
        li.appendChild(btn);
        this.chapterList.appendChild(li);
        this.chapterButtons.push(btn);
      });
    }

    _buildTranscript() {
      this.transcriptContent.textContent = '';
      this.chapters.forEach((ch) => {
        const item = document.createElement('article');
        item.className = 'transcript-item';
        const head = document.createElement('div');
        head.className = 'transcript-item-head';
        const h3 = document.createElement('h3');
        h3.textContent = `${ch.num}. ${ch.title}`;
        h3.style.color = ch.accent;

        const ui = global.CinemaI18n ? global.CinemaI18n.getUI() : { jump: 'Jump', keyLawPrefix: 'Core Principle' };
        const jump = document.createElement('button');
        jump.type = 'button';
        jump.className = 'transcript-jump';
        jump.textContent = `${ui.jump} ${formatTime(ch.start)}`;
        jump.addEventListener('click', () => {
          this.seek(ch.start + 0.05);
          this.transcriptDialog.close();
          if (!this.isPlaying) this.play();
        });

        head.appendChild(h3);
        head.appendChild(jump);
        item.appendChild(head);

        ch.captions.forEach(([, , line]) => {
          const p = document.createElement('p');
          p.textContent = line;
          item.appendChild(p);
        });

        const formulaP = document.createElement('p');
        formulaP.style.fontFamily = 'var(--font-mono)';
        formulaP.style.fontSize = '0.76rem';
        formulaP.style.color = '#cbd5f5';
        formulaP.textContent = `${ui.keyLawPrefix}: ${ch.formulas[0]}`;
        item.appendChild(formulaP);

        this.transcriptContent.appendChild(item);
      });
    }

    _bindEvents() {
      this.btnHeroPlay.addEventListener('click', () => this.play());
      this.btnPlayPause.addEventListener('click', () => this.togglePlay());
      this.canvas.addEventListener('click', () => this.togglePlay());

      this.btnPrev.addEventListener('click', () => this.jumpChapter(-1));
      this.btnNext.addEventListener('click', () => this.jumpChapter(1));

      this.btnMute.addEventListener('click', () => {
        this.audio.setMuted(!this.audio.isMuted);
        this._syncAudioUI();
      });

      this.volumeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.audio.setVolume(val);
        if (val > 0 && this.audio.isMuted) this.audio.setMuted(false);
        this._syncAudioUI();
      });

      this.scrubber.addEventListener('input', (e) => {
        this.seek(parseFloat(e.target.value));
      });

      this.scrubber.addEventListener('mousemove', (e) => {
        const rect = this.scrubber.getBoundingClientRect();
        const frac = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        const hoverT = frac * this.totalDuration;
        const info = this.getChapterAt(hoverT);
        this.tooltip.textContent = `${formatTime(hoverT)} · ${info.chapter.num}. ${info.chapter.shortTitle}`;
        this.tooltip.style.left = `${frac * 100}%`;
        this.tooltip.dataset.visible = 'true';
      });
      this.scrubber.addEventListener('mouseleave', () => {
        this.tooltip.dataset.visible = 'false';
      });

      this.speedSelect.addEventListener('change', (e) => {
        this.playbackRate = parseFloat(e.target.value) || 1.0;
      });

      this.btnCaptions.addEventListener('click', () => {
        this.captionsEnabled = !this.captionsEnabled;
        this.btnCaptions.setAttribute('aria-pressed', String(this.captionsEnabled));
        this.captionsOverlay.dataset.hidden = String(!this.captionsEnabled);
      });

      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());

      this.btnToggleLogic.addEventListener('click', () => this.setLogicVisible(!this.logicVisible));
      this.btnLogicClose.addEventListener('click', () => this.setLogicVisible(false));
      this.btnDockMode.addEventListener('click', () => this.setFloatingLogic(!this.isFloatingLogic));
      this.btnLogicPopmode.addEventListener('click', () => this.setFloatingLogic(!this.isFloatingLogic));

      this.btnTranscript.addEventListener('click', () => {
        if (typeof this.transcriptDialog.showModal === 'function') this.transcriptDialog.showModal();
      });
      this.btnCloseTranscript.addEventListener('click', () => this.transcriptDialog.close());
      this.transcriptDialog.addEventListener('click', (e) => {
        if (e.target === this.transcriptDialog) this.transcriptDialog.close();
      });

      this.btnRecord.addEventListener('click', () => this.toggleRecording());

      window.addEventListener('resize', () => {
        this._resizeCanvas();
        this.logicInspector.resize();
        this._renderFrame();
      });
      if (this.reducedMotionQuery.addEventListener) {
        this.reducedMotionQuery.addEventListener('change', (e) => { this.reducedMotion = e.matches; });
      }

      document.addEventListener('keydown', (e) => {
        if (this.transcriptDialog.open) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

        if (e.code === 'Space') { e.preventDefault(); this.togglePlay(); }
        else if (e.code === 'ArrowRight') { e.preventDefault(); this.jumpChapter(1); }
        else if (e.code === 'ArrowLeft') { e.preventDefault(); this.jumpChapter(-1); }
        else if (e.key === 'l' || e.key === 'L') this.setLogicVisible(!this.logicVisible);
        else if (e.key === 'c' || e.key === 'C') this.btnCaptions.click();
        else if (e.key === 'm' || e.key === 'M') this.btnMute.click();
        else if (e.key === 'f' || e.key === 'F') this.toggleFullscreen();
      });
    }

    _initDragLogicWindow() {
      let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

      this.logicDragHandle.addEventListener('pointerdown', (e) => {
        if (!this.isFloatingLogic || e.target.closest('button')) return;
        dragging = true;
        this.logicDragHandle.setPointerCapture(e.pointerId);
        const rect = this.logicWindow.getBoundingClientRect();
        startX = e.clientX; startY = e.clientY;
        origLeft = rect.left; origTop = rect.top;
        this.logicWindow.style.right = 'auto';
        this.logicWindow.style.bottom = 'auto';
        this.logicWindow.style.left = `${origLeft}px`;
        this.logicWindow.style.top = `${origTop}px`;
      });

      this.logicDragHandle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = this.logicWindow.getBoundingClientRect();
        const nx = clamp(origLeft + (e.clientX - startX), 8, window.innerWidth - rect.width - 8);
        const ny = clamp(origTop + (e.clientY - startY), 8, window.innerHeight - rect.height - 8);
        this.logicWindow.style.left = `${nx}px`;
        this.logicWindow.style.top = `${ny}px`;
      });

      const endDrag = () => { dragging = false; };
      this.logicDragHandle.addEventListener('pointerup', endDrag);
      this.logicDragHandle.addEventListener('pointercancel', endDrag);
    }

    setLogicVisible(visible) {
      this.logicVisible = visible;
      this.stage.dataset.logicHidden = String(!visible);
      this.btnToggleLogic.setAttribute('aria-expanded', String(visible));
      this._resizeCanvas();
      if (visible) this.logicInspector.resize();
      this._renderFrame();
    }

    setFloatingLogic(floating) {
      this.isFloatingLogic = floating;
      if (!this.logicVisible && floating) this.setLogicVisible(true);
      this.stage.dataset.layout = floating ? 'floating' : 'docked';
      this.btnDockMode.setAttribute('aria-pressed', String(floating));
      const ui = global.CinemaI18n ? global.CinemaI18n.getUI() : { dockPanel: 'Dock Panel', floatPip: 'Float PiP' };
      this.btnDockMode.querySelector('span').textContent = floating ? ui.dockPanel : ui.floatPip;
      if (!floating) {
        this.logicWindow.style.left = '';
        this.logicWindow.style.top = '';
        this.logicWindow.style.right = '';
        this.logicWindow.style.bottom = '';
      }
      this._resizeCanvas();
      this.logicInspector.resize();
      this._renderFrame();
    }

    play() {
      if (this.currentTime >= this.totalDuration - 0.1) this.currentTime = 0;
      this.isPlaying = true;
      this.lastTimestamp = null;
      this.audio.resume();
      this._syncPlayUI();
    }

    pause() {
      this.isPlaying = false;
      this.audio.pause();
      this._syncPlayUI();
    }

    togglePlay() { if (this.isPlaying) this.pause(); else this.play(); }

    seek(t) {
      this.currentTime = clamp(t, 0, this.totalDuration);
      this._renderFrame();
    }

    jumpChapter(delta) {
      const { index, localT } = this.getChapterAt(this.currentTime);
      let targetIdx = index + delta;
      if (delta < 0 && localT > 2.2) targetIdx = index;
      targetIdx = clamp(targetIdx, 0, this.chapters.length - 1);
      this.seek(this.chapters[targetIdx].start + 0.05);
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) this.canvasFrame.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    }

    toggleRecording() {
      if (this.isRecording) { this.stopRecording(); return; }
      if (typeof MediaRecorder === 'undefined' || !this.canvas.captureStream) {
        alert('HTML5 MediaRecorder is not supported in this browser.');
        return;
      }
      try {
        this.audio.resume();
        const videoStream = this.canvas.captureStream(60);
        const audioStream = this.audio.getAudioStream();
        const tracks = [...videoStream.getVideoTracks()];
        if (audioStream) tracks.push(...audioStream.getAudioTracks());
        const combined = new MediaStream(tracks);

        const mimeTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
        const chosenMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';
        this.mediaRecorder = chosenMime
          ? new MediaRecorder(combined, { mimeType: chosenMime, videoBitsPerSecond: 6000000 })
          : new MediaRecorder(combined);

        this.recordedChunks = [];
        this.mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
        };
        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = this.config.exportFilename || 'html5-procedural-film.webm';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        };

        this.mediaRecorder.start(250);
        this.isRecording = true;
        this.recordStartTime = performance.now();
        this.btnRecord.setAttribute('aria-pressed', 'true');
        this.recordLabel.textContent = 'Stop & Save';
        this.recordingBanner.hidden = false;
        if (!this.isPlaying) this.play();
      } catch (err) {
        console.error('Recording failed:', err);
      }
    }

    stopRecording() {
      if (!this.isRecording) return;
      this.isRecording = false;
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') this.mediaRecorder.stop();
      this.btnRecord.setAttribute('aria-pressed', 'false');
      this.recordLabel.textContent = 'Export WebM';
      this.recordingBanner.hidden = true;
    }

    _syncPlayUI() {
      const isEnded = !this.isPlaying && this.currentTime >= this.totalDuration - 0.1;
      const ui = global.CinemaI18n ? global.CinemaI18n.getUI() : { play: 'Play', pause: 'Pause', replayFilm: 'Replay the Film', resumeFilm: 'Resume Film', watchFilm: 'Watch the Film' };
      this.iconPlay.hidden = this.isPlaying;
      this.iconPause.hidden = !this.isPlaying;
      this.btnPlayPause.setAttribute('aria-label', this.isPlaying ? ui.pause : ui.play);
      this.centerOverlay.dataset.playing = String(this.isPlaying);
      this.centerOverlay.dataset.ended = String(isEnded);
      const heroTitle = this.btnHeroPlay.querySelector('.hero-play-title');
      if (heroTitle) {
        heroTitle.textContent = isEnded ? ui.replayFilm : (this.currentTime > 0.2 ? ui.resumeFilm : ui.watchFilm);
      }
    }

    _syncAudioUI() {
      const muted = this.audio.isMuted || this.audio.volume === 0;
      this.iconVolOn.hidden = muted;
      this.iconVolOff.hidden = !muted;
      this.btnMute.setAttribute('aria-pressed', String(muted));
      this.btnMute.setAttribute('aria-label', muted ? 'Unmute soundtrack' : 'Mute soundtrack');
    }

    _resizeCanvas() {
      const rect = this.canvasFrame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(640, Math.round(rect.width * dpr));
      const h = Math.max(360, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    _renderFrame() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const info = this.getChapterAt(this.currentTime);
      const { chapter, index, localT, progress } = info;
      const animLt = this.reducedMotion ? localT * 0.35 : localT;
      const animGlobal = this.reducedMotion ? this.currentTime * 0.35 : this.currentTime;

      const dur = chapter.end - chapter.start;
      const fadeIn = smoothstep(0, 0.7, localT);
      const fadeOut = index === this.chapters.length - 1 ? 1 : smoothstep(0, 0.7, dur - localT);

      const res = this.config.renderScene(this.ctx, w, h, {
        chapter, index, localT: animLt, rawLocalT: localT, progress, globalT: animGlobal, sceneAlpha: fadeIn * fadeOut
      });
      const frameState = Object.assign({}, info, res);

      this.logicInspector.update(frameState);
      this.audio.update(this.currentTime, index, chapter, this.playbackRate);

      if (this.activeChapterIndex !== index) {
        this.activeChapterIndex = index;
        document.documentElement.style.setProperty('--accent', chapter.accent);
        document.documentElement.style.setProperty('--accent-secondary', chapter.accent2);
        this.hudNum.textContent = chapter.num;
        this.hudName.textContent = chapter.title;
        this.hudEra.textContent = chapter.era;

        this.chapterButtons.forEach((btn, i) => {
          if (i === index) btn.setAttribute('aria-current', 'step');
          else btn.removeAttribute('aria-current');
        });
      }

      const cap = this.getCaptionAt(chapter, this.currentTime);
      if (cap !== this.lastCaption) {
        this.lastCaption = cap;
        this.captionText.textContent = cap;
      }

      this.scrubber.value = this.currentTime.toFixed(2);
      this.scrubber.setAttribute('aria-valuenow', this.currentTime.toFixed(1));
      this.scrubber.setAttribute(
        'aria-valuetext',
        `${formatTime(this.currentTime)} of ${formatTime(this.totalDuration)}, Movement ${chapter.num}: ${chapter.title}`
      );
      this.timeReadout.textContent = `${formatTime(this.currentTime)} / ${formatTime(this.totalDuration)}`;

      this.chapters.forEach((ch, i) => {
        const pct = this.currentTime <= ch.start ? 0 : this.currentTime >= ch.end ? 100 : ((this.currentTime - ch.start) / (ch.end - ch.start)) * 100;
        this.segFills[i].style.width = `${pct}%`;
      });

      if (this.isRecording) {
        const recSec = (performance.now() - this.recordStartTime) / 1000;
        this.recordingStatusText.textContent = `Recording WebM… ${formatTime(recSec)}`;
      }
    }

    _startLoop() {
      const tick = (ts) => {
        if (this.isPlaying) {
          if (this.lastTimestamp !== null) {
            const dt = Math.min(0.1, (ts - this.lastTimestamp) / 1000);
            this.currentTime += dt * this.playbackRate;
            if (this.currentTime >= this.totalDuration) {
              this.currentTime = this.totalDuration;
              this.pause();
              if (this.isRecording) this.stopRecording();
            }
          }
          this.lastTimestamp = ts;
          this._renderFrame();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  FilmCore.mountFilm = function (config) {
    document.addEventListener('DOMContentLoaded', () => {
      FilmCore.activePlayer = new ProceduralCinemaPlayer(config);
    });
  };
})(window);
