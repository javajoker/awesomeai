/*
 * audio.js — Procedural Stereo Web Audio Score for "Ash & Prism" (Carbon · Z = 6).
 *
 *   6 × 6 × 6 Architecture at 72 BPM (180.0 s):
 *     Mvt I   (0:00–0:30): Triple-alpha sub-drone & converging glass partials → 15.0s Hoyle bloom
 *     Mvt II  (0:30–1:00): Sparse felt piano & plucked carbon-string pizzicato (D Dorian)
 *     Mvt III (1:00–1:30): Interlocking 6-note hexagonal arpeggio ostinato (3-against-2)
 *     Mvt IV  (1:30–2:00): 5-over-6 copper-bell polymeter (12 pentagons closing the sheet)
 *     Mvt V   (2:00–2:30): Compression hush → radiant D Lydian prism chord & spectral celesta
 *     Mvt VI  (2:30–3:00): Counterpoint reunion dissolving into open D major add9 resonance
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});
  const { BEAT, BAR, LENGTH } = Carbon.Script;

  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function createImpulseResponse(ctx, duration, decay) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let seed = ch === 0 ? 1337 : 7919;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646 * 2 - 1;
      };
      // Smooth lowpass-damped tail for warm cathedral stone resonance
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.015)));
        const n = rand();
        lp = lp * (0.42 + t * 0.45) + n * (0.58 - t * 0.45);
        data[i] = lp * env;
      }
      // Subtle early reflections
      const taps = ch === 0 ? [0.019, 0.043, 0.071] : [0.023, 0.051, 0.083];
      for (const tap of taps) {
        const idx = Math.floor(tap * rate);
        if (idx < len) data[idx] += 0.22 * (ch === 0 ? 1 : -1);
      }
    }
    return buf;
  }

  function makePad(ctx, dest, freq, start, dur, peakGain, panVal, cutoffStart, cutoffEnd) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq * 0.998, start);
    osc2.frequency.setValueAtTime(freq * 1.002, start);

    flt.type = 'lowpass';
    flt.Q.value = 1.4;
    flt.frequency.setValueAtTime(cutoffStart, start);
    flt.frequency.exponentialRampToValueAtTime(Math.max(80, cutoffEnd), start + dur * 0.55);
    flt.frequency.exponentialRampToValueAtTime(Math.max(80, cutoffStart), start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(2.2, dur * 0.35));
    gain.gain.setValueAtTime(peakGain * 0.85, Math.max(start + 0.2, start + dur - Math.min(2.8, dur * 0.35)));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(flt);
    osc2.connect(flt);
    flt.connect(gain);
    if (pan) {
      pan.pan.value = panVal;
      gain.connect(pan);
      pan.connect(dest);
    } else {
      gain.connect(dest);
    }
    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  function makePiano(ctx, dest, midi, start, dur, vel, panVal) {
    const hz = midiToHz(midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(hz, start);
    osc2.frequency.setValueAtTime(hz * 2.001, start);

    // Warm felt-piano lowpass decay
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(5400, hz * 7.5), start);
    flt.frequency.exponentialRampToValueAtTime(Math.max(240, hz * 1.45), start + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.22 * vel, start);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.45, 0.9));

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vel, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(flt);
    osc2.connect(g2);
    g2.connect(flt);
    flt.connect(gain);
    if (pan) {
      pan.pan.value = panVal;
      gain.connect(pan);
      pan.connect(dest);
    } else {
      gain.connect(dest);
    }
    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  function makeGlassBell(ctx, dest, midi, start, dur, vel, panVal, bendFromHz) {
    const hz = midiToHz(midi);
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const hGain = ctx.createGain();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    osc.type = 'sine';
    harm.type = 'sine';
    if (bendFromHz) {
      osc.frequency.setValueAtTime(bendFromHz, start);
      osc.frequency.exponentialRampToValueAtTime(hz, start + Math.min(13.5, dur * 0.9));
      harm.frequency.setValueAtTime(bendFromHz * 2.756, start);
      harm.frequency.exponentialRampToValueAtTime(hz * 2.0, start + Math.min(13.5, dur * 0.9));
    } else {
      osc.frequency.setValueAtTime(hz, start);
      harm.frequency.setValueAtTime(hz * 2.756, start);
    }

    hGain.gain.setValueAtTime(0.26 * vel, start);
    hGain.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(dur * 0.55, 1.8));

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vel, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    harm.connect(hGain);
    hGain.connect(gain);
    if (pan) {
      pan.pan.value = panVal;
      gain.connect(pan);
      pan.connect(dest);
    } else {
      gain.connect(dest);
    }
    osc.start(start);
    harm.start(start);
    osc.stop(start + dur + 0.05);
    harm.stop(start + dur + 0.05);
  }

  function makePluck(ctx, dest, midi, start, vel, panVal) {
    const hz = midiToHz(midi);
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hz, start);
    flt.type = 'bandpass';
    flt.Q.value = 3.2;
    flt.frequency.setValueAtTime(hz * 3.8, start);
    flt.frequency.exponentialRampToValueAtTime(Math.max(180, hz * 1.1), start + 0.52);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vel, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);

    osc.connect(flt);
    flt.connect(gain);
    if (pan) {
      pan.pan.value = panVal;
      gain.connect(pan);
      pan.connect(dest);
    } else {
      gain.connect(dest);
    }
    osc.start(start);
    osc.stop(start + 0.65);
  }

  function scheduleScore(ctx, dryBus, wetBus) {
    // ------------------------------------------------------------------
    // Movement I (0–30s): Triple-Alpha Resonance in the Dark (D Dorian)
    // ------------------------------------------------------------------
    makePad(ctx, wetBus, midiToHz(26), 0.1, 29.8, 0.075, 0.0, 110, 320); // D1 sub drone
    makePad(ctx, dryBus, midiToHz(38), 0.2, 16.0, 0.042, -0.15, 160, 290); // D2
    makePad(ctx, wetBus, midiToHz(45), 1.5, 28.0, 0.036, 0.18, 180, 420); // A2

    // Three detuned high glass partials converging precisely onto 15.0s Hoyle resonance
    makeGlassBell(ctx, wetBus, 74, 0.4, 15.0, 0.045, -0.65, midiToHz(74) * 1.045);
    makeGlassBell(ctx, wetBus, 81, 0.9, 14.5, 0.040, 0.65, midiToHz(81) * 0.955);
    makeGlassBell(ctx, wetBus, 88, 1.8, 13.6, 0.034, 0.0, midiToHz(88) * 1.032);

    // At t = 15.0s (bar 4 beat 1): Hoyle ¹²C* resonance bloom chord!
    [50, 57, 62, 64, 69, 77].forEach((m, i) => {
      makePad(ctx, wetBus, midiToHz(m), 15.0 + i * 0.04, 14.6, 0.038 - i * 0.003, (i - 2.5) * 0.22, 260, 1350);
    });
    [74, 81, 86].forEach((m, i) => {
      makeGlassBell(ctx, wetBus, m, 15.0 + i * 0.12, 8.5, 0.052, (i - 1) * 0.45);
    });

    // ------------------------------------------------------------------
    // Movement II (30–60s): Char & Sumi — Intimate Felt Piano & Space
    // ------------------------------------------------------------------
    makePad(ctx, wetBus, midiToHz(38), 30.0, 30.0, 0.038, 0.0, 150, 280);
    const m2Notes = [
      [30.5, 50, 4.2, 0.085, -0.25], [32.5, 57, 3.8, 0.070, 0.15], [34.2, 62, 4.6, 0.078, 0.3],
      [36.7, 60, 3.5, 0.068, -0.15], [38.3, 64, 4.2, 0.074, 0.25], [40.8, 57, 4.8, 0.070, -0.3],
      [43.3, 65, 4.5, 0.080, 0.2], [45.8, 69, 5.2, 0.075, 0.4], [49.2, 67, 4.0, 0.065, -0.2],
      [51.7, 62, 4.6, 0.072, 0.1], [54.2, 64, 4.4, 0.066, -0.25], [56.7, 60, 3.8, 0.060, 0.2]
    ];
    for (const [st, midi, dur, vel, pan] of m2Notes) {
      makePiano(ctx, dryBus, midi, st, dur, vel, pan);
      makePiano(ctx, wetBus, midi, st, dur * 1.15, vel * 0.45, -pan * 0.6);
    }
    // Sparse plucked carbon-string notes
    [35.0, 40.0, 45.0, 50.0, 55.0].forEach((st, i) => {
      makePluck(ctx, wetBus, [38, 45, 41, 43, 38][i], st, 0.068, (i % 2 ? 0.3 : -0.3));
    });

    // ------------------------------------------------------------------
    // Movement III (60–90s): Graphene 120° — Hexagonal 6-Note Ostinato
    // ------------------------------------------------------------------
    makePad(ctx, wetBus, midiToHz(38), 60.0, 30.0, 0.044, -0.15, 220, 620);
    makePad(ctx, wetBus, midiToHz(45), 60.0, 30.0, 0.038, 0.15, 240, 680);
    const hexPat = [62, 69, 64, 72, 65, 69]; // 6-note D Dorian hexagonal arpeggio
    const bassRoots = [50, 48, 45, 43, 45, 50];
    for (let bar = 0; bar < 6; bar++) {
      const barStart = 60.0 + bar * BAR;
      makePiano(ctx, dryBus, bassRoots[bar], barStart, BAR * 0.9, 0.072, -0.35);
      for (let step = 0; step < 6; step++) {
        const t = barStart + step * BEAT;
        const m = hexPat[(step + bar) % 6] + (bar >= 3 && step % 3 === 0 ? 12 : 0);
        const pan = Math.sin((step / 6) * Math.PI * 2) * 0.52;
        makePiano(ctx, dryBus, m, t, BEAT * 2.1, step % 3 === 0 ? 0.062 : 0.044, pan);
        // Subtle 2-against-3 cross pulse
        if (step % 2 === 0) {
          makeGlassBell(ctx, wetBus, m + 12, t + BEAT * 0.5, 2.2, 0.024, -pan * 0.8);
        }
      }
    }

    // ------------------------------------------------------------------
    // Movement IV (90–120s): C₆₀ — 5-Over-6 Copper-Bell Polymeter
    // ------------------------------------------------------------------
    makePad(ctx, wetBus, midiToHz(38), 90.0, 28.4, 0.048, 0.0, 200, 760);
    const pentMotif = [62, 65, 69, 72, 74]; // 5-note pentagon motif!
    let pIdx = 0;
    for (let t = 90.0; t < 118.2; t += BEAT * 1.2) {
      const progress = (t - 90.0) / 28.2;
      const octaveLift = progress > 0.65 ? 12 : 0;
      const midi = pentMotif[pIdx % 5] + octaveLift;
      const pan = Math.cos(pIdx * 1.25) * 0.62;
      makeGlassBell(ctx, wetBus, midi, t, 3.4, 0.042 + 0.02 * progress, pan);
      makePluck(ctx, dryBus, midi - 12, t, 0.036, -pan * 0.5);
      pIdx++;
    }
    // 6-beat grounding pulse underneath (creating genuine 5:6 symmetry!)
    for (let bar = 0; bar < 5; bar++) {
      const bs = 90.0 + bar * BAR;
      makePiano(ctx, dryBus, [50, 53, 55, 57, 50][bar], bs, 4.4, 0.068, -0.2);
      makePiano(ctx, dryBus, [57, 60, 62, 64, 57][bar], bs + BAR * 0.5, 3.2, 0.052, 0.2);
    }

    // Dramatic hush at 118.4–120.0s before diamond compression!

    // ------------------------------------------------------------------
    // Movement V (120–150s): Diamond 109.47° — Radiant D Lydian Prism
    // ------------------------------------------------------------------
    // Bright D Lydian chord (F# + G# + C# = refractive brilliance!)
    const lydianChord = [38, 45, 52, 54, 61, 68, 74];
    lydianChord.forEach((m, i) => {
      makePad(ctx, wetBus, midiToHz(m), 120.0 + i * 0.03, 29.8, 0.036 - i * 0.002, (i - 3) * 0.24, 380, 2100);
    });
    // Cascading spectral celesta arpeggios mapped left→right like dispersed wavelengths
    const prismScale = [62, 66, 68, 69, 73, 74, 78, 80, 81, 85, 86, 90];
    for (let bar = 0; bar < 6; bar++) {
      const bs = 120.0 + bar * BAR;
      for (let i = 0; i < 8; i++) {
        const t = bs + i * (BAR / 8);
        const idx = (bar * 2 + i) % prismScale.length;
        const pan = ((idx / (prismScale.length - 1)) * 2 - 1) * 0.78;
        makeGlassBell(ctx, wetBus, prismScale[idx], t, 3.8, 0.032 + (i % 4 === 0 ? 0.012 : 0), pan);
        if (i % 4 === 0) {
          makePiano(ctx, dryBus, prismScale[idx] - 12, t, 3.5, 0.052, pan * 0.5);
        }
      }
    }

    // ------------------------------------------------------------------
    // Movement VI (150–180s): Chiral Breath & Living Chain → Warm Coda
    // ------------------------------------------------------------------
    makePad(ctx, wetBus, midiToHz(38), 150.0, 29.2, 0.044, 0.0, 220, 720);
    const m6Melody = [
      [150.5, 62, 4.5, 0.070, -0.2], [152.2, 66, 4.0, 0.065, 0.2], [153.8, 69, 4.5, 0.072, 0.35],
      [155.8, 64, 4.0, 0.064, -0.25], [157.8, 74, 5.2, 0.074, 0.15], [160.2, 71, 4.4, 0.068, -0.15],
      [162.5, 69, 4.8, 0.066, 0.25], [165.0, 66, 4.8, 0.064, -0.2], [167.6, 64, 5.5, 0.062, 0.1]
    ];
    for (const [st, midi, dur, vel, pan] of m6Melody) {
      makePiano(ctx, dryBus, midi, st, dur, vel, pan);
      makeGlassBell(ctx, wetBus, midi + 12, st + 0.06, dur * 0.9, vel * 0.34, -pan);
    }
    // Gentle heartbeat pizzicato resolving cleanly by 169s
    for (let t = 151.0; t < 168.5; t += BEAT * 2) {
      makePluck(ctx, wetBus, [50, 54, 57, 52][Math.floor(t) % 4], t, 0.046, Math.sin(t) * 0.28);
    }

    // Final open D major add9 stillness chord ("Same atom. Different angle.")
    [50, 57, 64, 66, 74].forEach((m, i) => {
      makePad(ctx, wetBus, midiToHz(m), 169.0 + i * 0.08, 10.6, 0.032, (i - 2) * 0.25, 220, 650);
      makeGlassBell(ctx, wetBus, m + 12, 169.2 + i * 0.22, 9.6, 0.032, (i - 2) * 0.35);
    });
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
      this.out.gain.value = this.muted ? 0 : 0.92;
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

    const sampleRate = 44100;
    const offline = new OAC(2, Math.ceil(sampleRate * LENGTH), sampleRate);

    const master = offline.createGain();
    master.gain.value = 0.88;
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.02;
    comp.release.value = 0.25;
    master.connect(comp);
    comp.connect(offline.destination);

    const dryBus = offline.createGain();
    dryBus.gain.value = 0.78;
    dryBus.connect(master);

    const wetIn = offline.createGain();
    wetIn.gain.value = 0.72;
    const convolver = offline.createConvolver();
    convolver.buffer = createImpulseResponse(offline, 2.6, 2.4);
    const wetOut = offline.createGain();
    wetOut.gain.value = 0.56;
    wetIn.connect(convolver);
    convolver.connect(wetOut);
    wetOut.connect(master);

    scheduleScore(offline, dryBus, wetIn);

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
      this.out.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.03);
    }
  };

  AudioEngine.prototype.playExploreChime = function (normVal) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx || !this.out) return;
    const scale = [62, 64, 66, 69, 71, 74, 78, 81];
    const idx = Math.max(0, Math.min(scale.length - 1, Math.round(normVal * (scale.length - 1))));
    const now = this.ctx.currentTime;
    makeGlassBell(this.ctx, this.out, scale[idx], now, 2.2, 0.055, (normVal - 0.5) * 0.5);
  };

  Carbon.Audio = AudioEngine;
})(window);
