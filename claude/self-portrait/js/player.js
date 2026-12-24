/*
 * player.js: the hands on the projector. Start, stop, seek, language, sound,
 * saving a copy, and wandering around in the picture afterwards.
 */
(function () {
  'use strict';

  const { LENGTH, PHRASE, WORDS, PLACES } = window.Script;
  const { clamp } = window.Alive;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), canvas = $('film'), seek = $('seek'), strip = $('strip');
  const LANG_KEY = 'cinema-anthology-lang';                     // shared with the other films on this site

  let film, score, words;
  let state = 'cover';                                          // cover | playing | paused | ended | closer | saving
  let time = 0, life = 0, since = 0, from = 0;                  // film time; and a clock for living things, which never stops
  let quality = 1, slow = .016, patience = 2500, rest = 0, last = 0, dirty = true;

  /* ---------------------------------------------------------------- language */

  function pickLanguage() {
    const asked = new URLSearchParams(location.search).get('lang');
    let kept = null; try { kept = localStorage.getItem(LANG_KEY); } catch (_) { /* private window */ }
    const own = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2)).find((l) => WORDS[l]);
    return [asked, kept, own, 'en'].find((l) => l && WORDS[l]);
  }

  function speak(lang) {
    words = WORDS[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = words.title;
    $('title').textContent = words.title; $('by').textContent = words.by; $('facts').textContent = words.facts; $('begin').textContent = words.begin;
    $('home').textContent = '← ' + words.back; $('again').textContent = words.again; $('closer').textContent = words.closer;
    $('lang').value = lang; $('lang').setAttribute('aria-label', words.language);
    seek.setAttribute('aria-label', words.timeline); $('strip').setAttribute('aria-label', words.title);
    if (film) film.lang = lang;
    labels(); dirty = true;
  }

  function labels() {
    const on = state === 'playing' || state === 'saving';
    const set = (id, text) => { $(id).setAttribute('aria-label', text); $(id).title = text; };
    set('play', on ? words.pause : words.play);
    set('mute', score && score.muted ? words.unmute : words.mute); $('mute').setAttribute('aria-pressed', String(!!(score && score.muted)));
    set('full', words.full); set('save', state === 'saving' ? words.stopSave : words.save); $('save').setAttribute('aria-pressed', String(state === 'saving'));
    $('closer').setAttribute('aria-pressed', String(state === 'closer'));
  }

  let noteTimer = 0;
  function note(text, seconds = 4.5) { const n = $('note'); clearTimeout(noteTimer); n.textContent = text; n.classList.add('on'); if (seconds) noteTimer = setTimeout(() => n.classList.remove('on'), seconds * 1000); }
  function hush() { clearTimeout(noteTimer); $('note').classList.remove('on'); }

  /* ---------------------------------------------------------------- playing */

  function become(next) { state = next; stage.dataset.state = next; labels(); dirty = true; }

  function clock(now) {
    const heard = score.time();
    return heard !== null ? heard : from + (now - since) / 1000;
  }

  function play(at = time) {
    if (!film) return;
    if (at >= LENGTH - .05) at = 0;
    film.wander = film.whisper = null;
    score.wake();
    time = from = at; since = performance.now();
    if (!score.start(at)) score.render().then(() => {            // the sound is still being made: join in when it is ready
      if (state === 'playing' || state === 'saving') { const t = clock(performance.now()); if (score.start(t)) { from = t; since = performance.now(); } }
    }).catch((e) => console.warn('The film will play without sound:', e));
    if (state !== 'saving') become('playing');
    stir();
  }
  function pause() { if (state !== 'playing') return; time = clock(performance.now()); score.stop(); become('paused'); }
  function toggle() { if (state === 'saving') return finishSaving(); if (state === 'playing') pause(); else play(state === 'ended' || state === 'closer' || state === 'cover' ? 0 : time); }
  function to(t) {
    t = clamp(t, 0, LENGTH); if (state === 'cover' || state === 'saving') return;
    if (state === 'playing') { play(Math.min(t, LENGTH - .1)); return; }
    film.wander = film.whisper = null; time = t; become(t >= LENGTH - .05 ? 'ended' : 'paused');
  }
  function end() {
    time = LENGTH; score.stop(); if (state === 'saving') finishSaving();
    become('ended'); life = Math.max(life, LENGTH);
  }

  /* ---------------------------------------------------------------- every frame */

  let said = '';
  function show(now) {
    requestAnimationFrame(show);
    if (now - last < (state === 'cover' || state === 'paused' ? 30 : 11)) return;   // steady beats fast: 60 a second, fewer when nothing much is happening
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    if (state === 'playing' || state === 'saving') { time = clock(now); if (time >= LENGTH) end(); life = Math.max(time, 0); }
    else if (!film.calm) life += dt;                             // a paused picture still breathes
    if (document.hidden) return;
    const still = film.calm && state !== 'playing' && state !== 'saving';
    if (still && !dirty) return; dirty = false;

    if (state === 'closer') { settle(dt); film.whisper = overheard(); }
    const out = state !== 'cover' && state !== 'saving' && (state === 'paused' || !stage.classList.contains('quiet'));
    film.clear += ((out ? (strip.offsetHeight + 34) * film.press.H / innerHeight : 0) - film.clear) * (film.calm ? 1 : Math.min(1, dt * 9));
    film.render(time, state === 'paused' || state === 'cover' ? time + (life - time) : life);

    // Keep it smooth: give up pixels before frames, and take them back when there is room.
    // A single long stall (a resize, another tab) says nothing about how fast this machine is.
    if (state === 'playing' && dt > 0 && dt < .09) {
      slow = slow * .96 + dt * .04;
      if (slow > .027 && quality > .5) { quality = Math.max(.5, quality * .82); slow = .016; patience *= 2; rest = now + patience; fit(); }
      else if (quality < 1 && slow < .0215 && now > rest) { quality = Math.min(1, quality / .82); rest = now + patience; fit(); }
    }

    const p = time / LENGTH * 100;
    if (!seeking) seek.value = time;
    $('line').style.setProperty('--at', p.toFixed(2) + '%');
    const c = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`; if ($('clock').textContent !== c) { $('clock').textContent = c; seek.setAttribute('aria-valuetext', c); }
    const line = film.whisper || film.say(time), text = line && state !== 'cover' ? words[line.key].replace(/\|/g, document.documentElement.lang.startsWith('zh') || document.documentElement.lang === 'ja' ? '' : ' ') : '';
    if (text !== said) { said = text; if (text) $('said').textContent = text; }
  }

  function fit() {
    if (state === 'saving') { film.size(1920, 1080, 1); dirty = true; return; }
    const w = innerWidth, h = innerHeight, budget = 8.3e6;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h))) * quality;
    film.size(w, h, dpr); dirty = true;
  }

  /* ---------------------------------------------------------------- looking closer */

  const eye = { x: 0, y: 0, zoom: 1, tx: 0, ty: 0, tz: 1 };
  const lean = window.Pencil.lean, TURN = lean(0, 0)[2];
  function lookCloser() {
    if (state === 'closer') { film.wander = film.whisper = null; hush(); become('ended'); return; }
    const c = film.camera(LENGTH); Object.assign(eye, { x: c.x, y: c.y, zoom: c.zoom, tx: c.x, ty: c.y, tz: c.zoom });
    film.wander = { x: c.x, y: c.y, zoom: c.zoom, turn: c.turn }; become('closer'); note(words.closerHint, 6);
  }
  function settle(dt) {
    const k = 1 - Math.exp(-dt * 11); eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k; eye.zoom *= (eye.tz / eye.zoom) ** k;
    film.wander = { x: eye.x, y: eye.y, zoom: eye.zoom, turn: TURN * window.Film.upright(eye.zoom) };
  }
  let near = null;
  function overheard() { // stand near a scene and its sentence comes back
    let best = null, d0 = 1e9;
    if (eye.zoom > 3.1) for (const key in PLACES) { const [x, y, z] = PLACES[key], q = lean(x, y), d = Math.hypot(eye.x - q[0], eye.y - q[1]) * eye.zoom; if (d < 430 && eye.zoom > z * .5 && d < d0) { d0 = d; best = key; } }
    if (best !== (near && near.key)) near = best ? { key: best, at: null, a: life + .15, b: 1e9 } : null;
    return near && { ...near, a: time - (life - near.a), b: 1e9 };
  }
  const unit = () => film.scale / film.press.W * innerWidth;     // css pixels per portrait unit at zoom 1
  function zoomAt(px, py, f) {
    const z = clamp(eye.tz * f, .8, 22), k = unit(), dx = (px - innerWidth / 2) / k, dy = (py - innerHeight / 2) / k;
    eye.tx += dx / eye.tz - dx / z; eye.ty += dy / eye.tz - dy / z; eye.tz = z; bound();
  }
  function bound() { eye.tx = clamp(eye.tx, -900, 1250); eye.ty = clamp(eye.ty, -460, 760); }

  const fingers = new Map(); let pinch = 0, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { stir(); fingers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; if (state === 'closer') { canvas.setPointerCapture(e.pointerId); stage.classList.add('holding'); } });
  canvas.addEventListener('pointermove', (e) => {
    // at the end, the eyes follow you
    if (film) { const w = innerWidth, h = innerHeight; film.gaze = [clamp((e.clientX / w - .42) * 2.4, -1, 1) * 9, clamp((e.clientY / h - .40) * 2.4, -1, 1) * 2.6]; }
    const p = fingers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (state !== 'closer') return;
    if (fingers.size === 1) { const k = unit() * eye.tz; eye.tx -= dx / k; eye.ty -= dy / k; bound(); }
    else if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch); pinch = d; }
  });
  const lift = (e) => { fingers.delete(e.pointerId); pinch = 0; if (!fingers.size) stage.classList.remove('holding'); };
  canvas.addEventListener('pointerup', (e) => { const tap = moved < 8 && fingers.size === 1; lift(e); if (!tap) return; if (state === 'playing') { if (e.pointerType === 'mouse' || !stage.classList.contains('was-quiet')) pause(); } else if (state === 'paused') play(); });
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => { if (state === 'ended') lookCloser(); if (state !== 'closer') return; e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY, -160, 160) * (e.ctrlKey ? .012 : .0024))); }, { passive: false });
  canvas.addEventListener('dblclick', (e) => { if (state === 'closer') zoomAt(e.clientX, e.clientY, 2.6); });

  /* ---------------------------------------------------------------- a copy to keep */

  let recorder = null, tap = null;
  function startSaving() {
    if (!canvas.captureStream || !window.MediaRecorder) return;
    const kinds = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const type = kinds.find((k) => MediaRecorder.isTypeSupported(k)); if (!type) return;
    score.wake(); if (state === 'playing') pause();
    score.render().then(() => {
      become('saving'); fit(); const stream = canvas.captureStream(60);
      tap = score.ctx.createMediaStreamDestination(); score.out.connect(tap); tap.stream.getAudioTracks().forEach((a) => stream.addTrack(a));
      const parts = []; recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192e3 });
      recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      recorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(parts, { type })), a = document.createElement('a');
        a.href = url; a.download = `self-portrait-in-one-line-${film.lang}.${type.includes('mp4') ? 'mp4' : 'webm'}`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 6e4);
        score.out.disconnect(tap); stream.getTracks().forEach((t) => t.stop()); recorder = null; hush(); fit();
      };
      recorder.start(1000); play(0); note(words.saving, 5);
    });
  }
  function finishSaving() { if (recorder && recorder.state !== 'inactive') recorder.stop(); if (time < LENGTH) { time = clock(performance.now()); score.stop(); become('paused'); } }

  /* ---------------------------------------------------------------- buttons, keys, quiet */

  let idle = 0, seeking = false;
  function stir() {
    stage.classList.toggle('was-quiet', stage.classList.contains('quiet')); stage.classList.remove('quiet'); clearTimeout(idle);
    idle = setTimeout(() => { if (!$('strip').matches(':hover') && document.activeElement !== $('lang')) stage.classList.add('quiet'); }, 2400);
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') stir(); }, { passive: true });

  $('dot').addEventListener('click', () => play(0));
  $('play').addEventListener('click', toggle);
  $('again').addEventListener('click', () => { hush(); play(0); });
  $('closer').addEventListener('click', lookCloser);
  $('save').addEventListener('click', () => (state === 'saving' ? finishSaving() : startSaving()));
  $('mute').addEventListener('click', () => { score.mute(!score.muted); labels(); });
  $('full').addEventListener('click', full);
  $('lang').addEventListener('change', (e) => { speak(e.target.value); try { localStorage.setItem(LANG_KEY, e.target.value); } catch (_) { /* fine */ } });
  seek.addEventListener('input', () => { seeking = true; to(+seek.value); });
  seek.addEventListener('change', () => { seeking = false; });
  function full() { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'SELECT') return;
    const button = e.target.tagName === 'BUTTON' || e.target.tagName === 'A';
    if (state === 'closer') {
      const step = 90 / eye.tz, move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (move) { eye.tx += move[0]; eye.ty += move[1]; bound(); e.preventDefault(); return; }
      if (e.key === '+' || e.key === '=') return zoomAt(innerWidth / 2, innerHeight / 2, 1.35);
      if (e.key === '-') return zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.35);
      if (e.key === 'Escape') return lookCloser();
    }
    if (e.key === ' ' || e.key === 'k') { if (button && e.key === ' ') return; e.preventDefault(); toggle(); stir(); }
    else if (e.key === 'ArrowRight' && e.target !== seek) { to(time + 5); stir(); }
    else if (e.key === 'ArrowLeft' && e.target !== seek) { to(time - 5); stir(); }
    else if (e.key === 'm') { score.mute(!score.muted); labels(); }
    else if (e.key === 'f') full();
  });

  /* ---------------------------------------------------------------- the timeline is one line too */

  let wide = 0;
  function thread() {
    const w = Math.max(60, $('thread').clientWidth), y = 21; if (w === wide) return; wide = w;
    let d = `M0 ${y}`; const k = Math.min(1, w / 420);
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) { // a loop for every scene, and a bigger one for the end
      const x = n * PHRASE / LENGTH * w, r = (n === 12 ? 9.5 : 6) * k, h = (n === 12 ? 19 : 12) * Math.max(.7, k);
      d += ` L${x - r * 1.6} ${y} C${x + r * 1.7} ${y} ${x + r * 1.5} ${y - h} ${x} ${y - h} S${x - r * 1.7} ${y} ${x + r * 1.6} ${y}`;
    }
    $('thread').setAttribute('viewBox', `0 0 ${w} 30`); document.querySelectorAll('#thread path').forEach((p) => p.setAttribute('d', d + ` L${w} ${y}`));
  }

  /* ---------------------------------------------------------------- begin */

  speak(pickLanguage()); seek.max = LENGTH; new ResizeObserver(thread).observe($('thread'));
  if (!canvas.captureStream || !window.MediaRecorder) $('save').hidden = true;
  if (!document.documentElement.requestFullscreen) $('full').hidden = true;
  try { film = new window.Film(canvas); }
  catch (e) { console.warn(e); stage.classList.add('no-gl'); $('note').textContent = words.nogl; return; }
  film.lang = $('lang').value;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); film.calm = calm.matches; calm.addEventListener('change', () => { film.calm = calm.matches; dirty = true; });
  score = new window.Score(film.speed); labels();
  fit(); addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { last = performance.now(); slow = .016; dirty = true; });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); });
  requestAnimationFrame((t) => { last = t; show(t); setTimeout(() => score.render().catch(() => {}), 350); });
  window.film = film; window.projector = { play, pause, to, get time() { return time; }, get state() { return state; }, score, lookCloser, eye };
})();
