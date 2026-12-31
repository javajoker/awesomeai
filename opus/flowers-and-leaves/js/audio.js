/*
 * audio.js: real-time Web Audio synthesizer and lookahead scheduler for Flowers and Leaves.
 * Drives harp, celesta, chamber strings, solo string, cello, pad, and Jacquard loom beat/swish.
 */
(function (root) {
  'use strict';

  const Score = root.Loom && root.Loom.Score;

  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const GAINS = {
    harp: 0.22,
    celesta: 0.16,
    strings: 0.10,
    solo: 0.13,
    cello: 0.16,
    pad: 0.07,
    beat: 0.06,
    swish: 0.02
  };

  function makeImpulse(ctx, seconds) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.8) * Math.min(1, i / (sr * 0.015));
        const white = Math.random() * 2 - 1;
        lp += (white - lp) * 0.22; // gently low-passed hall decay
        data[i] = lp * env;
      }
    }
    return buf;
  }

  function makeNoiseBuffer(ctx, seconds) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  class AudioEngine {
    constructor(score) {
      this.score = score || Score;
      this.ctx = null;
      this.master = null;
      this.dryBus = null;
      this.wetBus = null;
      this.noiseBuf = null;
      this.live = new Set();
      this.liveGains = new Set();
      this.timer = null;
      this.playing = false;
      this.muted = false;
      this.ctxT0 = 0;
      this.filmPos = 0;
      this.evIdx = 0;
    }

    init() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      this.ctx = ctx;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.attack.value = 0.012;
      comp.release.value = 0.22;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.92;

      const dry = ctx.createGain();
      dry.gain.value = 1.0;

      const wet = ctx.createGain();
      wet.gain.value = 0.30;

      const reverb = ctx.createConvolver();
      reverb.buffer = makeImpulse(ctx, 3.2);

      dry.connect(comp);
      wet.connect(reverb);
      reverb.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      this.dryBus = dry;
      this.wetBus = wet;
      this.master = master;
      this.noiseBuf = makeNoiseBuffer(ctx, 1.5);
      return ctx;
    }

    resume() {
      const ctx = this.init();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.03);
      }
    }

    pointerFor(t) {
      const ev = this.score.events;
      let lo = 0, hi = ev.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (ev[mid].t < t) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }

    start(filmTime) {
      const ctx = this.resume();
      this.filmPos = filmTime || 0;
      this.evIdx = this.pointerFor(Math.max(0, this.filmPos - 0.05));
      if (!ctx) return;
      this.ctxT0 = ctx.currentTime - this.filmPos;
      this.playing = true;
      if (this.timer) clearInterval(this.timer);
      this.tick();
      this.timer = setInterval(() => this.tick(), 50);
    }

    pause() {
      if (this.ctx && this.playing) {
        this.filmPos = Math.max(0, this.ctx.currentTime - this.ctxT0);
      }
      this.playing = false;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.silenceAll();
    }

    seek(filmTime) {
      this.filmPos = Math.max(0, filmTime || 0);
      this.silenceAll();
      this.evIdx = this.pointerFor(Math.max(0, this.filmPos - 0.05));
      if (this.playing && this.ctx) {
        this.ctxT0 = this.ctx.currentTime - this.filmPos;
      }
    }

    now() {
      if (this.playing && this.ctx && this.ctx.state === 'running') {
        return this.ctx.currentTime - this.ctxT0;
      }
      return this.filmPos;
    }

    silenceAll() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (const g of this.liveGains) {
        try {
          g.gain.cancelScheduledValues(t);
          g.gain.setValueAtTime(g.gain.value, t);
          g.gain.linearRampToValueAtTime(0, t + 0.03);
        } catch (_) { /* ignore */ }
      }
      for (const node of this.live) {
        try {
          node.stop(t + 0.04);
        } catch (_) { /* ignore */ }
      }
      this.live.clear();
      this.liveGains.clear();
    }

    track(node, gainNode) {
      this.live.add(node);
      if (gainNode) this.liveGains.add(gainNode);
      node.addEventListener('ended', () => {
        this.live.delete(node);
        if (gainNode) this.liveGains.delete(gainNode);
      }, { once: true });
    }

    connectPanned(node, course) {
      const ctx = this.ctx;
      const panVal = (course == null) ? 0 : (course / 23) * 1.4 - 0.7;
      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = Math.max(-0.9, Math.min(0.9, panVal));
        node.connect(pan);
        pan.connect(this.dryBus);
        pan.connect(this.wetBus);
      } else {
        node.connect(this.dryBus);
        node.connect(this.wetBus);
      }
    }

    pluckSolo(midi) {
      const ctx = this.resume();
      if (!ctx) return;
      const when = ctx.currentTime + 0.01;
      this.playHarp(when, midi || 60, 0.9, 3.2, 12);
    }

    tick() {
      if (!this.playing || !this.ctx || this.ctx.state !== 'running') return;
      const filmNow = this.ctx.currentTime - this.ctxT0;
      const horizon = filmNow + 0.30;
      const ev = this.score.events;

      while (this.evIdx < ev.length && ev[this.evIdx].t <= horizon) {
        const e = ev[this.evIdx++];
        if (e.t < filmNow - 0.08) continue;
        const when = Math.max(this.ctx.currentTime + 0.005, this.ctxT0 + e.t);
        this.dispatch(when, e);
      }
    }

    dispatch(when, e) {
      switch (e.inst) {
        case 'harp': this.playHarp(when, e.midi, e.vel, e.dur, e.course); break;
        case 'celesta': this.playCelesta(when, e.midi, e.vel, e.dur, e.course); break;
        case 'strings': this.playStrings(when, e.midi, e.vel, e.dur, e.course, false, GAINS.strings); break;
        case 'solo': this.playStrings(when, e.midi, e.vel, e.dur, e.course, true, GAINS.solo); break;
        case 'cello': this.playCello(when, e.midi, e.vel, e.dur, e.course); break;
        case 'pad': this.playStrings(when, e.midi, e.vel, e.dur, e.course, false, GAINS.pad); break;
        case 'beat': this.playBeat(when, e.vel); break;
        case 'swish': this.playSwish(when, e.vel, e.dur); break;
      }
    }

    playHarp(when, midi, vel, dur, course) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const decay = Math.max(2.5, Math.min(4.0, 4.2 - ((midi - 41) / 40) * 1.6));
      const end = when + Math.max(decay, (dur || 2.5)) + 0.08;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(3500, f * 7.5), when);
      lp.frequency.exponentialRampToValueAtTime(Math.max(450, f * 1.8), when + decay * 0.8);

      const env = ctx.createGain();
      const peak = GAINS.harp * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, when + decay);

      lp.connect(env);
      this.connectPanned(env, course);

      const partials = [[1, 1.0], [2, 0.35], [3, 0.12]];
      for (const [mult, amp] of partials) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * mult, when);
        const pg = ctx.createGain();
        pg.gain.value = amp;
        osc.connect(pg);
        pg.connect(lp);
        osc.start(when);
        osc.stop(end);
        this.track(osc, env);
      }
    }

    playCelesta(when, midi, vel, dur, course) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const decay = 1.6;
      const end = when + decay + 0.1;

      const out = ctx.createGain();
      this.connectPanned(out, course);

      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(f, when);
      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, when);
      g1.gain.linearRampToValueAtTime(GAINS.celesta * vel, when + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.0001, when + decay);
      o1.connect(g1);
      g1.connect(out);
      o1.start(when);
      o1.stop(end);
      this.track(o1, g1);

      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(f * 4, when);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, when);
      g2.gain.linearRampToValueAtTime(GAINS.celesta * vel * 0.22, when + 0.003);
      g2.gain.exponentialRampToValueAtTime(0.0001, when + 0.30);
      o2.connect(g2);
      g2.connect(out);
      o2.start(when);
      o2.stop(when + 0.35);
      this.track(o2, g2);
    }

    playStrings(when, midi, vel, dur, course, isSolo, baseGain) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const d = Math.max(0.5, dur || 1.5);
      const atk = isSolo ? 0.18 : 0.40;
      const rel = 0.80;
      const end = when + d + rel;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(isSolo ? 2800 : 1800, when);
      lp.Q.value = 0.7;

      const env = ctx.createGain();
      const peak = baseGain * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + Math.min(atk, d * 0.45));
      env.gain.setValueAtTime(peak * 0.92, when + d);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      lp.connect(env);
      this.connectPanned(env, course);

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.0;
      const lfoG = ctx.createGain();
      lfoG.gain.setValueAtTime(0, when);
      lfoG.gain.linearRampToValueAtTime(isSolo ? 6 : 4, when + 0.35);
      lfo.connect(lfoG);
      lfo.start(when);
      lfo.stop(end + 0.05);
      this.track(lfo, null);

      for (const det of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, when);
        osc.detune.setValueAtTime(det, when);
        lfoG.connect(osc.detune);
        const g = ctx.createGain();
        g.gain.value = 0.5;
        osc.connect(g);
        g.connect(lp);
        osc.start(when);
        osc.stop(end + 0.05);
        this.track(osc, env);
      }
    }

    playCello(when, midi, vel, dur, course) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const d = Math.max(0.4, dur || 2.0);
      const rel = 0.45;
      const end = when + d + rel;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, when);
      lp.Q.value = 0.8;

      const env = ctx.createGain();
      const peak = GAINS.cello * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.08);
      env.gain.setValueAtTime(peak * 0.9, when + d);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(lp);
      lp.connect(env);
      this.connectPanned(env, course);
      osc.start(when);
      osc.stop(end + 0.05);
      this.track(osc, env);
    }

    playBeat(when, vel) {
      const ctx = this.ctx;
      // Soft wooden batten bandpass thump
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 220;
      bp.Q.value = 1.2;
      const ng = ctx.createGain();
      const np = GAINS.beat * vel;
      ng.gain.setValueAtTime(0.0001, when);
      ng.gain.linearRampToValueAtTime(np, when + 0.006);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.065);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.dryBus);
      src.start(when);
      src.stop(when + 0.08);
      this.track(src, ng);

      // 70 Hz sine body thump
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(76, when);
      osc.frequency.exponentialRampToValueAtTime(48, when + 0.07);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, when);
      sg.gain.linearRampToValueAtTime(np * 0.85, when + 0.004);
      sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.085);
      osc.connect(sg);
      sg.connect(this.dryBus);
      osc.start(when);
      osc.stop(when + 0.095);
      this.track(osc, sg);
    }

    playSwish(when, vel, dur) {
      const ctx = this.ctx;
      const d = Math.max(0.12, Math.min(1.2, dur || 0.35));
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2100, when);
      bp.frequency.linearRampToValueAtTime(2800, when + d * 0.5);
      bp.frequency.linearRampToValueAtTime(2000, when + d);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      const peak = GAINS.swish * vel;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + d * 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus);
      src.start(when);
      src.stop(when + d + 0.03);
      this.track(src, g);
    }
  }

  root.Loom = root.Loom || {};
  root.Loom.AudioEngine = AudioEngine;
  if (typeof module !== 'undefined') module.exports = AudioEngine;
})(typeof window !== 'undefined' ? window : globalThis);
