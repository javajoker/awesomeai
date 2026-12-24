(function (global) {
  'use strict';

  const MathCinema = (global.MathCinema = global.MathCinema || {});

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  class CinemaPlayer {
    constructor() {
      this.canvas = document.getElementById('main-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.canvasFrame = document.getElementById('canvas-frame');
      this.stage = document.getElementById('cinema-stage');
      this.logicWindow = document.getElementById('logic-window');
      this.logicDragHandle = document.getElementById('logic-drag-handle');

      // HUD & Captions
      this.hudNum = document.getElementById('hud-movement-num');
      this.hudName = document.getElementById('hud-movement-name');
      this.hudEra = document.getElementById('hud-era');
      this.captionsOverlay = document.getElementById('captions-overlay');
      this.captionText = document.getElementById('caption-text');
      this.centerOverlay = document.getElementById('center-overlay');

      // Controls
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

      // Header / Logic / Transcript / Export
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

      // Subsystems
      this.audio = new MathCinema.AudioEngine();
      this.logicInspector = new MathCinema.LogicInspector();

      // State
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

      // MediaRecorder state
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

      // Render opening frame immediately so canvas is richly alive before hitting Play
      this._renderFrame();
      this._startLoop();
    }

    _getLocChapter(ch, idx) {
      return global.CinemaI18n ? global.CinemaI18n.getLocalizedChapter('math', ch, idx) : ch;
    }

    _initI18n() {
      const i18n = global.CinemaI18n;
      if (!i18n) return;
      i18n.mountLanguageSwitcher('.header-actions');
      const apply = () => {
        this.activeChapterIndex = -1;
        this.lastCaption = '';
        MathCinema.CHAPTERS.forEach((ch, idx) => {
          const loc = this._getLocChapter(ch, idx);
          const nameEl = this.chapterButtons[idx] && this.chapterButtons[idx].querySelector('.chapter-btn-name');
          if (nameEl) nameEl.textContent = loc.shortTitle;
        });
        this._buildTranscript();
        const isEnded = !this.isPlaying && this.currentTime >= MathCinema.TOTAL_DURATION - 0.1;
        i18n.applyCommonFilmChrome('math', this.isFloatingLogic, this.currentTime > 0.2 && !isEnded, isEnded, this.isRecording);
        const ui = i18n.getUI();
        this.btnPlayPause.setAttribute('aria-label', this.isPlaying ? ui.pause : ui.play);
        this.btnPrev.setAttribute('aria-label', ui.prevMovement);
        this.btnNext.setAttribute('aria-label', ui.nextMovement);
        this.btnCaptions.setAttribute('aria-label', ui.captions);
        this.btnFullscreen.setAttribute('aria-label', ui.fullscreen);
        this._renderFrame();
      };
      i18n.onChange(apply);
      apply();
    }

    _buildChapterUI() {
      const total = MathCinema.TOTAL_DURATION;
      this.segFills = [];
      this.chapterButtons = [];

      MathCinema.CHAPTERS.forEach((ch, idx) => {
        // Timeline segment bar
        const seg = document.createElement('div');
        seg.className = 'chapter-seg';
        seg.style.flex = String((ch.end - ch.start) / total);
        seg.style.setProperty('--seg-color', ch.accent);
        const fill = document.createElement('div');
        fill.className = 'chapter-seg-fill';
        seg.appendChild(fill);
        this.chapterMarkers.appendChild(seg);
        this.segFills.push(fill);

        // Chapter strip button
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
      const ui = global.CinemaI18n ? global.CinemaI18n.getUI() : { jump: 'Jump', keyLawPrefix: 'Key Law' };
      MathCinema.CHAPTERS.forEach((baseCh, idx) => {
        const ch = this._getLocChapter(baseCh, idx);
        const item = document.createElement('article');
        item.className = 'transcript-item';

        const head = document.createElement('div');
        head.className = 'transcript-item-head';
        const h3 = document.createElement('h3');
        h3.textContent = `${ch.num}. ${ch.title}`;
        h3.style.color = ch.accent;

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
        const nextMuted = !this.audio.isMuted;
        this.audio.setMuted(nextMuted);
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
        const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const hoverT = frac * MathCinema.TOTAL_DURATION;
        const info = MathCinema.getChapterAt(hoverT);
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

      // Logic Window controls
      this.btnToggleLogic.addEventListener('click', () => this.setLogicVisible(!this.logicVisible));
      this.btnLogicClose.addEventListener('click', () => this.setLogicVisible(false));
      this.btnDockMode.addEventListener('click', () => this.setFloatingLogic(!this.isFloatingLogic));
      this.btnLogicPopmode.addEventListener('click', () => this.setFloatingLogic(!this.isFloatingLogic));

      // Transcript Modal
      this.btnTranscript.addEventListener('click', () => {
        if (typeof this.transcriptDialog.showModal === 'function') {
          this.transcriptDialog.showModal();
        }
      });
      this.btnCloseTranscript.addEventListener('click', () => this.transcriptDialog.close());
      this.transcriptDialog.addEventListener('click', (e) => {
        if (e.target === this.transcriptDialog) this.transcriptDialog.close();
      });

      // Video Export (WebM)
      this.btnRecord.addEventListener('click', () => this.toggleRecording());

      // Resize & Reduced Motion listeners
      window.addEventListener('resize', () => {
        this._resizeCanvas();
        this.logicInspector.resize();
        this._renderFrame();
      });
      if (this.reducedMotionQuery.addEventListener) {
        this.reducedMotionQuery.addEventListener('change', (e) => {
          this.reducedMotion = e.matches;
        });
      }

      // Keyboard Shortcuts
      document.addEventListener('keydown', (e) => {
        if (this.transcriptDialog.open) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

        if (e.code === 'Space') {
          e.preventDefault();
          this.togglePlay();
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          this.jumpChapter(1);
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          this.jumpChapter(-1);
        } else if (e.key === 'l' || e.key === 'L') {
          this.setLogicVisible(!this.logicVisible);
        } else if (e.key === 'c' || e.key === 'C') {
          this.btnCaptions.click();
        } else if (e.key === 'm' || e.key === 'M') {
          this.btnMute.click();
        } else if (e.key === 'f' || e.key === 'F') {
          this.toggleFullscreen();
        }
      });
    }

    _initDragLogicWindow() {
      let dragging = false;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      this.logicDragHandle.addEventListener('pointerdown', (e) => {
        if (!this.isFloatingLogic || e.target.closest('button')) return;
        dragging = true;
        this.logicDragHandle.setPointerCapture(e.pointerId);
        const rect = this.logicWindow.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        this.logicWindow.style.right = 'auto';
        this.logicWindow.style.bottom = 'auto';
        this.logicWindow.style.left = `${origLeft}px`;
        this.logicWindow.style.top = `${origTop}px`;
      });

      this.logicDragHandle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = this.logicWindow.getBoundingClientRect();
        const nx = Math.max(8, Math.min(window.innerWidth - rect.width - 8, origLeft + (e.clientX - startX)));
        const ny = Math.max(8, Math.min(window.innerHeight - rect.height - 8, origTop + (e.clientY - startY)));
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
      // Clear custom dragged coordinates when docking back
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
      if (this.currentTime >= MathCinema.TOTAL_DURATION - 0.1) {
        this.currentTime = 0;
      }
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

    togglePlay() {
      if (this.isPlaying) this.pause(); else this.play();
    }

    seek(t) {
      this.currentTime = Math.max(0, Math.min(MathCinema.TOTAL_DURATION, t));
      this._renderFrame();
    }

    jumpChapter(delta) {
      const { index, localT } = MathCinema.getChapterAt(this.currentTime);
      let targetIdx = index + delta;
      if (delta < 0 && localT > 2.2) targetIdx = index; // restart current movement if >2s in
      targetIdx = Math.max(0, Math.min(MathCinema.CHAPTERS.length - 1, targetIdx));
      this.seek(MathCinema.CHAPTERS[targetIdx].start + 0.05);
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        this.canvasFrame.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }

    toggleRecording() {
      if (this.isRecording) {
        this.stopRecording();
        return;
      }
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
          a.download = 'the-family-of-mathematics.webm';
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
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
      this.btnRecord.setAttribute('aria-pressed', 'false');
      this.recordLabel.textContent = 'Export WebM';
      this.recordingBanner.hidden = true;
    }

    _syncPlayUI() {
      const isEnded = !this.isPlaying && this.currentTime >= MathCinema.TOTAL_DURATION - 0.1;
      const ui = global.CinemaI18n ? global.CinemaI18n.getUI() : { play: 'Play', pause: 'Pause', replayFilm: 'Replay the Film', resumeFilm: 'Resume Film', watchFilm: 'Watch the Film' };
      this.iconPlay.hidden = this.isPlaying;
      this.iconPause.hidden = !this.isPlaying;
      // Label toggles cleanly without aria-pressed (per WCAG guidance)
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
      const frameState = MathCinema.renderMainFrame(this.ctx, w, h, this.currentTime, this.reducedMotion);
      const { chapter, index } = frameState;

      // Update Logic Inspector Window
      this.logicInspector.update(frameState);

      // Update Web Audio engine
      this.audio.update(this.currentTime, index, chapter, this.playbackRate);

      const locChapter = this._getLocChapter(chapter, index);
      // Update HUD & Theme accent when chapter changes
      if (this.activeChapterIndex !== index) {
        this.activeChapterIndex = index;
        document.documentElement.style.setProperty('--accent', locChapter.accent);
        document.documentElement.style.setProperty('--accent-secondary', locChapter.accent2);
        this.hudNum.textContent = locChapter.num;
        this.hudName.textContent = locChapter.title;
        this.hudEra.textContent = locChapter.era;

        this.chapterButtons.forEach((btn, i) => {
          if (i === index) btn.setAttribute('aria-current', 'step');
          else btn.removeAttribute('aria-current');
        });
      }

      // Update synchronized captions
      const cap = MathCinema.getCaptionAt(locChapter, this.currentTime);
      if (cap !== this.lastCaption) {
        this.lastCaption = cap;
        this.captionText.textContent = cap;
      }

      // Update scrubber & chapter fill segments
      this.scrubber.value = this.currentTime.toFixed(2);
      this.scrubber.setAttribute('aria-valuenow', this.currentTime.toFixed(1));
      this.scrubber.setAttribute(
        'aria-valuetext',
        `${formatTime(this.currentTime)} of ${formatTime(MathCinema.TOTAL_DURATION)}, Movement ${chapter.num}: ${chapter.title}`
      );
      this.timeReadout.textContent = `${formatTime(this.currentTime)} / ${formatTime(MathCinema.TOTAL_DURATION)}`;

      MathCinema.CHAPTERS.forEach((ch, i) => {
        const pct = this.currentTime <= ch.start
          ? 0
          : this.currentTime >= ch.end
            ? 100
            : ((this.currentTime - ch.start) / (ch.end - ch.start)) * 100;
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
            if (this.currentTime >= MathCinema.TOTAL_DURATION) {
              this.currentTime = MathCinema.TOTAL_DURATION;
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

  document.addEventListener('DOMContentLoaded', () => {
    MathCinema.player = new CinemaPlayer();
  });
})(window);
