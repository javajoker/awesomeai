/*
 * player.js: hands on the loom for Flowers and Leaves.
 * Cover, playback, seeking, language, sound, captions, reduced motion and interactive light mode.
 */
(function () {
  'use strict';

  const { Words, Pattern, Timeline, Score, Renderer, AudioEngine } = window.Loom;
  const { LENGTH, clamp, lerp } = Timeline;
  const LANG_KEY = 'cinema-anthology-lang';

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const canvas = $('film');
  const seek = $('seek');
  const strip = $('strip');
  const captionEl = $('said');
  const capMain = $('cap-main');
  const capSub = $('cap-sub');
  const titleCard = $('title-card');
  const hintEl = $('hint');
  const noteEl = $('note');
  const liveEl = $('live');

  let renderer = null;
  let audio = null;
  let lang = 'en';
  let words = Words.en;
  let state = 'cover'; // cover | playing | paused | ended | light
  let filmTime = 0;
  let lifeTime = 0;
  let lastWall = 0;
  let playAnchorWall = 0;
  let playAnchorFilm = 0;
  let dirty = true;
  let lastCapKey = null;
  let lastSaidText = '';
  let hideTimer = null;
  let hintTimer = null;

  // Dynamic render scale
  let quality = 1.0;
  let avgFrameMs = 16.6;
  let slowFrames = 0;

  // Cover solo thread energy
  let soloEnergy = 0.08;

  // Preallocated per-course energy buffer
  const energyBuf = new Float32Array(24);

  const calmMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const isCalm = () => calmMQ.matches;

  // Light mode camera & lighting state
  const lightState = {
    rect: [-20, 164, -8, 292],
    phi: 18,
    el: 22,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartRect: null,
    pinchDist: 0,
    pinchCenter: null,
    pinchRect: null
  };

  /* -------------------------------------------------------------- language */

  function pickLanguage() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && Words[q]) return q;
    let kept = null;
    try { kept = localStorage.getItem(LANG_KEY); } catch (_) { /* private mode */ }
    if (kept && Words[kept]) return kept;
    const nav = (navigator.languages || [navigator.language || 'en'])
      .map((l) => l.slice(0, 2))
      .find((l) => Words[l]);
    return nav || 'en';
  }

  function applyLanguage(code) {
    lang = Words[code] ? code : 'en';
    words = Words[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = words.title;
    $('lang').value = lang;
    $('lang').setAttribute('aria-label', words.language);
    $('title').textContent = words.title;
    $('begin-label').textContent = words.begin;
    $('by').textContent = words.by;
    $('facts').textContent = words.facts;
    $('home').textContent = '← ' + words.back;
    $('again').textContent = words.again;
    $('light-btn').textContent = words.light;
    $('card-title').textContent = words.title;
    $('card-by').textContent = words.by;
    hintEl.textContent = words.lightHint;
    seek.setAttribute('aria-label', words.timeline);
    $('full').setAttribute('aria-label', words.full);
    $('full').title = words.full;
    updateControlLabels();
    lastCapKey = null; // refresh caption text immediately
    dirty = true;
  }

  function updateControlLabels() {
    const playing = state === 'playing';
    $('play').setAttribute('aria-label', playing ? words.pause : words.play);
    $('play').title = playing ? words.pause : words.play;
    const muted = audio ? audio.muted : false;
    $('mute').setAttribute('aria-pressed', muted ? 'true' : 'false');
    $('mute').setAttribute('aria-label', muted ? words.unmute : words.mute);
    $('mute').title = muted ? words.unmute : words.mute;
  }

  /* ---------------------------------------------------------------- sizing */

  function fit() {
    if (!renderer) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.resize(w, h, dpr);
    dirty = true;
  }

  /* -------------------------------------------------------- state & timing */

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    updateControlLabels();
    if (next === 'playing') {
      scheduleHide();
    } else {
      clearTimeout(hideTimer);
      stage.classList.remove('quiet');
    }
    if (next === 'light') {
      lightState.rect = [-20, 164, -8, 292];
      lightState.phi = 18;
      lightState.el = 22;
      showHint();
    } else {
      hintEl.classList.remove('on');
    }
    dirty = true;
  }

  function showHint() {
    clearTimeout(hintTimer);
    hintEl.classList.add('on');
    hintTimer = setTimeout(() => hintEl.classList.remove('on'), 4200);
  }

  function scheduleHide() {
    stage.classList.remove('quiet');
    clearTimeout(hideTimer);
    if (state !== 'playing') return;
    hideTimer = setTimeout(() => {
      if (state === 'playing' && !strip.contains(document.activeElement)) {
        stage.classList.add('quiet');
      }
    }, 2600);
  }

  function currentFilmTime() {
    if (state !== 'playing') return filmTime;
    if (audio && audio.ctx && audio.ctx.state === 'running') {
      return clamp(audio.now(), 0, LENGTH);
    }
    return clamp(playAnchorFilm + (performance.now() - playAnchorWall) / 1000, 0, LENGTH);
  }

  function playFrom(t) {
    filmTime = clamp(t, 0, LENGTH);
    if (filmTime >= LENGTH) filmTime = 0;
    playAnchorFilm = filmTime;
    playAnchorWall = performance.now();
    if (audio) audio.start(filmTime);
    setState('playing');
  }

  function pause() {
    filmTime = currentFilmTime();
    if (audio) audio.pause();
    setState('paused');
  }

  function togglePlay() {
    if (state === 'playing') pause();
    else if (state === 'cover') begin();
    else playFrom(filmTime >= LENGTH ? 0 : filmTime);
  }

  function seekTo(t) {
    filmTime = clamp(t, 0, LENGTH);
    playAnchorFilm = filmTime;
    playAnchorWall = performance.now();
    if (audio) audio.seek(filmTime);
    if (state === 'ended' && filmTime < LENGTH) setState('paused');
    if (state === 'light') setState('paused');
    dirty = true;
    updateUI();
  }

  function begin() {
    if (!audio) audio = new AudioEngine(Score);
    audio.resume();
    audio.pluckSolo(60); // resonant C4 harp pluck
    soloEnergy = 1.1;
    setTimeout(() => {
      playFrom(0);
    }, 180);
  }

  function formatTime(s) {
    const ss = Math.max(0, Math.floor(s));
    return `${Math.floor(ss / 60)}:${String(ss % 60).padStart(2, '0')}`;
  }

  /* --------------------------------------------------------------- captions */

  function updateCaptions(t) {
    if (state === 'cover' || state === 'light') {
      captionEl.style.opacity = '0';
      titleCard.style.opacity = '0';
      lastCapKey = null;
      return;
    }

    const cap = Timeline.captionAt(t);
    if (!cap) {
      captionEl.style.opacity = '0';
      titleCard.style.opacity = '0';
      lastCapKey = null;
      return;
    }

    if (cap.key === 'title-card') {
      captionEl.style.opacity = '0';
      titleCard.style.opacity = String(cap.alpha);
      if (lastCapKey !== 'title-card') {
        lastCapKey = 'title-card';
        const announcement = `${words.title} — ${words.by}`;
        if (announcement !== lastSaidText) {
          lastSaidText = announcement;
          liveEl.textContent = announcement;
        }
      }
      return;
    }

    titleCard.style.opacity = '0';
    captionEl.style.opacity = String(cap.alpha);
    if (lastCapKey !== cap.key) {
      lastCapKey = cap.key;
      const text = words[cap.key] || '';
      capMain.textContent = text;
      if (cap.key === 'l8') {
        capSub.textContent = words.l8by || '';
        capSub.style.display = 'block';
        captionEl.classList.add('quote');
      } else {
        capSub.textContent = '';
        capSub.style.display = 'none';
        captionEl.classList.remove('quote');
      }
      if (text && text !== lastSaidText) {
        lastSaidText = text;
        liveEl.textContent = text;
      }
    }
  }

  function updateUI() {
    seek.value = filmTime.toFixed(1);
    const pct = (filmTime / LENGTH) * 100;
    seek.style.setProperty('--at', pct.toFixed(2) + '%');
    const c = formatTime(filmTime);
    if ($('clock').textContent !== c) {
      $('clock').textContent = c;
      seek.setAttribute('aria-valuetext', c);
    }
    updateCaptions(filmTime);
  }

  /* --------------------------------------------------------- light controls */

  function screenToCloth(clientX, clientY, rect) {
    const bw = renderer.bw;
    const bh = renderer.bh;
    const rw = rect[1] - rect[0];
    const rh = rect[3] - rect[2];
    const s = Math.min(bw / rw, bh / rh);
    const cx = 0.5 * (rect[0] + rect[1]);
    const cy = 0.5 * (rect[2] + rect[3]);
    const px = clientX * (bw / Math.max(1, window.innerWidth));
    const py = (window.innerHeight - clientY) * (bh / Math.max(1, window.innerHeight));
    return [(px - 0.5 * bw) / s + cx, (py - 0.5 * bh) / s + cy];
  }

  function updateLightFromPointer(clientX, clientY) {
    const dx = clientX - window.innerWidth * 0.5;
    const dy = window.innerHeight * 0.5 - clientY; // y up
    const dist = Math.hypot(dx, dy);
    const halfMin = Math.max(1, 0.5 * Math.min(window.innerWidth, window.innerHeight));
    lightState.phi = (Math.atan2(dy, dx) * 180) / Math.PI;
    lightState.el = lerp(60, 10, clamp(dist / halfMin, 0, 1));
    dirty = true;
  }

  function clampLightRect(rect) {
    const bw = renderer.bw;
    const bh = renderer.bh;
    const minW = bw / 60; // max 60 px/thread
    const maxW = bw / 2;  // min 2 px/thread
    let w = clamp(rect[1] - rect[0], minW, maxW);
    let h = clamp(rect[3] - rect[2], bh / 60, bh / 2);
    // Keep center roughly over the cloth neighborhood
    let cx = clamp(0.5 * (rect[0] + rect[1]), -20, Pattern.W + 20);
    let cy = clamp(0.5 * (rect[2] + rect[3]), -20, Pattern.H + 20);
    return [cx - w * 0.5, cx + w * 0.5, cy - h * 0.5, cy + h * 0.5];
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'light') return;
    if (e.pointerType === 'touch') return;
    lightState.dragging = true;
    lightState.dragStartX = e.clientX;
    lightState.dragStartY = e.clientY;
    lightState.dragStartRect = lightState.rect.slice();
    stage.classList.add('holding');
    canvas.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    if (state === 'playing') scheduleHide();
    if (state !== 'light') return;
    if (lightState.dragging && lightState.dragStartRect) {
      const bw = renderer.bw;
      const bh = renderer.bh;
      const r0 = lightState.dragStartRect;
      const s = Math.min(bw / (r0[1] - r0[0]), bh / (r0[3] - r0[2]));
      const dxCloth = -((e.clientX - lightState.dragStartX) * (bw / Math.max(1, window.innerWidth))) / s;
      const dyCloth = ((e.clientY - lightState.dragStartY) * (bh / Math.max(1, window.innerHeight))) / s;
      lightState.rect = clampLightRect([r0[0] + dxCloth, r0[1] + dxCloth, r0[2] + dyCloth, r0[3] + dyCloth]);
      dirty = true;
    } else if (e.pointerType !== 'touch') {
      updateLightFromPointer(e.clientX, e.clientY);
    }
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    if (lightState.dragging) {
      lightState.dragging = false;
      stage.classList.remove('holding');
    }
  });

  canvas.addEventListener('wheel', (e) => {
    if (state !== 'light' || !renderer) return;
    e.preventDefault();
    const factor = Math.exp(e.deltaY * 0.0014);
    const r = lightState.rect;
    const before = screenToCloth(e.clientX, e.clientY, r);
    const nextW = (r[1] - r[0]) * factor;
    const nextH = (r[3] - r[2]) * factor;
    const bx = (before[0] - r[0]) / (r[1] - r[0]);
    const by = (before[1] - r[2]) / (r[3] - r[2]);
    lightState.rect = clampLightRect([
      before[0] - bx * nextW,
      before[0] + (1 - bx) * nextW,
      before[1] - by * nextH,
      before[1] + (1 - by) * nextH
    ]);
    dirty = true;
  }, { passive: false });

  // Touch support in light mode: 1 finger = light, 2 fingers = pan/pinch
  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'light') return;
    if (e.touches.length === 1) {
      updateLightFromPointer(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2) {
      const a = e.touches[0], b = e.touches[1];
      lightState.pinchDist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      lightState.pinchCenter = [0.5 * (a.clientX + b.clientX), 0.5 * (a.clientY + b.clientY)];
      lightState.pinchRect = lightState.rect.slice();
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (state !== 'light') return;
    if (e.touches.length === 1) {
      e.preventDefault();
      updateLightFromPointer(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2 && lightState.pinchRect) {
      e.preventDefault();
      const a = e.touches[0], b = e.touches[1];
      const dist = Math.max(10, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY));
      const cx = 0.5 * (a.clientX + b.clientX);
      const cy = 0.5 * (a.clientY + b.clientY);
      const scaleFactor = lightState.pinchDist / dist;
      const r0 = lightState.pinchRect;
      const w0 = r0[1] - r0[0];
      const h0 = r0[3] - r0[2];
      const s0 = Math.min(renderer.bw / w0, renderer.bh / h0);
      const dxCloth = -((cx - lightState.pinchCenter[0]) * (renderer.bw / Math.max(1, window.innerWidth))) / s0;
      const dyCloth = ((cy - lightState.pinchCenter[1]) * (renderer.bh / Math.max(1, window.innerHeight))) / s0;
      const midX = 0.5 * (r0[0] + r0[1]) + dxCloth;
      const midY = 0.5 * (r0[2] + r0[3]) + dyCloth;
      lightState.rect = clampLightRect([
        midX - 0.5 * w0 * scaleFactor,
        midX + 0.5 * w0 * scaleFactor,
        midY - 0.5 * h0 * scaleFactor,
        midY + 0.5 * h0 * scaleFactor
      ]);
      dirty = true;
    }
  }, { passive: false });

  /* ---------------------------------------------------------------- events */

  $('dot').addEventListener('click', begin);
  $('dot').addEventListener('pointerenter', () => { soloEnergy = Math.max(soloEnergy, 0.42); });
  $('play').addEventListener('click', togglePlay);
  seek.addEventListener('input', (e) => seekTo(parseFloat(e.target.value)));
  $('lang').addEventListener('change', (e) => {
    applyLanguage(e.target.value);
    try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* ignore */ }
  });
  $('mute').addEventListener('click', () => {
    if (!audio) audio = new AudioEngine(Score);
    audio.setMuted(!audio.muted);
    updateControlLabels();
  });
  $('full').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen?.().catch(() => {});
  });
  $('again').addEventListener('click', () => playFrom(0));
  $('light-btn').addEventListener('click', () => {
    if (state === 'light') {
      setState('ended');
    } else {
      filmTime = LENGTH;
      setState('light');
    }
  });
  strip.addEventListener('focusin', () => stage.classList.remove('quiet'));
  window.addEventListener('resize', fit);

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT') return;
    if (e.code === 'Space' || e.key === 'k' || e.key === 'K') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seekTo(currentFilmTime() - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      seekTo(currentFilmTime() + 5);
    } else if (e.key === 'm' || e.key === 'M') {
      if (!audio) audio = new AudioEngine(Score);
      audio.setMuted(!audio.muted);
      updateControlLabels();
    } else if (e.key === 'f' || e.key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else stage.requestFullscreen?.().catch(() => {});
    } else if (e.key === 'Escape' && state === 'light') {
      setState('ended');
    }
  });

  /* --------------------------------------------------------------- render */

  function renderFrame() {
    if (!renderer) return;
    const calm = isCalm();

    if (state === 'cover') {
      renderer.render({
        rect: [0, Pattern.W, 0, Pattern.H],
        rows: 0,
        fell: 0,
        shuttle: { x: -8, dir: 1, vis: 0, active: false },
        strung: 0,
        energy: energyBuf,
        light: [0.6, 0.2, 0.77],
        card: 0,
        hum: 0,
        fade: 1,
        beam: 0,
        time: lifeTime,
        calm,
        solo: soloEnergy
      });
      return;
    }

    if (state === 'light') {
      energyBuf.fill(0);
      renderer.render({
        rect: lightState.rect,
        rows: Pattern.H,
        fell: Pattern.H,
        shuttle: { x: -8, dir: -1, vis: 0, active: false },
        strung: 24,
        energy: energyBuf,
        light: Timeline.lightVec(lightState.phi, lightState.el),
        card: 0,
        hum: 0,
        fade: 1,
        beam: 1,
        time: lifeTime,
        calm,
        solo: -1
      });
      return;
    }

    const f = Timeline.frame(filmTime);
    Score.energyAt(filmTime, energyBuf);
    renderer.render({
      rect: f.rect,
      rows: f.rows,
      fell: Timeline.fellSmooth(filmTime),
      shuttle: f.shuttle,
      strung: f.strung,
      energy: energyBuf,
      light: f.light,
      card: f.card,
      hum: f.hum,
      fade: f.fade,
      beam: f.beam,
      time: lifeTime,
      calm,
      solo: -1
    });
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = lastWall ? Math.min(0.1, (now - lastWall) / 1000) : 0.016;
    const ms = lastWall ? now - lastWall : 16.6;
    lastWall = now;

    if (document.hidden) return;
    lifeTime += dt;

    if (state === 'cover') {
      soloEnergy = lerp(soloEnergy, 0.06, Math.min(1, dt * 2.5));
      dirty = true;
    } else if (state === 'playing') {
      filmTime = currentFilmTime();
      if (filmTime >= LENGTH) {
        filmTime = LENGTH;
        if (audio) audio.pause();
        setState('ended');
      }
      updateUI();
      dirty = true;
    }

    if (dirty) {
      renderFrame();
      dirty = false;

      // Adaptive resolution scaling if rendering struggles
      if (state === 'playing' || state === 'light') {
        avgFrameMs = avgFrameMs * 0.92 + ms * 0.08;
        if (avgFrameMs > 22 && quality > 0.6) {
          slowFrames++;
          if (slowFrames > 28) {
            quality = quality > 0.8 ? 0.75 : 0.6;
            slowFrames = 0;
            fit();
          }
        } else {
          slowFrames = Math.max(0, slowFrames - 1);
        }
      }
    }
  }

  /* ------------------------------------------------------------------ init */

  applyLanguage(pickLanguage());
  try {
    renderer = new Renderer(canvas);
  } catch (err) {
    noteEl.textContent = words.nogl;
    noteEl.classList.add('on');
    $('cover').style.display = 'none';
    return;
  }

  fit();
  const tParam = new URLSearchParams(location.search).get('t');
  if (tParam !== null && !Number.isNaN(parseFloat(tParam))) {
    filmTime = clamp(parseFloat(tParam), 0, LENGTH);
    setState('paused');
    updateUI();
    renderFrame();
    dirty = false;
  } else {
    setState('cover');
  }
  requestAnimationFrame(loop);
})();
