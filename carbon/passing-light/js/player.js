/*
 * player.js — Screening room controller for "The Passing Light" (Carbon · Plate I).
 */
(function (root) {
  'use strict';

  const PL = (root.PassingLight = root.PassingLight || {});
  const { LENGTH, ACTS, WORDS, LANG_KEY, pickLanguage, formatTime, getActIndex, getActiveCaption } = PL.Script;

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const glCanvas = $('gl-canvas');
  const seek = $('seek');
  const sunSlider = $('sun-slider');
  const weatherSlider = $('weather-slider');

  let renderer, audio;
  let lang = pickLanguage();
  let words = WORDS[lang];

  let state = 'cover'; // cover | playing | paused | ended | dwell | saving
  let time = 0;
  let animTime = 0;
  let clockOffset = 0;
  let clockStartMs = 0;
  let lastMs = 0;

  let showCaptions = true;
  let scopeOn = false;
  let dwellAct = 3; // Default to Lanterns at Dusk when dwelling
  let sunVal = ACTS[3].defaultSun;
  let breezeVal = 0.45;
  let pointerX = 0;
  let pointerY = 0;
  let lastRippleMs = 0;
  let lastChimeMs = 0;

  let quality = 1.0;
  let smoothDt = 0.016;
  let lastQualityMs = 0;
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

  function syncRange(input) {
    input.style.setProperty('--attr-min', String(input.min || 0));
    input.style.setProperty('--attr-max', String(input.max || 100));
    input.style.setProperty('--control-value', String(input.value || 0));
  }

  function toast(text, sec) {
    const el = $('toast');
    clearTimeout(toastTimer);
    el.textContent = text;
    el.classList.add('on');
    if (sec) toastTimer = setTimeout(() => el.classList.remove('on'), sec * 1000);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    $('toast').classList.remove('on');
  }

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    updateLabels();
    if (next === 'playing') stir();
    else { stage.classList.remove('quiet'); clearTimeout(idleTimer); }
  }

  function setAccent(actIdx) {
    const act = ACTS[actIdx] || ACTS[0];
    document.documentElement.style.setProperty('--accent', act.accent);
    $('act-pill').textContent = `${act.roman} · ${words.actNames[actIdx]}`;
    document.querySelectorAll('.act-dot').forEach((b, i) => {
      if (i === actIdx) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.tab-btn').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(state === 'dwell' && i === dwellAct));
    });
  }

  function updateLabels() {
    const playing = state === 'playing' || state === 'saving';
    $('btn-play').setAttribute('aria-label', playing ? words.pause : words.play);
    $('btn-mute').setAttribute('aria-label', words.mute);
    $('btn-mute').setAttribute('aria-pressed', String(!!(audio && audio.muted)));
    $('btn-full').setAttribute('aria-label', words.full);
    $('btn-captions').textContent = words.captions;
    $('btn-captions').setAttribute('aria-pressed', String(showCaptions));
    stage.dataset.captions = String(showCaptions);
    $('btn-scope').textContent = words.scope;
    $('btn-scope').setAttribute('aria-pressed', String(scopeOn));
    stage.dataset.scope = String(scopeOn);
    $('btn-dwell').textContent = state === 'dwell' ? words.exitDwell : words.dwell;
    $('btn-dwell').setAttribute('aria-pressed', String(state === 'dwell'));
    $('save-label').textContent = state === 'saving' ? words.stopSave : words.save;
    $('btn-save').setAttribute('aria-pressed', String(state === 'saving'));
    $('sun-label').textContent = words.hourLabel;
    $('weather-label').textContent = words.weatherLabel;
    $('act-dots').setAttribute('aria-label', words.actJump);
    $('seek-label').textContent = words.timeline;
    $('lang').setAttribute('aria-label', words.language);
  }

  function applyLang(next) {
    lang = WORDS[next] ? next : 'en';
    words = WORDS[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = `${words.title} | ${words.back}`;
    $('lang').value = lang;
    $('link-back').textContent = `← ${words.back}`;
    $('cover-by').textContent = words.by;
    $('cover-title').textContent = words.title;
    $('cover-sub').textContent = words.subtitle;
    $('enter-label').textContent = words.begin;
    $('cover-facts').textContent = words.facts;
    $('end-kicker').textContent = words.endKicker;
    $('end-line').textContent = words.endLine;
    $('btn-replay').textContent = words.replay;
    $('btn-end-dwell').textContent = words.dwell;
    setAccent(state === 'dwell' ? dwellAct : getActIndex(time));
    updateLabels();
  }

  function buildButtons() {
    const dots = $('act-dots');
    const tabs = $('scene-tabs');
    dots.innerHTML = '';
    tabs.innerHTML = '';
    ACTS.forEach((a, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'act-dot';
      d.textContent = a.roman;
      d.setAttribute('aria-label', `${a.roman} · ${words.actNames[i]}`);
      d.addEventListener('click', () => (state === 'cover' ? play(a.start) : to(a.start)));
      dots.appendChild(d);

      const t = document.createElement('button');
      t.type = 'button';
      t.className = 'tab-btn';
      t.textContent = a.roman;
      t.setAttribute('aria-pressed', String(i === dwellAct));
      t.addEventListener('click', () => setDwellAct(i));
      tabs.appendChild(t);
    });
  }

  function getClock(nowMs) {
    const heard = audio.time();
    return heard !== null ? heard : clockOffset + (nowMs - clockStartMs) / 1000;
  }

  function play(atSec) {
    if (!renderer) return;
    const target = atSec !== undefined ? atSec : time;
    time = target >= LENGTH - 0.1 ? 0 : Math.max(0, target);
    clockOffset = time;
    clockStartMs = performance.now();
    audio.wake();
    if (!audio.start(time)) {
      audio.render().then(() => {
        if (state === 'playing' || state === 'saving') {
          const cur = getClock(performance.now());
          if (audio.start(cur)) { clockOffset = cur; clockStartMs = performance.now(); }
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
    else if (state === 'dwell') exitDwell(true);
    else play(state === 'ended' || state === 'cover' ? 0 : time);
  }

  function to(sec) {
    const clamped = Math.max(0, Math.min(LENGTH, sec));
    if (state === 'saving') return;
    time = clamped;
    if (state === 'playing') play(Math.min(clamped, LENGTH - 0.1));
    else if (state === 'dwell') setDwellAct(getActIndex(clamped));
    else setState(clamped >= LENGTH - 0.1 ? 'ended' : 'paused');
    seek.value = String(time);
    syncRange(seek);
  }

  function enterDwell(actIdx) {
    if (state === 'saving') stopExport();
    audio.stop();
    dwellAct = actIdx !== undefined ? actIdx : (state === 'cover' || state === 'ended' ? 3 : getActIndex(time));
    sunVal = ACTS[dwellAct].defaultSun;
    breezeVal = ACTS[dwellAct].defaultWeather;
    sunSlider.value = String(sunVal); syncRange(sunSlider);
    weatherSlider.value = String(breezeVal); syncRange(weatherSlider);
    setState('dwell');
    setAccent(dwellAct);
    toast(words.dwellHint, 5.5);
    audio.playTouchNote(dwellAct, 0.5);
  }

  function exitDwell(resume) {
    hideToast();
    time = ACTS[dwellAct].start + 4.0;
    if (resume) play(time);
    else setState('paused');
  }

  function setDwellAct(idx) {
    dwellAct = Math.max(0, Math.min(4, idx));
    sunVal = ACTS[dwellAct].defaultSun;
    breezeVal = ACTS[dwellAct].defaultWeather;
    sunSlider.value = String(sunVal); syncRange(sunSlider);
    weatherSlider.value = String(breezeVal); syncRange(weatherSlider);
    setAccent(dwellAct);
    audio.playTouchNote(dwellAct, dwellAct / 4);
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

  function fit() {
    if (!renderer) return;
    if (state === 'saving') { renderer.resize(1920, 1080, 1); return; }
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / Math.max(1, w * h))) * quality;
    renderer.resize(w, h, dpr);
  }

  /* ---------------- 1080p Export ---------------- */
  function startExport() {
    if (!window.MediaRecorder || !glCanvas.captureStream) {
      toast(words.exportUnsupported, 4.5);
      return;
    }
    const kinds = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mime = kinds.find((k) => MediaRecorder.isTypeSupported(k));
    if (!mime) { toast(words.exportUnsupported, 4.5); return; }

    audio.wake();
    audio.stop();
    audio.render().then(() => {
      exportCanvas = document.createElement('canvas');
      exportCanvas.width = 1920; exportCanvas.height = 1080;
      exportCtx = exportCanvas.getContext('2d');
      setState('saving');
      fit();

      const stream = exportCanvas.captureStream(60);
      exportTap = audio.ctx.createMediaStreamDestination();
      audio.out.connect(exportTap);
      exportTap.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));

      const chunks = [];
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 14e6, audioBitsPerSecond: 192e3 });
      recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(chunks, { type: mime }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `the-passing-light-${lang}.${mime.includes('mp4') ? 'mp4' : 'webm'}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        try { audio.out.disconnect(exportTap); } catch (_) { /* ignore */ }
        stream.getTracks().forEach((tr) => tr.stop());
        recorder = null; exportCanvas = null; exportCtx = null;
        fit();
        toast(words.savedNote, 4.0);
      };
      recorder.start(1000);
      play(0);
      toast(words.savingNote, 6.0);
    }).catch(() => toast(words.exportUnsupported, 4.0));
  }

  function stopExport() {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    audio.stop();
    setState(time >= LENGTH - 0.1 ? 'ended' : 'paused');
  }

  /* ---------------- Main Loop ---------------- */
  let lastActShown = -1;
  function frame(nowMs) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (nowMs - (lastMs || nowMs)) / 1000);
    lastMs = nowMs;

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
      animTime += dt * (isCalm ? 0.25 : 0.9);
    }

    if (document.hidden || !renderer) return;

    const actIdx = state === 'dwell' ? dwellAct : getActIndex(time);
    if (actIdx !== lastActShown) {
      lastActShown = actIdx;
      setAccent(actIdx);
    }

    const fade = state === 'cover' ? 0.92
      : (state === 'playing' || state === 'saving')
        ? Math.min(1, time / 1.8) * Math.min(1, (LENGTH - time) / 2.2)
        : 1.0;

    renderer.render({
      dt,
      time: state === 'cover' ? 116.0 : time,
      animTime,
      calm: isCalm,
      dwellMode: state === 'dwell',
      dwellAct,
      sunOverride: state === 'dwell' ? sunVal : null,
      breeze: state === 'dwell' ? breezeVal : ACTS[actIdx].defaultWeather,
      pointerX,
      pointerY,
      fade
    });

    const cap = (showCaptions && (state === 'playing' || state === 'paused' || state === 'saving')) ? getActiveCaption(time) : null;
    const capEl = $('caption-text');
    if (cap) {
      const txt = words[cap.key] || '';
      if (capEl.textContent !== txt) capEl.textContent = txt;
      capEl.style.opacity = cap.opacity.toFixed(3);
    } else {
      capEl.style.opacity = '0';
    }

    if (state === 'saving' && exportCtx) {
      exportCtx.drawImage(glCanvas, 0, 0, 1920, 1080);
      if (scopeOn) {
        exportCtx.fillStyle = '#040406';
        exportCtx.fillRect(0, 0, 1920, 138);
        exportCtx.fillRect(0, 942, 1920, 138);
      }
      if (cap && cap.opacity > 0.01) {
        exportCtx.save();
        exportCtx.globalAlpha = cap.opacity;
        const isCJK = lang === 'zh' || lang === 'ja';
        exportCtx.font = `400 ${isCJK ? 40 : 42}px ${isCJK ? '"Songti SC", "Hiragino Mincho ProN", serif' : '"Iowan Old Style", Georgia, serif'}`;
        exportCtx.textAlign = 'center';
        exportCtx.textBaseline = 'bottom';
        exportCtx.shadowColor = 'rgba(0,0,0,0.9)';
        exportCtx.shadowBlur = 22;
        exportCtx.fillStyle = '#f8f3ea';
        exportCtx.fillText(words[cap.key], 960, scopeOn ? 912 : 996, 1520);
        exportCtx.restore();
      }
    }

    if (!seeking) {
      seek.value = time.toFixed(2);
      syncRange(seek);
    }
    const ts = formatTime(time);
    seek.setAttribute('aria-valuetext', `${ts} — ${ACTS[actIdx].roman} · ${words.actNames[actIdx]}`);
    $('clock').innerHTML = `${ts}<span class="dur-total"> / 3:00</span>`;

    if (state === 'playing' && dt > 0 && dt < 0.085) {
      smoothDt = smoothDt * 0.95 + dt * 0.05;
      if (smoothDt > 0.030 && quality > 0.55 && nowMs - lastQualityMs > 2000) {
        quality = Math.max(0.55, quality * 0.85); smoothDt = 0.016; lastQualityMs = nowMs; fit();
      } else if (smoothDt < 0.020 && quality < 1.0 && nowMs - lastQualityMs > 4500) {
        quality = Math.min(1.0, quality / 0.85); lastQualityMs = nowMs; fit();
      }
    }
  }

  /* ---------------- Pointer, Keyboard ---------------- */
  glCanvas.addEventListener('pointerdown', (e) => {
    stir();
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    if (state === 'dwell' && renderer) {
      renderer.world.spawnInteraction(nx, ny, true, dwellAct, animTime);
      audio.playTouchNote(dwellAct, (nx + 1) * 0.5);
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
    const now = performance.now();
    if (state === 'dwell' && renderer && now - lastRippleMs > 160) {
      lastRippleMs = now;
      renderer.world.spawnInteraction(pointerX, pointerY, false, dwellAct, animTime);
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'SELECT') return;
    const isBtn = e.target.tagName === 'BUTTON' || e.target.tagName === 'A';
    if (e.key === ' ' || e.key === 'k') {
      if (isBtn && e.key === ' ') return;
      e.preventDefault(); togglePlay();
    } else if (e.key === 'ArrowRight' && e.target.type !== 'range') { to(time + 5); }
    else if (e.key === 'ArrowLeft' && e.target.type !== 'range') { to(time - 5); }
    else if (e.key === 'm') { audio.mute(!audio.muted); updateLabels(); }
    else if (e.key === 's') { scopeOn = !scopeOn; updateLabels(); }
    else if (e.key === 'c') { showCaptions = !showCaptions; updateLabels(); }
    else if (e.key === 'd') { if (state === 'dwell') exitDwell(false); else enterDwell(); }
    else if (e.key === 'f') toggleFS();
    else if (e.key === 'Escape' && state === 'dwell') exitDwell(false);
  });

  function toggleFS() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  $('btn-enter').addEventListener('click', () => play(0));
  $('btn-play').addEventListener('click', togglePlay);
  $('btn-replay').addEventListener('click', () => play(0));
  $('btn-end-dwell').addEventListener('click', () => enterDwell(3));
  $('btn-captions').addEventListener('click', () => { showCaptions = !showCaptions; updateLabels(); });
  $('btn-scope').addEventListener('click', () => { scopeOn = !scopeOn; updateLabels(); });
  $('btn-dwell').addEventListener('click', () => (state === 'dwell' ? exitDwell(false) : enterDwell()));
  $('btn-mute').addEventListener('click', () => { audio.mute(!audio.muted); updateLabels(); });
  $('btn-full').addEventListener('click', toggleFS);
  $('btn-save').addEventListener('click', () => (state === 'saving' ? stopExport() : startExport()));
  $('lang').addEventListener('change', (e) => {
    applyLang(e.target.value);
    buildButtons();
    setAccent(state === 'dwell' ? dwellAct : getActIndex(time));
    try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* ignore */ }
  });
  seek.addEventListener('input', () => { seeking = true; syncRange(seek); to(Number(seek.value)); });
  seek.addEventListener('change', () => { seeking = false; });
  sunSlider.addEventListener('input', () => {
    sunVal = Number(sunSlider.value);
    syncRange(sunSlider);
    const now = performance.now();
    if (now - lastChimeMs > 380) { lastChimeMs = now; audio.playTouchNote(dwellAct, (sunVal + 0.28) / 0.8); }
  });
  weatherSlider.addEventListener('input', () => { breezeVal = Number(weatherSlider.value); syncRange(weatherSlider); });

  /* ---------------- Init ---------------- */
  audio = new PL.Audio();
  applyLang(lang);
  buildButtons();
  syncRange(seek);
  syncRange(sunSlider);
  syncRange(weatherSlider);
  if (!window.MediaRecorder || !glCanvas.captureStream) $('btn-save').hidden = true;
  if (!document.documentElement.requestFullscreen) $('btn-full').hidden = true;

  try {
    renderer = new PL.Renderer(glCanvas);
  } catch (err) {
    console.warn('WebGL2 init failed:', err);
    stage.classList.add('no-gl');
    toast(words.nogl, 0);
    return;
  }

  fit();
  window.addEventListener('resize', fit);
  glCanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); toast(words.nogl, 0); });
  setTimeout(() => { audio.render().catch(() => {}); }, 250);
  requestAnimationFrame(frame);

  PL.Player = {
    play, pause, to, enterDwell, exitDwell, setDwellAct,
    get state() { return state; },
    get time() { return time; },
    get dwellAct() { return dwellAct; },
    audio, renderer
  };
})(window);
