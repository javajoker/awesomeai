/*
 * player.js: playback, captions, letterbox, adaptive resolution and interactive "Send one home" mode
 * for Where the Stars Go in the Morning.
 */
(function () {
  'use strict';

  const { Words, Timeline, Score, Renderer, AudioEngine } = window.Tide;
  const { LENGTH, clamp } = Timeline;
  const LANG_KEY = 'cinema-anthology-lang';

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const canvas = $('film');
  const seek = $('seek');
  const strip = $('strip');
  const captionEl = $('said');
  const capMain = $('cap-main');
  const titleCard = $('title-card');
  const hintEl = $('hint');
  const noteEl = $('note');
  const liveEl = $('live');

  let renderer = null;
  let audio = null;
  let lang = 'en';
  let words = Words.en;
  let state = 'cover'; // cover | playing | paused | ended | stay
  let filmTime = 0;
  let lifeTime = 0;
  let lastWall = 0;
  let playAnchorFilm = 0;
  let playAnchorWall = 0;
  let dirty = true;
  let lastCapKey = null;
  let lastSaidText = '';
  let hideTimer = null;
  let hintTimer = null;

  // Dynamic render scale (0.75 -> 0.6 -> 0.5)
  let scale = 0.75;
  let avgFrameMs = 16.6;
  let slowFrames = 0;

  // User stars ring buffer in stay mode
  const userStars = new Float32Array(24 * 4);
  const userRipples = new Float32Array(24 * 4);
  let userSlot = 0;
  let userCount = 0;
  const STAY_PENT = [75, 79, 82, 84, 87]; // Eb5 G5 Bb5 C6 Eb6

  const calmMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const isCalm = () => calmMQ.matches;

  function pickLanguage() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && Words[q]) return q;
    let kept = null;
    try { kept = localStorage.getItem(LANG_KEY); } catch (_) { /* ignore */ }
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
    $('stay-btn').textContent = words.stay;
    $('card-title').textContent = words.title;
    $('card-by').textContent = words.by;
    hintEl.textContent = words.stayHint;
    seek.setAttribute('aria-label', words.timeline);
    $('full').setAttribute('aria-label', words.full);
    $('full').title = words.full;
    updateControlLabels();
    lastCapKey = null;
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

  function fit() {
    if (!renderer) return;
    renderer.resize(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2));
    renderer.setScale(scale);
    updateLetterboxVar();
    dirty = true;
  }

  function updateLetterboxVar() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    let barPx = 0;
    if (aspect > 1.3 && state !== 'stay') {
      const targetH = window.innerWidth / 2.2;
      barPx = Math.max(0, (window.innerHeight - targetH) * 0.5);
    }
    stage.style.setProperty('--bar-h', barPx.toFixed(1) + 'px');
  }

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    updateControlLabels();
    updateLetterboxVar();
    if (next === 'playing') {
      scheduleHide();
    } else {
      clearTimeout(hideTimer);
      stage.classList.remove('quiet');
    }
    if (next === 'stay') {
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
    if (state === 'stay') setState('paused');
    dirty = true;
    updateUI();
  }

  function begin() {
    if (!audio) audio = new AudioEngine(Score);
    audio.resume();
    audio.chime(75);
    setTimeout(() => playFrom(0), 160);
  }

  function formatTime(s) {
    const ss = Math.max(0, Math.floor(s));
    return `${Math.floor(ss / 60)}:${String(ss % 60).padStart(2, '0')}`;
  }

  function updateCaptions(t) {
    if (state === 'cover' || state === 'stay') {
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
        const txt = `${words.title} — ${words.by}`;
        if (txt !== lastSaidText) { lastSaidText = txt; liveEl.textContent = txt; }
      }
      return;
    }
    titleCard.style.opacity = '0';
    captionEl.style.opacity = String(cap.alpha);
    if (lastCapKey !== cap.key) {
      lastCapKey = cap.key;
      const text = words[cap.key] || '';
      capMain.textContent = text;
      if (text && text !== lastSaidText) { lastSaidText = text; liveEl.textContent = text; }
    }
  }

  function updateUI() {
    seek.value = filmTime.toFixed(1);
    seek.style.setProperty('--at', ((filmTime / LENGTH) * 100).toFixed(2) + '%');
    const c = formatTime(filmTime);
    if ($('clock').textContent !== c) {
      $('clock').textContent = c;
      seek.setAttribute('aria-valuetext', c);
    }
    updateCaptions(filmTime);
  }

  /* --------------------------------------------------- interactive stay mode */

  function spawnUserStar(clientX, clientY) {
    const f = Timeline.frame(186);
    const cam = f.cam;
    const fx = cam.target[0] - cam.pos[0], fy = cam.target[1] - cam.pos[1], fz = cam.target[2] - cam.pos[2];
    const fl = Math.hypot(fx, fy, fz) || 1;
    const fwd = [fx / fl, fy / fl, fz / fl];
    // right = normalize(cross((0,1,0), fwd)) = (fwd.z, 0, -fwd.x) normalized
    const rl = Math.hypot(fwd[2], fwd[0]) || 1;
    const right = [fwd[2] / rl, 0, -fwd[0] / rl];
    const up = [
      fwd[1] * right[2] - fwd[2] * right[1],
      fwd[2] * right[0] - fwd[0] * right[2],
      fwd[0] * right[1] - fwd[1] * right[0]
    ];
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const tanH = Math.tan((cam.fov * Math.PI) / 360);
    const u = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const v = 1 - (clientY / Math.max(1, window.innerHeight)) * 2;
    let dx = fwd[0] + u * aspect * tanH * right[0] + v * tanH * up[0];
    let dy = fwd[1] + u * aspect * tanH * right[1] + v * tanH * up[1];
    let dz = fwd[2] + u * aspect * tanH * right[2] + v * tanH * up[2];
    const dl = Math.hypot(dx, dy, dz) || 1;
    dx /= dl; dy /= dl; dz /= dl;

    let hitX, hitZ;
    if (dy < -0.015) {
      const tHit = -cam.pos[1] / dy;
      const dist = Math.min(240, tHit);
      hitX = cam.pos[0] + dx * dist;
      hitZ = cam.pos[2] + dz * dist;
    } else {
      hitX = cam.pos[0] + dx * 220;
      hitZ = cam.pos[2] + dz * 220;
    }

    const s = userSlot * 4;
    userStars[s + 0] = hitX;
    userStars[s + 1] = 0.25;
    userStars[s + 2] = hitZ;
    userStars[s + 3] = lifeTime;
    userRipples[s + 0] = hitX;
    userRipples[s + 1] = hitZ;
    userRipples[s + 2] = lifeTime;
    userRipples[s + 3] = 0;
    userSlot = (userSlot + 1) % 24;
    userCount = Math.min(24, userCount + 1);

    if (!audio) audio = new AudioEngine(Score);
    const note = STAY_PENT[Math.floor(Math.random() * STAY_PENT.length)];
    audio.chime(note);
    dirty = true;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state === 'stay') spawnUserStar(e.clientX, e.clientY);
  });

  /* ------------------------------------------------------------------ events */

  $('dot').addEventListener('click', begin);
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
  $('stay-btn').addEventListener('click', () => {
    if (state === 'stay') setState('ended');
    else {
      filmTime = LENGTH;
      setState('stay');
    }
  });
  window.addEventListener('pointermove', () => { if (state === 'playing') scheduleHide(); }, { passive: true });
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
    } else if (e.key === 'Escape' && state === 'stay') {
      setState('ended');
    }
  });

  /* ------------------------------------------------------------------ render */

  function renderFrame() {
    if (!renderer) return;
    const calm = isCalm();
    const slowWave = calm ? lifeTime * 0.35 : lifeTime;

    if (state === 'cover') {
      const f = Timeline.frame(2.0);
      renderer.render(f, { waveT: slowWave, lifeT: lifeTime, filmT: 2.0, calm, letterbox: 0 });
      return;
    }

    if (state === 'stay') {
      const f = Timeline.frame(186.0);
      renderer.render(f, {
        waveT: slowWave,
        lifeT: lifeTime,
        filmT: 186.0,
        calm,
        letterbox: 0,
        users: userStars,
        userRipples: userCount > 0 ? userRipples : null
      });
      return;
    }

    const f = Timeline.frame(filmTime);
    renderer.render(f, { waveT: filmTime, lifeT: lifeTime, filmT: filmTime, calm });
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = lastWall ? Math.min(0.1, (now - lastWall) / 1000) : 0.016;
    const ms = lastWall ? now - lastWall : 16.6;
    lastWall = now;
    if (document.hidden) return;
    lifeTime += dt;

    if (state === 'cover' || state === 'stay') {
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

      if (state === 'playing' || state === 'stay') {
        avgFrameMs = avgFrameMs * 0.92 + ms * 0.08;
        if (avgFrameMs > 22 && scale > 0.5) {
          slowFrames++;
          if (slowFrames > 26) {
            scale = scale > 0.65 ? 0.6 : 0.5;
            slowFrames = 0;
            renderer.setScale(scale);
          }
        } else {
          slowFrames = Math.max(0, slowFrames - 1);
        }
      }
    }
  }

  // Expose minimal debug hooks for automated FPS/state verification
  window.__tide = {
    get state() { return state; },
    get time() { return filmTime; },
    get scale() { return scale; },
    seekTo,
    playFrom
  };

  applyLanguage(pickLanguage());
  try {
    renderer = new Renderer(canvas);
  } catch (err) {
    console.error('Tide renderer init failed:', err);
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
