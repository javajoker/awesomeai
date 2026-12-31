/*
 * audio.js: Web Audio engine for Where the Stars Go in the Morning.
 * Felt piano, strings, choir formants, celesta/chime, whale song, timpani,
 * and dual-LFO looping brown-noise ocean bed modulated by Score.oceanAt(t).
 */
(function (root) {
  'use strict';

  const Score = root.Tide && root.Tide.Score;
  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const GAINS = {
    piano: 0.18,
    strings: 0.09,
    choir: 0.06,
    chime: 0.12,
    celesta: 0.12,
    whale: 0.10,
    timpani: 0.24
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
        const env = Math.pow(1 - t, 2.5) * Math.min(1, i / (sr * 0.02));
        lp += ((Math.random() * 2 - 1) - lp) * 0.20;
        data[i] = lp * env;
      }
    }
    return buf;
  }

  function makeBrownNoise(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.4;
    }
    return buf;
  }

  function makeWhiteTick(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.025);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    return buf;
  }

  class AudioEngine {
    constructor(score) {
      this.score = score || Score;
      this.ctx = null;
      this.dryBus = null;
      this.wetBus = null;
      this.master = null;
      this.tickBuf = null;
      this.brownBuf = null;
      this.oceanNodes = null;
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
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.92;
      const dry = ctx.createGain();
      dry.gain.value = 1.0;
      const wet = ctx.createGain();
      wet.gain.value = 0.38;
      const rev = ctx.createConvolver();
      rev.buffer = makeImpulse(ctx, 4.5);

      dry.connect(comp);
      wet.connect(rev);
      rev.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      this.dryBus = dry;
      this.wetBus = wet;
      this.master = master;
      this.tickBuf = makeWhiteTick(ctx);
      this.brownBuf = makeBrownNoise(ctx, 8.0);
      return ctx;
    }

    resume() {
      const ctx = this.init();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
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

    startOcean() {
      if (!this.ctx || this.oceanNodes) return;
      const ctx = this.ctx;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 400;
      lp.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.04;
      lp.connect(gain);
      gain.connect(this.dryBus);

      const src1 = ctx.createBufferSource();
      src1.buffer = this.brownBuf;
      src1.loop = true;
      const g1 = ctx.createGain();
      g1.gain.value = 0.55;
      const lfo1 = ctx.createOscillator();
      lfo1.frequency.value = 0.10;
      const lg1 = ctx.createGain();
      lg1.gain.value = 0.25;
      lfo1.connect(lg1); lg1.connect(g1.gain);
      src1.connect(g1); g1.connect(lp);

      const src2 = ctx.createBufferSource();
      src2.buffer = this.brownBuf;
      src2.loop = true;
      src2.playbackRate.value = 0.87;
      const g2 = ctx.createGain();
      g2.gain.value = 0.45;
      const lfo2 = ctx.createOscillator();
      lfo2.frequency.value = 0.13;
      const lg2 = ctx.createGain();
      lg2.gain.value = 0.22;
      lfo2.connect(lg2); lg2.connect(g2.gain);
      src2.connect(g2); g2.connect(lp);

      src1.start(); src2.start(); lfo1.start(); lfo2.start();
      this.oceanNodes = { src1, src2, lfo1, lfo2, lp, gain };
    }

    stopOcean() {
      if (!this.oceanNodes) return;
      const o = this.oceanNodes;
      try { o.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); } catch (_) { /* ignore */ }
      setTimeout(() => {
        try { o.src1.stop(); o.src2.stop(); o.lfo1.stop(); o.lfo2.stop(); } catch (_) { /* ignore */ }
      }, 220);
      this.oceanNodes = null;
    }

    start(filmTime) {
      const ctx = this.resume();
      this.filmPos = filmTime || 0;
      this.evIdx = this.pointerFor(Math.max(0, this.filmPos - 0.05));
      if (!ctx) return;
      this.ctxT0 = ctx.currentTime - this.filmPos;
      this.playing = true;
      this.startOcean();
      if (this.timer) clearInterval(this.timer);
      this.tick();
      this.timer = setInterval(() => this.tick(), 50);
    }

    pause() {
      if (this.ctx && this.playing) {
        this.filmPos = Math.max(0, this.ctx.currentTime - this.ctxT0);
      }
      this.playing = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      this.stopOcean();
      this.silenceAll();
    }

    seek(filmTime) {
      this.filmPos = Math.max(0, filmTime || 0);
      this.silenceAll();
      this.evIdx = this.pointerFor(Math.max(0, this.filmPos - 0.05));
      if (this.playing && this.ctx) this.ctxT0 = this.ctx.currentTime - this.filmPos;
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
        try { node.stop(t + 0.04); } catch (_) { /* ignore */ }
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

    chime(midi) {
      const ctx = this.resume();
      if (!ctx) return;
      this.playChime(ctx.currentTime + 0.01, midi || 75, 0.72, 2.8);
    }

    tick() {
      if (!this.playing || !this.ctx || this.ctx.state !== 'running') return;
      const filmNow = this.ctx.currentTime - this.ctxT0;
      if (this.oceanNodes && this.score.oceanAt) {
        const oc = this.score.oceanAt(filmNow);
        this.oceanNodes.gain.gain.setTargetAtTime(oc.gain, this.ctx.currentTime, 0.25);
        this.oceanNodes.lp.frequency.setTargetAtTime(oc.cutoff, this.ctx.currentTime, 0.25);
      }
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
        case 'piano': this.playPiano(when, e.midi, e.vel, e.dur); break;
        case 'strings': this.playStrings(when, e.midi, e.vel, e.dur); break;
        case 'choir': this.playChoir(when, e.midi, e.vel, e.dur); break;
        case 'chime':
        case 'celesta': this.playChime(when, e.midi, e.vel, e.dur); break;
        case 'whale': this.playWhale(when, e.freqs, e.vel, e.dur); break;
        case 'timpani': this.playTimpani(when, e.vel, e.dur); break;
      }
    }

    playPiano(when, midi, vel, dur) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const decay = Math.max(2.5, Math.min(5.0, 5.2 - ((midi - 36) / 48) * 2.4));
      const end = when + Math.max(decay, dur || 2.5) + 0.1;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(2800, 650 + vel * 1900), when);
      lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.4), when + decay * 0.7);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(GAINS.piano * vel, when + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, when + decay);
      lp.connect(env);
      env.connect(this.dryBus);
      env.connect(this.wetBus);

      const parts = [[1, 1.0], [2.003, 0.50], [3.01, 0.25], [4.02, 0.12]];
      for (const [m, amp] of parts) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * m, when);
        const pg = ctx.createGain();
        pg.gain.value = amp;
        osc.connect(pg); pg.connect(lp);
        osc.start(when); osc.stop(end);
        this.track(osc, env);
      }

      // Soft felt hammer tick
      const tick = ctx.createBufferSource();
      tick.buffer = this.tickBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.0;
      const tg = ctx.createGain();
      tg.gain.value = GAINS.piano * vel * 0.08;
      tick.connect(bp); bp.connect(tg); tg.connect(lp);
      tick.start(when); tick.stop(when + 0.03);
      this.track(tick, tg);
    }

    playStrings(when, midi, vel, dur) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const d = Math.max(0.5, dur || 2.0);
      const atk = Math.min(0.8, d * 0.45);
      const rel = 0.9;
      const end = when + d + rel;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1600; lp.Q.value = 0.6;
      const env = ctx.createGain();
      const peak = GAINS.strings * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + atk);
      env.gain.setValueAtTime(peak * 0.92, when + d);
      env.gain.exponentialRampToValueAtTime(0.0001, end);
      lp.connect(env); env.connect(this.dryBus); env.connect(this.wetBus);

      for (const det of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, when);
        osc.detune.value = det;
        const g = ctx.createGain(); g.gain.value = 0.5;
        osc.connect(g); g.connect(lp);
        osc.start(when); osc.stop(end + 0.05);
        this.track(osc, env);
      }
    }

    playChoir(when, midi, vel, dur) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const d = Math.max(1.2, dur || 2.4);
      const atk = Math.min(1.2, d * 0.45);
      const rel = 1.2;
      const end = when + d + rel;

      const src = ctx.createOscillator();
      src.type = 'sawtooth';
      src.frequency.setValueAtTime(f, when);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 4.6;
      const lg = ctx.createGain(); lg.gain.value = 6;
      lfo.connect(lg); lg.connect(src.detune);

      const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = 700; bp1.Q.value = 4.5;
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 1150; bp2.Q.value = 5.0;
      const env = ctx.createGain();
      const peak = GAINS.choir * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + atk);
      env.gain.setValueAtTime(peak * 0.9, when + d);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      src.connect(bp1); src.connect(bp2);
      bp1.connect(env); bp2.connect(env);
      env.connect(this.dryBus); env.connect(this.wetBus);
      src.start(when); src.stop(end + 0.05);
      lfo.start(when); lfo.stop(end + 0.05);
      this.track(src, env); this.track(lfo, null);
    }

    playChime(when, midi, vel, dur) {
      const ctx = this.ctx;
      const f = midiToFreq(midi);
      const d = Math.max(1.8, dur || 2.4);
      const out = ctx.createGain();
      out.connect(this.dryBus); out.connect(this.wetBus);

      const addP = (mult, amp, decay) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * mult, when);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.linearRampToValueAtTime(GAINS.chime * vel * amp, when + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
        osc.connect(g); g.connect(out);
        osc.start(when); osc.stop(when + decay + 0.05);
        this.track(osc, g);
      };
      addP(1.0, 1.0, d);
      addP(2.76, 0.25, d * 0.55);
      addP(4.0, 0.15, 0.35);
    }

    playWhale(when, freqs, vel, dur) {
      const ctx = this.ctx;
      const [f0, f1, f2] = freqs || [180, 260, 160];
      const d = Math.max(1.8, dur || 3.2);
      const end = when + d + 0.5;

      const sin = ctx.createOscillator(); sin.type = 'sine';
      const saw = ctx.createOscillator(); saw.type = 'sawtooth';
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.2;

      sin.frequency.setValueAtTime(f0, when);
      sin.frequency.exponentialRampToValueAtTime(f1, when + d * 0.45);
      sin.frequency.exponentialRampToValueAtTime(f2, when + d);
      saw.frequency.setValueAtTime(f0, when);
      saw.frequency.exponentialRampToValueAtTime(f1, when + d * 0.45);
      saw.frequency.exponentialRampToValueAtTime(f2, when + d);
      bp.frequency.setValueAtTime(f0 * 1.15, when);
      bp.frequency.exponentialRampToValueAtTime(f1 * 1.15, when + d * 0.45);
      bp.frequency.exponentialRampToValueAtTime(f2 * 1.15, when + d);

      const lfo = ctx.createOscillator(); lfo.frequency.value = 4.0;
      const lg = ctx.createGain(); lg.gain.value = 10;
      lfo.connect(lg); lg.connect(sin.detune); lg.connect(saw.detune);

      const sg = ctx.createGain(); sg.gain.value = 0.15;
      const env = ctx.createGain();
      const peak = GAINS.whale * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.35);
      env.gain.setValueAtTime(peak * 0.88, when + d * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      const extraWet = ctx.createGain(); extraWet.gain.value = 1.4;
      sin.connect(env);
      saw.connect(bp); bp.connect(sg); sg.connect(env);
      env.connect(this.dryBus);
      env.connect(extraWet); extraWet.connect(this.wetBus);

      sin.start(when); sin.stop(end + 0.05);
      saw.start(when); saw.stop(end + 0.05);
      lfo.start(when); lfo.stop(end + 0.05);
      this.track(sin, env); this.track(saw, env); this.track(lfo, null);
    }

    playTimpani(when, vel, dur) {
      const ctx = this.ctx;
      const d = Math.max(1.0, dur || 1.8);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(56, when);
      osc.frequency.exponentialRampToValueAtTime(42, when + d);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(GAINS.timpani * vel, when + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      osc.connect(g); g.connect(this.dryBus); g.connect(this.wetBus);
      osc.start(when); osc.stop(when + d + 0.05);
      this.track(osc, g);
    }
  }

  root.Tide = root.Tide || {};
  root.Tide.AudioEngine = AudioEngine;
  if (typeof module !== 'undefined') module.exports = AudioEngine;
})(typeof window !== 'undefined' ? window : globalThis);
