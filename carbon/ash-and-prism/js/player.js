/*
 * player.js — Projector & interactive controller for "Ash & Prism" (Carbon · Z = 6).
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});
  const { LENGTH, MOVEMENTS, WORDS, LANG_KEY, pickLanguage, formatTime, getMovementIndex, getActiveCaption } = Carbon.Script;

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const glCanvas = $('gl-canvas');
  const hudCanvas = $('hud-canvas');
  const seek = $('seek');
  const morphSlider = $('morph-slider');

  let renderer, hud, audio;
  let lang = pickLanguage();
  let words = WORDS[lang];

  let state = 'cover'; // cover | playing | paused | ended | explore | saving
  let time = 0;
  let animTime = 0;
  let clockOffset = 0;
  let clockStartMs = 0;
  let lastFrameMs = 0;

  let lensEnabled = false;
  let exploreMvt = 3; // Default to C₆₀ Buckminsterfullerene fold showcase
  let morphVal = 0.72;
  let orbitYaw = 0;
  let orbitPitch = 0.24;
  let zoom = 1.0;
  let pointerX = 0;
  let pointerY = 0;
  let lastChimeMs = 0;

  let quality = 1.0;
  let smoothDt = 0.016;
  let lastQualityCheck = 0;
  let seeking = false;
  let idleTimer = 0;
  let toastTimer = 0;

  let recorder = null;
  let exportCanvas = null;
  let exportCtx = null;
  let exportTap = null;

  const calmMQ = matchMedia('(prefers-reduced-motion: reduce)');
  let isCalm = calmMQ.matches;
  calmMQ.addEventListener('change', () => { isCalm = calmMQ.matches; });

  function syncRangeCSS(input) {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const val = Number(input.value || 0);
    input.style.setProperty('--attr-min', String(min));
    input.style.setProperty('--attr-max', String(max));
    input.style.setProperty('--control-value', String(val));
  }

  function showToast(text, sec) {
    const el = $('toast');
    clearTimeout(toastTimer);
    el.textContent = text;
    el.classList.add('on');
    if (sec) {
      toastTimer = setTimeout(() => el.classList.remove('on'), sec * 1000);
    }
  }

  function hideToast() {
    clearTimeout(toastTimer);
    $('toast').classList.remove('on');
  }

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    updateLabels();
    if (next !== 'playing') {
      stage.classList.remove('quiet');
      clearTimeout(idleTimer);
    } else {
      stir();
    }
  }

  function setAccentFor(mvtIdx) {
    const mvt = MOVEMENTS[mvtIdx] || MOVEMENTS[0];
    document.documentElement.style.setProperty('--accent', mvt.accent);
    $('mvt-pill').textContent = `${mvt.roman} · ${words.mvtNames[mvtIdx]}`;
    document.querySelectorAll('.mvt-dot').forEach((btn, i) => {
      if (i === mvtIdx) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    document.querySelectorAll('.tab-btn').forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(state === 'explore' && i === exploreMvt));
    });
    if (state === 'explore') {
      $('morph-label').textContent = words.morphLabels[exploreMvt];
    }
  }

  function updateLabels() {
    const playing = state === 'playing' || state === 'saving';
    const playBtn = $('btn-play');
    playBtn.setAttribute('aria-label', playing ? words.pause : words.play);
    // No aria-pressed on play/pause button because its accessible name toggles

    $('btn-mute').setAttribute('aria-label', words.mute);
    $('btn-mute').setAttribute('aria-pressed', String(!!(audio && audio.muted)));
    $('btn-full').setAttribute('aria-label', words.full);
    $('btn-lens').textContent = words.lens;
    $('btn-lens').setAttribute('aria-pressed', String(lensEnabled));
    $('btn-explore').textContent = state === 'explore' ? words.exitExplore : words.explore;
    $('btn-explore').setAttribute('aria-pressed', String(state === 'explore'));
    $('save-label').textContent = state === 'saving' ? words.stopSave : words.save;
    $('btn-save').setAttribute('aria-pressed', String(state === 'saving'));
    $('mvt-dots').setAttribute('aria-label', words.movementJump);
    $('seek-label').textContent = words.timeline;
    $('lang').setAttribute('aria-label', words.language);
  }

  function applyLanguage(nextLang) {
    lang = WORDS[nextLang] ? nextLang : 'en';
    words = WORDS[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = `${words.title} | ${words.back}`;
    $('lang').value = lang;
    $('link-back').textContent = `← ${words.back}`;
    $('cover-by').textContent = words.by;
    $('cover-title').textContent = words.title;
    $('cover-sub').textContent = words.subtitle;
    $('ignite-label').textContent = words.begin;
    $('cover-facts').textContent = words.facts;
    $('end-kicker').textContent = words.endKicker;
    $('end-line').textContent = words.endLine;
    $('btn-replay').textContent = words.replay;
    $('btn-end-explore').textContent = words.explore;
    setAccentFor(state === 'explore' ? exploreMvt : getMovementIndex(time));
    updateLabels();
  }

  function buildJumpButtons() {
    const dots = $('mvt-dots');
    const tabs = $('allotrope-tabs');
    dots.innerHTML = '';
    tabs.innerHTML = '';

    MOVEMENTS.forEach((m, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'mvt-dot';
      dot.textContent = m.roman;
      dot.setAttribute('aria-label', `${m.roman} · ${words.mvtNames[i]}`);
      dot.addEventListener('click', () => {
        if (state === 'cover') play(m.start);
        else to(m.start);
      });
      dots.appendChild(dot);

      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab-btn';
      tab.textContent = m.roman;
      tab.setAttribute('aria-pressed', String(i === exploreMvt));
      tab.addEventListener('click', () => {
        setExploreMvt(i);
      });
      tabs.appendChild(tab);
    });
  }

  function getClock(nowMs) {
    const heard = audio.time();
    if (heard !== null) return heard;
    return clockOffset + (nowMs - clockStartMs) / 1000;
  }

  function play(atSec) {
    if (!renderer) return;
    const target = atSec !== undefined ? atSec : time;
    time = target >= LENGTH - 0.1 ? 0 : Math.max(0, target);
    clockOffset = time;
    clockStartMs = performance.now();
    orbitYaw = 0;
    orbitPitch = 0.18;
    zoom = 1.0;

    audio.wake();
    if (!audio.start(time)) {
      audio.render().then(() => {
        if (state === 'playing' || state === 'saving') {
          const cur = getClock(performance.now());
          if (audio.start(cur)) {
            clockOffset = cur;
            clockStartMs = performance.now();
          }
        }
      }).catch(() => {});
    }
    if (state !== 'saving') setState('playing');
  }

  function pause() {
    if (state !== 'playing') return;
    time = getClock(performance.now());
    audio.stop();
    setState('paused');
  }

  function togglePlay() {
    if (state === 'saving') { stopExport(); return; }
    if (state === 'playing') pause();
    else if (state === 'explore') { exitExplore(true); }
    else play(state === 'ended' || state === 'cover' ? 0 : time);
  }

  function to(sec) {
    const clamped = Math.max(0, Math.min(LENGTH, sec));
    if (state === 'saving') return;
    time = clamped;
    if (state === 'playing') {
      play(Math.min(clamped, LENGTH - 0.1));
    } else if (state === 'explore') {
      exploreMvt = getMovementIndex(clamped);
      setAccentFor(exploreMvt);
    } else {
      setState(clamped >= LENGTH - 0.1 ? 'ended' : 'paused');
    }
    seek.value = String(time);
    syncRangeCSS(seek);
  }

  function enterExplore(mvtIdx) {
    if (state === 'saving') stopExport();
    audio.stop();
    exploreMvt = mvtIdx !== undefined ? mvtIdx : (state === 'cover' || state === 'ended' ? 3 : getMovementIndex(time));
    orbitYaw = 0.25;
    orbitPitch = 0.26;
    zoom = 1.0;
    morphVal = exploreMvt === 3 ? 0.72 : exploreMvt === 4 ? 0.92 : 0.65;
    morphSlider.value = String(morphVal);
    syncRangeCSS(morphSlider);
    $('morph-readout').textContent = `${Math.round(morphVal * 100)}%`;
    setState('explore');
    setAccentFor(exploreMvt);
    showToast(words.exploreHint, 5.5);
    audio.playExploreChime(exploreMvt / 5);
  }

  function exitExplore(resume) {
    hideToast();
    time = MOVEMENTS[exploreMvt].start;
    if (resume) play(time);
    else setState('paused');
  }

  function setExploreMvt(idx) {
    exploreMvt = Math.max(0, Math.min(5, idx));
    setAccentFor(exploreMvt);
    audio.playExploreChime(exploreMvt / 5);
    if (exploreMvt === 3) {
      morphVal = 0.68;
      morphSlider.value = String(morphVal);
      syncRangeCSS(morphSlider);
      $('morph-readout').textContent = `${Math.round(morphVal * 100)}%`;
    }
  }

  function setMorph(val) {
    morphVal = Math.max(0, Math.min(1, val));
    morphSlider.value = String(morphVal);
    syncRangeCSS(morphSlider);
    $('morph-readout').textContent = `${Math.round(morphVal * 100)}%`;
    const now = performance.now();
    if (state === 'explore' && now - lastChimeMs > 320) {
      lastChimeMs = now;
      audio.playExploreChime(morphVal);
    }
  }

  function toggleLens() {
    lensEnabled = !lensEnabled;
    updateLabels();
  }

  function fit() {
    if (!renderer) return;
    if (state === 'saving') {
      renderer.resize(1920, 1080, 1);
      hud.resize(1920, 1080, 1);
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const maxPixels = 3.8e6;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(maxPixels / Math.max(1, w * h))) * quality;
    renderer.resize(w, h, dpr);
    hud.resize(w, h, dpr);
  }

  function stir() {
    stage.classList.remove('quiet');
    clearTimeout(idleTimer);
    if (state === 'playing') {
      idleTimer = setTimeout(() => {
        if (state === 'playing' && !document.activeElement.closest('.transport, .top-bar')) {
          stage.classList.add('quiet');
        }
      }, 2800);
    }
  }

  /* ---------------- 1080p Export ---------------- */
  function startExport() {
    if (!window.MediaRecorder || !glCanvas.captureStream) {
      showToast(words.exportUnsupported, 4.5);
      return;
    }
    const kinds = [
      'video/mp4;codecs=avc1.640028,mp4a.40.2',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    const mime = kinds.find((k) => MediaRecorder.isTypeSupported(k));
    if (!mime) {
      showToast(words.exportUnsupported, 4.5);
      return;
    }
    audio.wake();
    audio.stop();
    audio.render().then(() => {
      exportCanvas = document.createElement('canvas');
      exportCanvas.width = 1920;
      exportCanvas.height = 1080;
      exportCtx = exportCanvas.getContext('2d');
      setState('saving');
      fit();

      const stream = exportCanvas.captureStream(60);
      exportTap = audio.ctx.createMediaStreamDestination();
      audio.out.connect(exportTap);
      exportTap.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));

      const chunks = [];
      recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 14e6,
        audioBitsPerSecond: 192e3
      });
      recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ash-and-prism-${lang}.${mime.includes('mp4') ? 'mp4' : 'webm'}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        try { audio.out.disconnect(exportTap); } catch (_) { /* ignore */ }
        stream.getTracks().forEach((t) => t.stop());
        recorder = null;
        exportCanvas = null;
        exportCtx = null;
        fit();
        showToast(words.savedNote, 4.0);
      };
      recorder.start(1000);
      play(0);
      showToast(words.savingNote, 6.0);
    }).catch(() => showToast(words.exportUnsupported, 4.0));
  }

  function stopExport() {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    audio.stop();
    setState(time >= LENGTH - 0.1 ? 'ended' : 'paused');
  }

  /* ---------------- Main Loop ---------------- */
  let lastMvtShown = -1;
  function frame(nowMs) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (nowMs - (lastFrameMs || nowMs)) / 1000);
    lastFrameMs = nowMs;

    if (state === 'playing' || state === 'saving') {
      time = getClock(nowMs);
      if (time >= LENGTH) {
        time = LENGTH;
        audio.stop();
        if (state === 'saving') stopExport();
        else setState('ended');
      }
      animTime = time;
    } else {
      animTime += dt * (isCalm ? 0.25 : 0.85);
    }

    if (document.hidden || !renderer) return;

    const activeMvt = state === 'explore' ? exploreMvt : getMovementIndex(time);
    if (activeMvt !== lastMvtShown) {
      lastMvtShown = activeMvt;
      setAccentFor(activeMvt);
    }

    // Subtle opening/ending fade
    const fade = state === 'cover' ? 0.82
      : state === 'playing' || state === 'saving'
        ? Math.min(1, time / 1.4) * Math.min(1, (LENGTH - time) / 1.8)
        : 1.0;

    const info = renderer.render({
      time: state === 'cover' ? 128.0 + (animTime % 18) : time,
      animTime,
      calm: isCalm,
      exploreMode: state === 'explore',
      exploreMvt,
      morphOverride: state === 'explore' ? morphVal : null,
      pointerX,
      pointerY,
      orbitYaw,
      orbitPitch,
      zoom,
      fade: state === 'cover' ? 0.92 : fade
    });

    hud.drawLens({
      enabled: lensEnabled || state === 'explore',
      mvtIdx: activeMvt,
      time,
      c60Fold: info.c60Fold
    });

    // Update caption
    const cap = state === 'playing' || state === 'paused' || state === 'saving' ? getActiveCaption(time) : null;
    const capEl = $('caption-text');
    if (cap) {
      const txt = words[cap.key] || '';
      if (capEl.textContent !== txt) capEl.textContent = txt;
      capEl.style.opacity = cap.opacity.toFixed(3);
    } else {
      capEl.style.opacity = '0';
    }

    // Composite 1080p frame during export
    if (state === 'saving' && exportCtx) {
      const mvt = MOVEMENTS[activeMvt];
      hud.renderExportComposite(
        exportCtx, 1920, 1080, glCanvas,
        cap ? { text: words[cap.key], opacity: cap.opacity } : null,
        `${mvt.roman} · ${words.mvtNames[activeMvt]}`,
        lang
      );
    }

    // Sync timeline scrubber & clock
    if (!seeking) {
      seek.value = time.toFixed(2);
      syncRangeCSS(seek);
    }
    const timeStr = formatTime(time);
    seek.setAttribute('aria-valuetext', `${timeStr} — ${MOVEMENTS[activeMvt].roman} · ${words.mvtNames[activeMvt]}`);
    const clockEl = $('clock');
    clockEl.innerHTML = `${timeStr}<span class="dur-total"> / 3:00</span>`;

    // Adaptive resolution safeguard
    if (state === 'playing' && dt > 0 && dt < 0.085) {
      smoothDt = smoothDt * 0.95 + dt * 0.05;
      if (smoothDt > 0.030 && quality > 0.55 && nowMs - lastQualityCheck > 2000) {
        quality = Math.max(0.55, quality * 0.85);
        smoothDt = 0.016;
        lastQualityCheck = nowMs;
        fit();
      } else if (smoothDt < 0.020 && quality < 1.0 && nowMs - lastQualityCheck > 4500) {
        quality = Math.min(1.0, quality / 0.85);
        lastQualityCheck = nowMs;
        fit();
      }
    }
  }

  /* ---------------- Pointer, Wheel, Keyboard ---------------- */
  let dragging = false;
  let lastPX = 0, lastPY = 0;

  glCanvas.addEventListener('pointerdown', (e) => {
    stir();
    if (state === 'explore') {
      dragging = true;
      lastPX = e.clientX;
      lastPY = e.clientY;
      glCanvas.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
    } else if (state === 'playing') {
      pause();
    } else if (state === 'paused') {
      play();
    }
  });

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    if (state === 'playing') stir();
    if (dragging && state === 'explore') {
      const dx = e.clientX - lastPX;
      const dy = e.clientY - lastPY;
      lastPX = e.clientX;
      lastPY = e.clientY;
      orbitYaw -= dx * 0.008;
      orbitPitch = Math.max(-1.05, Math.min(1.05, orbitPitch + dy * 0.008));
    }
  }, { passive: true });

  const endDrag = () => {
    dragging = false;
    stage.classList.remove('dragging');
  };
  glCanvas.addEventListener('pointerup', endDrag);
  glCanvas.addEventListener('pointercancel', endDrag);

  glCanvas.addEventListener('wheel', (e) => {
    if (state !== 'explore') return;
    e.preventDefault();
    zoom = Math.max(0.65, Math.min(2.2, zoom * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0018)));
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'SELECT') return;
    const isBtn = e.target.tagName === 'BUTTON' || e.target.tagName === 'A';
    if (e.key === ' ' || e.key === 'k') {
      if (isBtn && e.key === ' ') return;
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight' && e.target !== seek && e.target !== morphSlider) {
      to(time + 5);
    } else if (e.key === 'ArrowLeft' && e.target !== seek && e.target !== morphSlider) {
      to(time - 5);
    } else if (e.key === 'l') {
      toggleLens();
    } else if (e.key === 'e') {
      if (state === 'explore') exitExplore(false);
      else enterExplore();
    } else if (e.key === 'm') {
      audio.mute(!audio.muted);
      updateLabels();
    } else if (e.key === 'f') {
      toggleFullscreen();
    } else if (e.key === 'Escape' && state === 'explore') {
      exitExplore(false);
    }
  });

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  /* ---------------- Wire Controls ---------------- */
  $('btn-ignite').addEventListener('click', () => play(0));
  $('btn-play').addEventListener('click', togglePlay);
  $('btn-replay').addEventListener('click', () => play(0));
  $('btn-end-explore').addEventListener('click', () => enterExplore(3));
  $('btn-lens').addEventListener('click', toggleLens);
  $('btn-explore').addEventListener('click', () => {
    if (state === 'explore') exitExplore(false);
    else enterExplore();
  });
  $('btn-mute').addEventListener('click', () => {
    audio.mute(!audio.muted);
    updateLabels();
  });
  $('btn-full').addEventListener('click', toggleFullscreen);
  $('btn-save').addEventListener('click', () => {
    if (state === 'saving') stopExport();
    else startExport();
  });
  $('lang').addEventListener('change', (e) => {
    applyLanguage(e.target.value);
    buildJumpButtons();
    setAccentFor(state === 'explore' ? exploreMvt : getMovementIndex(time));
    try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* ignore */ }
  });

  seek.addEventListener('input', () => {
    seeking = true;
    syncRangeCSS(seek);
    to(Number(seek.value));
  });
  seek.addEventListener('change', () => { seeking = false; });

  morphSlider.addEventListener('input', () => {
    setMorph(Number(morphSlider.value));
  });

  /* ---------------- Init ---------------- */
  audio = new Carbon.Audio();
  applyLanguage(lang);
  buildJumpButtons();
  syncRangeCSS(seek);
  syncRangeCSS(morphSlider);

  if (!window.MediaRecorder || !glCanvas.captureStream) {
    $('btn-save').hidden = true;
  }
  if (!document.documentElement.requestFullscreen) {
    $('btn-full').hidden = true;
  }

  try {
    renderer = new Carbon.Renderer(glCanvas);
    hud = new Carbon.HUD(hudCanvas);
  } catch (err) {
    console.warn('WebGL2 init failed:', err);
    stage.classList.add('no-gl');
    showToast(words.nogl, 0);
    return;
  }

  fit();
  window.addEventListener('resize', fit);
  glCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    showToast(words.nogl, 0);
  });

  // Pre-render stereo score shortly after load so playback starts instantaneously
  setTimeout(() => { audio.render().catch(() => {}); }, 250);
  requestAnimationFrame(frame);

  // Public handle for inspection / debugging
  Carbon.Player = {
    play,
    pause,
    to,
    enterExplore,
    exitExplore,
    setExploreMvt,
    setMorph,
    toggleLens,
    setLens(on) { lensEnabled = !!on; updateLabels(); },
    get state() { return state; },
    get time() { return time; },
    get exploreMvt() { return exploreMvt; },
    get morph() { return morphVal; },
    audio,
    renderer
  };
})(window);
