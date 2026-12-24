(function (global) {
  'use strict';

  const MathCinema = (global.MathCinema = global.MathCinema || {});

  /**
   * Procedural Web Audio Soundtrack Engine
   * Synthesizes a warm, ambient harmonic score that adapts to each mathematical movement
   * (just-intonation ratios, crystalline chimes, soft cello pads, and rhythmic pulses).
   * Exposes a MediaStreamAudioDestinationNode so MediaRecorder captures audio seamlessly.
   */
  class MathAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.padGain = null;
      this.streamDest = null;
      this.padOscs = [];
      this.isPlaying = false;
      this.isMuted = false;
      this.volume = 0.65;
      this.lastBeatIndex = -1;
      this.currentChapterIndex = -1;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume * 0.45;

      // Warm low-pass filter for cinematic smoothness
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 2600;
      this.filter.Q.value = 0.7;

      // Subtle stereo delay reverb effect
      this.delay = this.ctx.createDelay(1.0);
      this.delay.delayTime.value = 0.36;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.22;

      this.streamDest = this.ctx.createMediaStreamDestination();

      this.filter.connect(this.masterGain);
      this.filter.connect(this.delay);
      this.delay.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delay);
      this.delay.connect(this.delayWet);
      this.delayWet.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.streamDest);

      // Continuous harmonic pad (3 softly detuned voices)
      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.0001;
      this.padGain.connect(this.filter);

      const types = ['sine', 'triangle', 'sine'];
      const detunes = [-4, 0, 5];
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = types[i];
        osc.frequency.value = 110;
        osc.detune.value = detunes[i];
        g.gain.value = i === 1 ? 0.14 : 0.22;
        osc.connect(g);
        g.connect(this.padGain);
        osc.start();
        this.padOscs.push(osc);
      }
    }

    resume() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.isPlaying = true;
      if (this.padGain) {
        const now = this.ctx.currentTime;
        this.padGain.gain.cancelScheduledValues(now);
        this.padGain.gain.setTargetAtTime(0.32, now, 0.35);
      }
    }

    pause() {
      this.isPlaying = false;
      if (!this.ctx || !this.padGain) return;
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.15);
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      this._applyGain();
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      this._applyGain();
    }

    _applyGain() {
      if (!this.ctx || !this.masterGain) return;
      const target = this.isMuted ? 0 : this.volume * 0.45;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }

    getAudioStream() {
      this.init();
      return this.streamDest ? this.streamDest.stream : null;
    }

    /**
     * Called each animation frame with timeline state.
     * Smoothly glides pad harmony on movement transitions and triggers mathematical arpeggios.
     */
    update(time, chapterIndex, chapter, playbackRate) {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;
      const music = chapter.music;

      // Glide pad frequencies when entering a new movement
      if (chapterIndex !== this.currentChapterIndex) {
        this.currentChapterIndex = chapterIndex;
        const base = music.root * 0.5;
        const freqs = [base, base * music.ratios[2], base * music.ratios[3]];
        for (let i = 0; i < this.padOscs.length; i++) {
          this.padOscs[i].frequency.setTargetAtTime(freqs[i], now, 0.55);
        }
        // Gentle chapter transition bell chord
        this._triggerChime(music.root, 0.13, 1.8, 'sine');
        this._triggerChime(music.root * music.ratios[3], 0.08, 2.2, 'triangle');
      }

      // Quantize procedural mathematical pulse to timeline time (deterministic per chapter)
      const beatRate = music.mood === 'kinetic' ? 3.2 : music.mood === 'stochastic' ? 2.8 : music.mood === 'finale' ? 2.0 : 2.2;
      const beatIndex = Math.floor(time * beatRate);
      if (beatIndex !== this.lastBeatIndex) {
        this.lastBeatIndex = beatIndex;
        const ratios = music.ratios;
        // Mathematical sequence indexing (Fibonacci-like / prime-stepped melody)
        const patternIdx = (beatIndex * (chapterIndex + 3) + Math.floor(beatIndex / 4)) % ratios.length;
        const octave = (beatIndex % 7 === 0) ? 2 : 1;
        const freq = music.root * ratios[patternIdx] * octave;
        const dur = Math.max(0.28, 0.95 / Math.max(0.5, playbackRate));
        const wave = (music.mood === 'crystalline' || music.mood === 'stochastic') ? 'sine' : 'triangle';
        const amp = (beatIndex % 4 === 0) ? 0.11 : 0.065;
        this._triggerChime(freq, amp, dur, wave);
      }
    }

    _triggerChime(freq, peakGain, duration, type) {
      if (!this.ctx || !this.filter) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(env);
      env.connect(this.filter);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    }
  }

  MathCinema.AudioEngine = MathAudioEngine;
})(window);
