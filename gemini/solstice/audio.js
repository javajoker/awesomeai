(function (global) {
  'use strict';

  /**
   * Cathedral Felt-Piano & Glass-Harp Generative Score for "Solstice of Light".
   * Uses a procedurally generated stereo convolution impulse response for lush,
   * warm acoustic space, with distinct harmonic progressions across the 5 acts.
   */
  const ACT_HARMONIES = [
    // Act I: D Dorian / open fifth stillness
    { bass: 73.42, pad: [146.83, 220.0, 293.66], scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33], pace: 0.72 },
    // Act II: F Lydian luminous drift (raised 4th = weightless wonder)
    { bass: 87.31, pad: [174.61, 261.63, 329.63], scale: [349.23, 392.0, 440.0, 493.88, 523.25, 659.25], pace: 1.05 },
    // Act III: C Maj9 cathedral shimmer
    { bass: 65.41, pad: [130.81, 196.0, 246.94], scale: [261.63, 293.66, 329.63, 392.0, 493.88, 587.33], pace: 0.92 },
    // Act IV: A Minor9 -> F Maj7 bittersweet twilight sea
    { bass: 55.0, pad: [110.0, 164.81, 246.94], scale: [220.0, 246.94, 261.63, 329.63, 392.0, 493.88], pace: 0.80 },
    // Act V: D Major add9 peaceful stillness
    { bass: 73.42, pad: [146.83, 220.0, 277.18], scale: [293.66, 329.63, 369.99, 440.0, 554.37, 587.33], pace: 0.52 }
  ];

  class SolsticeAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.padGain = null;
      this.padOscs = [];
      this.streamDest = null;
      this.isPlaying = false;
      this.isMuted = false;
      this.currentAct = -1;
      this.lastStep = -1;
    }

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted ? 0 : 0.42;

      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = 'lowpass';
      this.warmFilter.frequency.value = 1950;
      this.warmFilter.Q.value = 0.5;

      // Procedural lush stereo cathedral convolution reverb (3.2s warm decay)
      this.convolver = this.ctx.createConvolver();
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * 3.2);
      const ir = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, 2.8);
          const white = Math.random() * 2 - 1;
          lp = lp * 0.78 + white * 0.22; // dark warm velvet tail
          data[i] = lp * env * 0.55;
        }
      }
      this.convolver.buffer = ir;

      const wet = this.ctx.createGain();
      wet.gain.value = 0.58;
      const dry = this.ctx.createGain();
      dry.gain.value = 0.55;

      this.streamDest = this.ctx.createMediaStreamDestination();

      this.warmFilter.connect(dry);
      this.warmFilter.connect(this.convolver);
      this.convolver.connect(wet);
      dry.connect(this.master);
      wet.connect(this.master);

      this.master.connect(this.ctx.destination);
      this.master.connect(this.streamDest);

      // Continuous deep warm felt-cello pad (4 soft oscillators)
      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.0001;
      this.padGain.connect(this.warmFilter);

      const waves = ['sine', 'triangle', 'sine', 'sine'];
      const detunes = [0, -6, 5, -3];
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = waves[i];
        osc.frequency.value = 73.42;
        osc.detune.value = detunes[i];
        g.gain.value = i === 0 ? 0.24 : 0.14;
        osc.connect(g);
        g.connect(this.padGain);
        osc.start();
        this.padOscs.push(osc);
      }
    }

    resume() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.36, now, 0.8);
    }

    pause() {
      this.isPlaying = false;
      if (!this.ctx || !this.padGain) return;
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }

    setMuted(m) {
      this.isMuted = Boolean(m);
      if (!this.ctx || !this.master) return;
      this.master.gain.setTargetAtTime(this.isMuted ? 0 : 0.42, this.ctx.currentTime, 0.08);
    }

    getStream() {
      this.init();
      return this.streamDest ? this.streamDest.stream : null;
    }

    update(time, actIndex) {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const h = ACT_HARMONIES[actIndex] || ACT_HARMONIES[0];

      if (actIndex !== this.currentAct) {
        this.currentAct = actIndex;
        const freqs = [h.bass, h.pad[0], h.pad[1], h.pad[2]];
        for (let i = 0; i < this.padOscs.length; i++) {
          this.padOscs[i].frequency.setTargetAtTime(freqs[i], now, 1.25);
        }
        // Soft cathedral swell chord on act arrival
        this._playFeltNote(h.pad[0] * 2, 0.09, 4.2);
        this._playFeltNote(h.pad[2] * 2, 0.06, 4.8);
      }

      // Gentle breathing fade-out in final 8 seconds
      if (time > 132) {
        const fade = Math.max(0.0001, (140 - time) / 8);
        this.padGain.gain.setTargetAtTime(0.36 * fade, now, 0.35);
      }

      const step = Math.floor(time * h.pace);
      if (step !== this.lastStep && time < 134) {
        this.lastStep = step;
        // Poetic non-mechanical phrase rests (breathe every 5th beat)
        if (step % 5 === 4 && actIndex !== 1) return;
        const noteIdx = (step * 2 + actIndex + Math.floor(step / 3)) % h.scale.length;
        const freq = h.scale[noteIdx];
        const oct = (step % 7 === 0) ? 2 : 1;
        this._playFeltNote(freq * oct, step % 3 === 0 ? 0.095 : 0.058, 3.1);
      }
    }

    _playFeltNote(freq, peak, dur) {
      if (!this.ctx || !this.warmFilter) return;
      const now = this.ctx.currentTime;
      // Felt piano body (sine) + gentle harmonic shimmer (2x sine)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const g2 = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.value = 0.12;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.055);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(this.warmFilter);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.06);
      osc2.stop(now + dur + 0.06);
    }
  }

  global.SolsticeAudio = SolsticeAudio;
})(window);
