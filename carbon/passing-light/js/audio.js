/*
 * audio.js — Chamber-Orchestral & Felt-Piano Score for "The Passing Light" (Carbon · Plate I).
 *
 *   Key: D♭ Major / B♭ Minor · 180.0 s (5 Acts × 36.0 s)
 *   Concert hall impulse response (3.2 s warm damped stereo tail)
 *   Voices:
 *     - Felt piano (rolled human chords, warm harmonics, subtle felt-hammer touch)
 *     - Solo cello & violin (wooden body formants + delayed progressive vibrato)
 *     - Warm chamber string ensemble (9th and 4–3 suspensions)
 *     - Harp harmonics & soft summer rain whisper (Act III)
 */
(function (root) {
  'use strict';

  const PL = (root.PassingLight = root.PassingLight || {});
  const { LENGTH } = PL.Script;

  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function createHallIR(ctx, duration, decay) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let seed = ch === 0 ? 4241 : 9187;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return ((seed - 1) / 2147483646) * 2 - 1;
      };
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.022)));
        const n = rand();
        lp = lp * (0.48 + t * 0.42) + n * (0.52 - t * 0.42);
        data[i] = lp * env;
      }
      const taps = ch === 0 ? [0.021, 0.047, 0.089, 0.131] : [0.029, 0.059, 0.097, 0.149];
      for (const tap of taps) {
        const idx = Math.floor(tap * rate);
        if (idx < len) data[idx] += 0.18 * (ch === 0 ? 1 : -1);
      }
    }
    return buf;
  }

  function makeNoiseBuffer(ctx, duration) {
    const len = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let seed = ch === 0 ? 2029 : 8831;
      for (let i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        d[i] = ((seed - 1) / 2147483646) * 2 - 1;
      }
    }
    return buf;
  }

  function makeFeltPiano(ctx, dest, noiseBuf, midi, start, dur, vel, panVal) {
    const hz = midiToHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const o3 = ctx.createOscillator();
    o1.type = 'triangle';
    o2.type = 'sine';
    o3.type = 'sine';
    o1.frequency.setValueAtTime(hz, start);
    o2.frequency.setValueAtTime(hz * 2.0012, start);
    o3.frequency.setValueAtTime(hz * 3.003, start);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.24 * vel, start);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.45, 1.3));
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.07 * vel, start);
    g3.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.25, 0.55));

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(3600, hz * (4.2 + vel * 4.5)), start);
    flt.frequency.exponentialRampToValueAtTime(Math.max(210, hz * 1.25), start + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(vel, start + 0.016);
    env.gain.exponentialRampToValueAtTime(vel * 0.42, start + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    o1.connect(flt);
    o2.connect(g2); g2.connect(flt);
    o3.connect(g3); g3.connect(flt);
    flt.connect(env);

    // Subtle 8 ms soft felt-hammer touch noise
    if (noiseBuf) {
      const hammer = ctx.createBufferSource();
      hammer.buffer = noiseBuf;
      const hFlt = ctx.createBiquadFilter();
      hFlt.type = 'bandpass';
      hFlt.frequency.value = Math.min(1800, hz * 2.2);
      hFlt.Q.value = 1.6;
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.0001, start);
      hGain.gain.linearRampToValueAtTime(vel * 0.055, start + 0.003);
      hGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.022);
      hammer.connect(hFlt); hFlt.connect(hGain); hGain.connect(env);
      hammer.start(start);
      hammer.stop(start + 0.03);
    }

    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      env.connect(pan);
      pan.connect(dest);
    } else {
      env.connect(dest);
    }

    o1.start(start); o2.start(start); o3.start(start);
    o1.stop(start + dur + 0.06);
    o2.stop(start + dur + 0.06);
    o3.stop(start + dur + 0.06);
  }

  function rollChord(ctx, dest, noiseBuf, midis, start, dur, vel, spreadSec, panBase) {
    midis.forEach((m, i) => {
      const pan = panBase + (i - (midis.length - 1) * 0.5) * 0.14;
      makeFeltPiano(ctx, dest, noiseBuf, m, start + i * spreadSec, dur, vel * (0.94 - i * 0.04), Math.max(-0.85, Math.min(0.85, pan)));
    });
  }

  function makeSoloString(ctx, dest, midi, start, dur, vel, panVal, isCello) {
    const hz = midiToHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(hz * 0.9985, start);
    o2.frequency.setValueAtTime(hz * 1.0018, start);

    // Delayed progressive vibrato (5.3 Hz entering 0.28s after onset for genuine human phrasing!)
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = isCello ? 5.1 : 5.6;
    lfoDepth.gain.setValueAtTime(0.0, start);
    lfoDepth.gain.linearRampToValueAtTime(hz * (isCello ? 0.0048 : 0.0056), start + Math.min(dur * 0.5, 0.72));
    lfo.connect(lfoDepth);
    lfoDepth.connect(o1.frequency);
    lfoDepth.connect(o2.frequency);

    // Wooden body formant shaping
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isCello ? 1150 : 2100, start);
    lp.Q.value = 1.1;

    const f1 = ctx.createBiquadFilter();
    f1.type = 'peaking';
    f1.frequency.value = isCello ? 240 : 290;
    f1.Q.value = 2.4;
    f1.gain.value = 4.2;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'peaking';
    f2.frequency.value = isCello ? 460 : 560;
    f2.Q.value = 2.2;
    f2.gain.value = 3.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(vel, start + Math.min(0.55, dur * 0.28));
    env.gain.setValueAtTime(vel * 0.88, Math.max(start + 0.3, start + dur - Math.min(0.65, dur * 0.3)));
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    o1.connect(f1); o2.connect(f1);
    f1.connect(f2); f2.connect(lp); lp.connect(env);

    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      env.connect(pan);
      pan.connect(dest);
    } else {
      env.connect(dest);
    }

    o1.start(start); o2.start(start); lfo.start(start);
    o1.stop(start + dur + 0.08);
    o2.stop(start + dur + 0.08);
    lfo.stop(start + dur + 0.08);
  }

  function makeStringPad(ctx, dest, midi, start, dur, vel, panVal) {
    const hz = midiToHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(hz * 0.997, start);
    o2.frequency.setValueAtTime(hz * 1.003, start);

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(420, start);
    flt.frequency.exponentialRampToValueAtTime(Math.min(1350, hz * 3.8), start + dur * 0.45);
    flt.frequency.exponentialRampToValueAtTime(380, start + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(vel, start + Math.min(2.6, dur * 0.32));
    env.gain.setValueAtTime(vel * 0.85, Math.max(start + 0.4, start + dur - Math.min(3.0, dur * 0.35)));
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    o1.connect(flt); o2.connect(flt); flt.connect(env);
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      env.connect(pan);
      pan.connect(dest);
    } else {
      env.connect(dest);
    }
    o1.start(start); o2.start(start);
    o1.stop(start + dur + 0.08);
    o2.stop(start + dur + 0.08);
  }

  function makeHarp(ctx, dest, midi, start, dur, vel, panVal) {
    const hz = midiToHz(midi);
    const osc = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    osc.type = 'sine';
    o2.type = 'triangle';
    osc.frequency.setValueAtTime(hz, start);
    o2.frequency.setValueAtTime(hz * 2.0, start);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28 * vel, start);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.6, dur * 0.35));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(vel, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    o2.connect(g2); g2.connect(env);
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      env.connect(pan);
      pan.connect(dest);
    } else {
      env.connect(dest);
    }
    osc.start(start); o2.start(start);
    osc.stop(start + dur + 0.06);
    o2.stop(start + dur + 0.06);
  }

  function makeRainWhisper(ctx, dest, noiseBuf, start, end) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, start);
    bp.Q.value = 0.55;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4200, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.032, start + 4.5);
    env.gain.setValueAtTime(0.032, start + 17.5);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(bp); bp.connect(lp); lp.connect(env); env.connect(dest);
    src.start(start);
    src.stop(end + 0.1);
  }

  function scheduleScore(ctx, dryBus, wetBus, noiseBuf) {
    // ------------------------------------------------------------------
    // Act I (0–36s): Dawn Mist & Fallen Blossoms — Sparse D♭maj9 Piano + Solo Cello
    // ------------------------------------------------------------------
    [37, 44, 53].forEach((m, i) => makeStringPad(ctx, wetBus, m, 0.4, 35.2, 0.022, (i - 1) * 0.25));
    rollChord(ctx, dryBus, noiseBuf, [49, 56, 60, 63, 65], 1.2, 8.2, 0.062, 0.055, -0.15);
    rollChord(ctx, dryBus, noiseBuf, [42, 49, 53, 56, 61], 9.2, 8.5, 0.058, 0.05, 0.12);
    rollChord(ctx, dryBus, noiseBuf, [46, 53, 56, 60, 63], 18.0, 8.2, 0.055, 0.055, -0.18);
    rollChord(ctx, dryBus, noiseBuf, [44, 51, 56, 60, 63], 26.8, 8.8, 0.056, 0.05, 0.15);

    // Expressive solo cello enters at 11.2s with the main lyric theme
    const celloI = [
      [11.2, 56, 3.8, 0.048], [14.8, 65, 4.4, 0.056], [19.0, 63, 3.8, 0.052],
      [22.6, 61, 4.2, 0.048], [26.6, 60, 3.6, 0.046], [30.0, 58, 3.4, 0.044], [33.2, 56, 4.2, 0.046]
    ];
    for (const [st, m, dur, v] of celloI) makeSoloString(ctx, wetBus, m, st, dur, v, -0.22, true);
    [77, 80, 75, 73].forEach((m, i) => makeHarp(ctx, wetBus, m, 4.5 + i * 7.5, 5.2, 0.026, (i % 2 ? 0.52 : -0.48)));

    // ------------------------------------------------------------------
    // Act II (36–72s): Wind Made Visible — Flowing 6/8 Arpeggios & Violin/Cello Duet
    // ------------------------------------------------------------------
    const progII = [
      [49, 56, 61, 65], // D♭maj9
      [42, 49, 54, 60], // G♭maj7
      [46, 53, 58, 61], // B♭m9
      [44, 51, 56, 63]  // A♭13
    ];
    for (let bar = 0; bar < 4; bar++) {
      const bs = 36.0 + bar * 9.0;
      const ch = progII[bar];
      ch.forEach((m, i) => makeStringPad(ctx, wetBus, m, bs, 9.4, 0.021, (i - 1.5) * 0.25));
      for (let i = 0; i < 12; i++) {
        const t = bs + i * 0.75;
        const m = ch[i % 4] + (i >= 6 ? 12 : 0);
        makeFeltPiano(ctx, dryBus, noiseBuf, m, t, 2.8, i % 3 === 0 ? 0.048 : 0.032, Math.sin(i * 0.9) * 0.48);
      }
    }
    const violinII = [
      [38.0, 68, 4.2, 0.042], [42.0, 73, 4.6, 0.048], [46.4, 72, 4.2, 0.044],
      [50.4, 70, 4.6, 0.046], [54.8, 75, 4.8, 0.050], [59.4, 73, 4.4, 0.046],
      [63.6, 68, 4.6, 0.044], [68.0, 70, 4.8, 0.040]
    ];
    for (const [st, m, dur, v] of violinII) makeSoloString(ctx, wetBus, m, st, dur, v, 0.28, false);

    // ------------------------------------------------------------------
    // Act III (72–108s): Sunshower on Jade Water → Komorebi Swell at 90.0s!
    // ------------------------------------------------------------------
    makeRainWhisper(ctx, dryBus, noiseBuf, 71.5, 105.5);
    const rainDrops = [73, 77, 80, 82, 85, 80, 75, 73, 77, 82, 84, 80];
    for (let i = 0; i < 18; i++) {
      const t = 72.6 + i * 0.95;
      makeHarp(ctx, wetBus, rainDrops[i % rainDrops.length], t, 3.8, 0.028, Math.cos(i * 1.7) * 0.65);
    }
    [46, 53, 56, 60].forEach((m, i) => makeStringPad(ctx, wetBus, m, 72.0, 18.0, 0.020, (i - 1.5) * 0.28));

    // At 90.0s: Clouds part — radiant G♭maj9 → D♭/F → A♭13 golden sunbreak swell!
    rollChord(ctx, dryBus, noiseBuf, [42, 49, 53, 56, 61, 65], 90.0, 8.8, 0.068, 0.048, 0.0);
    [42, 49, 56, 61, 65].forEach((m, i) => makeStringPad(ctx, wetBus, m, 90.0, 9.2, 0.029, (i - 2) * 0.24));
    rollChord(ctx, dryBus, noiseBuf, [41, 49, 56, 60, 63], 98.8, 9.2, 0.064, 0.05, 0.05);
    [41, 49, 56, 60, 68].forEach((m, i) => makeStringPad(ctx, wetBus, m, 98.8, 9.4, 0.026, (i - 2) * 0.24));
    makeSoloString(ctx, wetBus, 77, 90.4, 5.2, 0.050, 0.22, false);
    makeSoloString(ctx, wetBus, 75, 95.4, 4.8, 0.046, 0.22, false);
    makeSoloString(ctx, wetBus, 73, 100.0, 7.6, 0.048, 0.22, false);

    // ------------------------------------------------------------------
    // Act IV (108–144s): Lanterns at Dusk — Deeply Moving String Elegy
    // ------------------------------------------------------------------
    const elegyChords = [
      [108.0, [37, 44, 53, 60, 65]], // D♭maj7
      [117.0, [46, 53, 58, 61, 65]], // B♭m9
      [126.0, [42, 49, 54, 61, 65]], // G♭maj7#11 feel
      [135.0, [44, 51, 56, 61, 63]]  // A♭sus4 → 3
    ];
    for (const [st, ch] of elegyChords) {
      ch.forEach((m, i) => makeStringPad(ctx, wetBus, m, st, 9.4, 0.027 - i * 0.002, (i - 2) * 0.26));
      rollChord(ctx, dryBus, noiseBuf, ch.slice(1), st + 0.1, 8.2, 0.054, 0.072, -0.08);
    }
    const celloIV = [
      [109.2, 56, 4.2, 0.056], [113.2, 61, 4.4, 0.058], [117.4, 60, 4.6, 0.054],
      [121.8, 58, 4.6, 0.052], [126.2, 65, 4.8, 0.058], [130.8, 63, 4.8, 0.054],
      [135.4, 61, 4.6, 0.052], [139.8, 60, 5.2, 0.048]
    ];
    for (const [st, m, dur, v] of celloIV) makeSoloString(ctx, wetBus, m, st, dur, v, -0.18, true);

    // ------------------------------------------------------------------
    // Act V (144–180s): Snow & The Starry Mirror — Crystalline Resolution
    // ------------------------------------------------------------------
    makeStringPad(ctx, wetBus, 37, 144.0, 35.0, 0.026, 0.0); // Deep D♭1 pedal
    makeStringPad(ctx, wetBus, 44, 144.0, 35.0, 0.020, 0.2);

    const starNotes = [85, 80, 77, 84, 75, 73, 80, 77, 85, 87, 80, 73];
    for (let i = 0; i < 12; i++) {
      const t = 145.0 + i * 2.2;
      makeHarp(ctx, wetBus, starNotes[i], t, 5.5, 0.028, Math.sin(i * 1.1) * 0.62);
      if (i % 3 === 0) {
        makeFeltPiano(ctx, dryBus, noiseBuf, starNotes[i] - 12, t + 0.15, 6.0, 0.042, -Math.sin(i * 1.1) * 0.4);
      }
    }

    // Final tender open D♭maj9 chord ("Because it passes, it is precious.")
    rollChord(ctx, dryBus, noiseBuf, [49, 56, 60, 63, 65, 72], 169.5, 10.2, 0.052, 0.11, 0.0);
    [49, 56, 60, 65].forEach((m, i) => makeStringPad(ctx, wetBus, m, 169.8, 10.0, 0.020, (i - 1.5) * 0.28));
  }

  function AudioEngine() {
    this.ctx = null;
    this.out = null;
    this.buffer = null;
    this.src = null;
    this.muted = false;
    this.playing = false;
    this.startedAt = 0;
    this.offset = 0;
    this.rendering = null;
  }

  AudioEngine.prototype.wake = function () {
    if (!this.ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.94;
      this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  };

  AudioEngine.prototype.render = function () {
    if (this.buffer) return Promise.resolve(this.buffer);
    if (this.rendering) return this.rendering;
    const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('OfflineAudioContext unavailable'));

    const sr = 44100;
    const offline = new OAC(2, Math.ceil(sr * LENGTH), sr);

    const master = offline.createGain();
    master.gain.value = 0.90;
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 20;
    comp.ratio.value = 2.8;
    comp.attack.value = 0.025;
    comp.release.value = 0.28;
    master.connect(comp);
    comp.connect(offline.destination);

    const dryBus = offline.createGain();
    dryBus.gain.value = 0.72;
    dryBus.connect(master);

    const wetIn = offline.createGain();
    wetIn.gain.value = 0.80;
    const conv = offline.createConvolver();
    conv.buffer = createHallIR(offline, 3.2, 2.3);
    const wetOut = offline.createGain();
    wetOut.gain.value = 0.62;
    wetIn.connect(conv);
    conv.connect(wetOut);
    wetOut.connect(master);

    const noiseBuf = makeNoiseBuffer(offline, 12.0);
    scheduleScore(offline, dryBus, wetIn, noiseBuf);

    this.rendering = offline.startRendering().then((buf) => {
      this.buffer = buf;
      return buf;
    });
    return this.rendering;
  };

  AudioEngine.prototype.start = function (atSec) {
    this.wake();
    if (!this.ctx || !this.buffer) return false;
    this.stop();
    const s = this.ctx.createBufferSource();
    s.buffer = this.buffer;
    s.connect(this.out);
    const clamped = Math.max(0, Math.min(LENGTH - 0.05, atSec));
    s.start(0, clamped);
    this.src = s;
    this.offset = clamped;
    this.startedAt = this.ctx.currentTime;
    this.playing = true;
    return true;
  };

  AudioEngine.prototype.stop = function () {
    if (this.src) {
      try { this.src.stop(); } catch (_) { /* ignore */ }
      try { this.src.disconnect(); } catch (_) { /* ignore */ }
      this.src = null;
    }
    this.playing = false;
  };

  AudioEngine.prototype.time = function () {
    if (!this.playing || !this.ctx) return null;
    return Math.min(LENGTH, this.offset + (this.ctx.currentTime - this.startedAt));
  };

  AudioEngine.prototype.mute = function (flag) {
    this.muted = !!flag;
    if (this.out && this.ctx) {
      this.out.gain.setTargetAtTime(this.muted ? 0 : 0.94, this.ctx.currentTime, 0.03);
    }
  };

  AudioEngine.prototype.playTouchNote = function (actIdx, normX) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx || !this.out) return;
    const pent = [61, 63, 65, 68, 70, 73, 75, 77, 80]; // D♭ major pentatonic
    const idx = Math.max(0, Math.min(pent.length - 1, Math.round(normX * (pent.length - 1))));
    const midi = pent[idx] + (actIdx === 4 ? 12 : actIdx === 3 ? -12 : 0);
    makeHarp(this.ctx, this.out, midi, this.ctx.currentTime, 3.2, 0.052, (normX - 0.5) * 0.65);
  };

  PL.Audio = AudioEngine;
})(window);
