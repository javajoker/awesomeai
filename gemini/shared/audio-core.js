(function (global) {
  'use strict';

  const FilmCore = (global.FilmCore = global.FilmCore || {});

  class ProceduralAudioEngine {
    constructor(soundProfile) {
      this.profile = Object.assign({
        filterFreq: 2200,
        delayTime: 0.42,
        delayFeedback: 0.32,
        padWave: 'sine',
        chimeWave: 'sine',
        beatRate: 1.8
      }, soundProfile || {});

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
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume * 0.44;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = this.profile.filterFreq;
      this.filter.Q.value = 0.65;

      this.delay = this.ctx.createDelay(1.0);
      this.delay.delayTime.value = this.profile.delayTime;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = this.profile.delayFeedback;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.25;

      this.streamDest = this.ctx.createMediaStreamDestination();

      this.filter.connect(this.masterGain);
      this.filter.connect(this.delay);
      this.delay.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delay);
      this.delay.connect(this.delayWet);
      this.delayWet.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.streamDest);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.0001;
      this.padGain.connect(this.filter);

      const types = [this.profile.padWave, 'triangle', 'sine'];
      const detunes = [-5, 0, 6];
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = types[i];
        osc.frequency.value = 110;
        osc.detune.value = detunes[i];
        g.gain.value = i === 1 ? 0.13 : 0.21;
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
      if (this.padGain) {
        const now = this.ctx.currentTime;
        this.padGain.gain.cancelScheduledValues(now);
        this.padGain.gain.setTargetAtTime(0.32, now, 0.45);
      }
    }

    pause() {
      this.isPlaying = false;
      if (!this.ctx || !this.padGain) return;
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.18);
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
      const target = this.isMuted ? 0 : this.volume * 0.44;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }

    getAudioStream() {
      this.init();
      return this.streamDest ? this.streamDest.stream : null;
    }

    update(time, chapterIndex, chapter, playbackRate) {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const music = chapter.music;

      if (chapterIndex !== this.currentChapterIndex) {
        this.currentChapterIndex = chapterIndex;
        const base = music.root * 0.5;
        const freqs = [base, base * music.ratios[2], base * music.ratios[3]];
        for (let i = 0; i < this.padOscs.length; i++) {
          this.padOscs[i].frequency.setTargetAtTime(freqs[i], now, 0.65);
        }
        this._triggerChime(music.root, 0.12, 2.2, this.profile.chimeWave);
        this._triggerChime(music.root * music.ratios[3], 0.075, 2.6, 'sine');
      }

      const beatRate = music.beatRate || this.profile.beatRate;
      const beatIndex = Math.floor(time * beatRate);
      if (beatIndex !== this.lastBeatIndex) {
        this.lastBeatIndex = beatIndex;
        const ratios = music.ratios;
        const patternIdx = (beatIndex * (chapterIndex + 2) + Math.floor(beatIndex / 3)) % ratios.length;
        const octave = (beatIndex % 8 === 0) ? 2 : 1;
        const freq = music.root * ratios[patternIdx] * octave;
        const dur = Math.max(0.45, 1.35 / Math.max(0.5, playbackRate));
        const amp = (beatIndex % 4 === 0) ? 0.105 : 0.06;
        this._triggerChime(freq, amp, dur, music.wave || this.profile.chimeWave);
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
      env.gain.linearRampToValueAtTime(peakGain, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(env);
      env.connect(this.filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }
  }

  FilmCore.ProceduralAudioEngine = ProceduralAudioEngine;
})(window);
