/*
 * score.js: the players, the weather, and the sound of a pen.
 *
 * No recordings. Struck and plucked notes, rain, purring and paper are computed sample by
 * sample. Bowed, blown and sung lines are oscillators with some breath in them, rendered
 * phrase by phrase, side by side. Then everything goes into one hall. It all happens once,
 * while you read the title, so sound and picture can be sought together.
 */
(function (root) {
  'use strict';

  const { BEAT, PHRASE, LENGTH, SHEETS } = root.Script;
  const { VOICES, CHOIR, midi } = root.Music;
  const SR = 32000, EIGHTH = BEAT / 2, TAU = Math.PI * 2;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  let seed = 20261225;
  const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pm = (a) => (rnd() * 2 - 1) * a;

  /* ---------------------------------------------------------------- struck and plucked, by hand */

  /** A sum of decaying partials: [frequency, amplitude, time constant]. */
  function ring(partials, seconds, attack) {
    const n = Math.floor(seconds * SR), out = new Float32Array(n);
    for (const [f, a, tau] of partials) {
      if (f > SR * .45) continue;
      const w = TAU * f / SR, c = Math.cos(w), s = Math.sin(w), k = Math.exp(-1 / (tau * SR));
      const ph = rnd() * TAU; let x = Math.cos(ph) * a, y = Math.sin(ph) * a;
      const stop = Math.min(n, Math.floor(tau * SR * 9));
      for (let i = 0; i < stop; i++) { out[i] += y; const t = (x * c - y * s) * k; y = (x * s + y * c) * k; x = t; }
    }
    const up = Math.floor(attack * SR); for (let i = 0; i < up; i++) out[i] *= .5 - .5 * Math.cos(Math.PI * i / up);
    const down = Math.min(n, 1800); for (let i = 0; i < down; i++) out[n - 1 - i] *= i / down;
    return out;
  }
  function thud(out, level, seconds, cutoff, colour = 1) { // the soft noise of a thing being touched
    const n = Math.floor(seconds * SR), k = 1 - Math.exp(-TAU * cutoff / SR); let a = 0, b = 0;
    for (let i = 0; i < n && i < out.length; i++) { a += k * (rnd() * 2 - 1 - a); b += k * (a - b); out[i] += (colour * b + (1 - colour) * a) * level * Math.exp(-i / (n * .22)) * Math.min(1, i / 60); }
    return out;
  }

  const MAKE = {
    piano(m, v) { // felt between hammer and string: few high partials, two strings a hair apart
      const f = hz(m), B = .00021 * 2 ** ((m - 57) / 14), P = [], bright = 620 + 1500 * v * v, long = 3.4 * 2 ** (-(m - 60) / 21);
      for (let k = 1; k <= 22; k++) {
        const g = f * k * Math.sqrt(1 + B * k * k); if (g > 9000) break;
        const a = (Math.abs(Math.sin(Math.PI * k * .118)) + .12) * Math.exp(-g / bright) / k ** .25;
        const tau = long / (1 + .20 * (k - 1) + (g / 3000) ** 2);
        P.push([g * .99985, a * .62, tau * .26], [g * 1.0002, a * .5, tau], [g * .9996, a * .24, tau * .8]);
      }
      return thud(ring(P, Math.min(6.5, long * 2.4), .0055), .10, .06, 420);
    },
    harp(m) { // a plucked string, folded back on itself until it is quiet
      const f = hz(m), n = Math.floor(SR * 3.6), out = new Float32Array(n), loss = .5 - .0016 * (m - 60);
      const D = SR / f - .5, N = Math.floor(D), frac = D - N, C = (1 - frac) / (1 + frac), z = new Float32Array(N);
      let l = 0; for (let i = 0; i < N; i++) { l += .34 * ((rnd() * 2 - 1) - l); z[i] = l; }
      const pick = Math.max(1, Math.floor(N * .23)), w = z.slice(); for (let i = 0; i < N; i++) z[i] = w[i] - w[(i + N - pick) % N] * .85;
      const g = Math.exp(-6.9 / (f * (3.9 - .035 * (m - 60)))); let last = 0, apx = 0, apy = 0, p = 0;
      for (let i = 0; i < n; i++) { const x = z[p]; const y0 = g * ((1 - loss) * x + loss * last); last = x; const y = C * y0 + apx - C * apy; apx = y0; apy = y; z[p] = y; p = p + 1 === N ? 0 : p + 1; out[i] = x; }
      let peak = 0; for (let i = 0; i < 6000; i++) peak = Math.max(peak, Math.abs(out[i]));
      for (let i = 0; i < n; i++) out[i] *= .9 / peak * Math.min(1, i / 50) * Math.min(1, (n - i) / 3000);
      return out;
    },
    celesta(m) { const f = hz(m), t = 1.5 * 2 ** (-(m - 84) / 26); return thud(ring([[f, .8, t], [f * 2.003, .12, t * .55], [f * 3.01, .20, t * .38], [f * 4.18, .09, t * .24], [f * 6.8, .05, t * .1]], 4, .0016), .10, .02, 2600, .3); },
    marimba(m) { const f = hz(m), t = .36 * 2 ** (-(m - 69) / 20); return thud(ring([[f, .95, t], [f * 3.94, .21, t * .26], [f * 9.3, .06, t * .09], [f * .5, .06, t * .5]], 1.9, .0018), .30, .028, 900, .8); },
    glass(m) { const f = hz(m); return ring([[f, .9, 2.6], [f * 1.0016, .22, 3.1], [f * 4.0, .10, .8], [f * 9.9, .02, .16], [f * 2.0, .035, 1.6]], 9, .012); },
    bell(m) { const f = hz(m); return ring([[f, .5, .55], [f * 2.0, .5, .4], [f * 2.99, .34, .26], [f * 4.2, .28, .18], [f * 5.4, .2, .1]], 1.6, .0008); }
  };

  /* ---------------------------------------------------------------- players who need breath or a bow */

  function players(ac) {
    const bus = ac.createChannelMerger(3); bus.connect(ac.destination); ac.destination.channelInterpretation = 'discrete';
    const noise = ac.createBuffer(1, SR * 5, SR); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
    const seats = {};
    const seat = (name) => {
      if (seats[name]) return seats[name];
      const [level, pan, wet] = SEAT[name], g = ac.createGain(), q = (pan + 1) * Math.PI / 4;
      [[Math.cos(q) * 1.414, 0], [Math.sin(q) * 1.414, 1], [wet, 2]].forEach(([v, c]) => { const k = ac.createGain(); k.gain.value = v * level; g.connect(k); k.connect(bus, 0, c); });
      return (seats[name] = g);
    };
    const osc = (type, f, a, b, detune = 0) => { const o = ac.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.value = f; o.detune.value = detune; o.start(Math.max(0, a)); o.stop(b); return o; };
    const filt = (type, f, q = .7, gain = 0) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; return b; };
    const hiss = (a, b) => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(Math.max(0, a), rnd() * 4); s.stop(b); return s; };
    const link = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
    const via = (from, g, to) => { const q = ac.createGain(); q.gain.value = g; from.connect(q); q.connect(to); };

    // one breath per phrase: a flute, or somebody whistling
    const blown = (kind, notes) => {
      const W = kind === 'whistle', a = notes[0].t - .05, z = notes[notes.length - 1], b = z.t + z.d + .9, out = seat(kind);
      const amp = ac.createGain(), air = ac.createGain(), band = filt('bandpass', notes[0].f, W ? 26 : 9);
      const O = (W ? [[1, 1], [2, .035]] : [[1, .82], [2, .26], [3, .10], [4, .03]]).map(([k, g]) => { const o = osc('sine', notes[0].f * k, a, b); via(o, g, amp); return [o, k]; });
      const vib = osc('sine', W ? 5.7 : 4.9, a, b), deep = ac.createGain(), trem = ac.createGain(); deep.gain.setValueAtTime(0, 0); trem.gain.setValueAtTime(0, 0); vib.connect(deep); vib.connect(trem); trem.connect(amp.gain); O.forEach(([o]) => deep.connect(o.detune));
      amp.connect(out); link(hiss(a, b), band, air, out); amp.gain.setValueAtTime(0, 0); air.gain.setValueAtTime(0, 0);
      notes.forEach((n, i) => {
        const glide = W ? .075 : .014, prev = notes[i - 1];
        O.forEach(([o, k]) => {
          if (i) { o.frequency.setValueAtTime(prev.f * k, n.t - glide * .5); o.frequency.exponentialRampToValueAtTime(n.f * k, n.t + glide * .5); }
          else { o.frequency.setValueAtTime(n.f * k * (W ? .94 : 1), Math.max(0, a)); if (W) o.frequency.exponentialRampToValueAtTime(n.f * k, n.t + .06); }
        });
        band.frequency.setTargetAtTime(n.f, n.t, .01);
        amp.gain.setTargetAtTime(n.v * .42, n.t - .018, .012); amp.gain.setTargetAtTime(n.v, n.t + .012, i ? .026 : .05);
        if (n.d > .7) amp.gain.setTargetAtTime(n.v * .80, n.t + n.d * .6, n.d * .25);
        if (n === z) amp.gain.setTargetAtTime(0, n.t + n.d * .9, .10);
        air.gain.setTargetAtTime(n.v * (W ? 1.5 : 1.15), n.t - .015, .012); air.gain.setTargetAtTime(n.v * (W ? .8 : .42), n.t + .05, .05); if (n === z) air.gain.setTargetAtTime(0, n.t + n.d * .9, .08);
        deep.gain.setTargetAtTime(2, n.t, .03); trem.gain.setTargetAtTime(0, n.t, .03);
        if (n.d > .5) { deep.gain.setTargetAtTime(W ? 24 : 9, n.t + .18, .14); trem.gain.setTargetAtTime(n.v * (W ? .05 : .09), n.t + .18, .14); }
      });
    };

    return {
      flute: (n) => blown('flute', n), whistle: (n) => blown('whistle', n),

      cello(notes) {
        const a = notes[0].t - .05, z = notes[notes.length - 1], b = z.t + z.d + 1.4, out = seat('cello');
        const sum = ac.createGain(), amp = ac.createGain(), lp = filt('lowpass', 900, .4), bow = ac.createGain();
        const O = [['sawtooth', 0, .34], ['sawtooth', 6, .30], ['triangle', -4, .55]].map(([ty, det, g]) => { const o = osc(ty, notes[0].f, a, b, det); via(o, g, sum); return o; });
        const vib = osc('sine', 5.1, a, b), deep = ac.createGain(); deep.gain.setValueAtTime(0, 0); vib.connect(deep); O.forEach((o) => deep.connect(o.detune));
        link(sum, lp, filt('highpass', 55), filt('peaking', 230, 1.1, 4), filt('peaking', 460, 1.4, 3), filt('peaking', 1050, 1.2, -4), filt('peaking', 1900, 1.2, 3), amp, out);
        link(hiss(a, b), filt('bandpass', 2100, .7), bow, out); amp.gain.setValueAtTime(0, 0); bow.gain.setValueAtTime(0, 0);
        notes.forEach((n, i) => {
          const up = i ? n.m - notes[i - 1].m : 0, slide = !i ? 0 : up > 0 ? .045 + up * .008 : .026;     // the hand slides up to a note, and jumps back down
          O.forEach((o) => { if (i) { o.frequency.setValueAtTime(notes[i - 1].f, n.t - slide * .7); o.frequency.exponentialRampToValueAtTime(n.f, n.t + slide * .3); } else o.frequency.setValueAtTime(n.f, Math.max(0, a)); });
          const long = n.d > .7;
          if (up < -3) amp.gain.setTargetAtTime(n.v * .22, n.t - .045, .014);                               // and the bow turns round
          amp.gain.setTargetAtTime(n.v * (long ? .74 : .9), n.t, i ? .05 : .16); if (long) amp.gain.setTargetAtTime(n.v * 1.05, n.t + n.d * .22, n.d * .22);
          if (n === z) amp.gain.setTargetAtTime(0, n.t + n.d * .92, .30);
          lp.frequency.setTargetAtTime(560 + 900 * n.v, n.t, .09);
          deep.gain.setTargetAtTime(long ? 3 : 6, n.t, .04); if (n.d > .5) deep.gain.setTargetAtTime(15, n.t + .22, .16);
          bow.gain.setTargetAtTime(.030 * n.v, n.t - .02, .02); bow.gain.setTargetAtTime(n === z ? 0 : .010 * n.v, n.t + .09, .12);
        });
      },

      horn(notes) { // with a mountain across the valley to answer it
        const out = seat('horn'), echo = ac.createDelay(1), fb = ac.createGain(), el = filt('lowpass', 950, .3); echo.delayTime.value = BEAT * .98; fb.gain.value = .34; link(echo, el, fb, echo); via(el, .30, out);
        for (const n of notes) {
          const b = n.t + n.d + .5, amp = ac.createGain(), lp = filt('lowpass', n.f * 1.3, .5), sum = ac.createGain();
          for (const [type, g, det] of [['sawtooth', .42, 0], ['sawtooth', .34, 5], ['sine', .5, 0]]) { const o = osc(type, n.f, n.t, b, det - 22); o.detune.setValueAtTime(det - 22, n.t); o.detune.linearRampToValueAtTime(det, n.t + .075); via(o, g, sum); }
          amp.gain.setValueAtTime(0, n.t); amp.gain.linearRampToValueAtTime(n.v * .8, n.t + .075); amp.gain.setTargetAtTime(n.v, n.t + .08, n.d * .3); amp.gain.setTargetAtTime(0, n.t + n.d * .93, .11);
          lp.frequency.setValueAtTime(n.f * 1.2, n.t); lp.frequency.linearRampToValueAtTime(n.f * (2.0 + 2.2 * n.v), n.t + .11); lp.frequency.setTargetAtTime(n.f * (1.6 + 1.5 * n.v), n.t + .14, .3);
          link(sum, lp, amp); amp.connect(out); amp.connect(echo);
        }
      },

      clarinet(notes) {
        const out = seat('clarinet'), wave = ac.createPeriodicWave(new Float32Array(10), new Float32Array([0, 1, .035, .52, .05, .27, .04, .13, .03, .07]));
        for (const n of notes) {
          const short = n.d < .4, d = short ? .15 : n.d * .94, b = n.t + d + .3, o = osc(wave, n.f, n.t, b), amp = ac.createGain();
          o.detune.setValueAtTime(short ? -45 : -120, n.t); o.detune.setTargetAtTime(0, n.t, short ? .014 : .05);
          if (n.last) { o.detune.setTargetAtTime(170, n.t + .16, .07); o.detune.setTargetAtTime(-60, n.t + .36, .08); }          // the smallest possible miaow
          amp.gain.setValueAtTime(0, n.t); amp.gain.linearRampToValueAtTime(n.v, n.t + .016); amp.gain.setTargetAtTime(n.v * .8, n.t + .02, .1); amp.gain.setTargetAtTime(0, n.t + d, short ? .028 : .05);
          link(o, filt('lowpass', 1500, .6), amp, out);
        }
      },

      choir(v, from, to, when) {
        const out = seat('choir'), ah = [filt('peaking', 620, 1.6, 7), filt('peaking', 1080, 2.2, 5), filt('peaking', 2600, 2, 4), filt('highpass', 120)]; link(...ah, out);
        for (const part of ['S', 'A', 'T', 'B']) for (let b = from; b < to; b++) for (const [k, e0, e1] of b === 7 ? [[7, 42, 46], [8, 46, 48]] : [[b, b * 6, b * 6 + 6]]) {
          const t = when(e0), d = when(e1) - t, f = hz(midi(CHOIR[part][k])), amp = ac.createGain(), lp = filt('lowpass', 1500, .5), on = Math.max(0, t - .22), off = t + d + .8;
          for (const det of [-8, 1, 9]) { const o = osc('sawtooth', f, on, off, det + pm(2)); via(osc('sine', 4.6 + rnd(), on, off), 6, o.detune); via(o, .3, lp); }
          amp.gain.setValueAtTime(0, on); amp.gain.linearRampToValueAtTime(v * (part === 'B' ? 1 : .8), t + .16); amp.gain.setTargetAtTime(0, t + d - .1, .2); link(lp, amp, ah[0]);
        }
      },

      bass(v, from, to, when) { // the line underneath, at last
        const out = seat('bass'), line = ['D2', 'C#2', 'C2', 'B1', 'Bb1', 'A1', 'G#1', 'G1', 'A1'];
        for (let b = from; b < to; b++) for (const [k, e0, e1] of b === 7 ? [[7, 42, 46], [8, 46, 48]] : [[b, b * 6, b * 6 + 6]]) {
          const t = when(e0), d = when(e1) - t, f = hz(midi(line[k])), amp = ac.createGain(), lp = filt('lowpass', 420, .4);
          for (const [ty, g, m] of [['sine', .8, 1], ['triangle', .5, 1], ['sawtooth', .18, 1], ['sine', .42, 2]]) via(osc(ty, f * m, t, t + d + .6), g, lp);
          amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(v, t + .06); amp.gain.setTargetAtTime(v * .7, t + .1, d * .4); amp.gain.setTargetAtTime(0, t + d * .94, .09); link(lp, amp, out);
        }
      }
    };
  }

  /* ---------------------------------------------------------------- weather, animals, paper */

  async function world(tape, speed, strike, breathe) {
    const lay = async (a, t, g, pan = 0, wet = .1) => { tape.add(a, t, g, pan, wet); await breathe(); };
    const puff = (t, seconds, type, f, q, g, to, pan = pm(.5), wet = .06) => lay(breath(seconds * 1.4, [[type, to ? (u) => f * (to / f) ** Math.min(1, u / seconds) : f, q]], (u) => Math.min(1, u / Math.min(.004, seconds * .2)) * Math.exp(-Math.max(0, u - seconds * .25) / (seconds * .22))), t, g, pan, wet);

    // The pen: tooth of the paper under a nib. Loud when the hand is fast, silent when it rests.
    const rate = 60, S = speed; let held = 0;
    const drag = Float32Array.from(S, (v) => { const u = Math.min(1, Math.max(0, v) / 5200) ** .8; held += (u - held) * (u > held ? .45 : .22); return held; });
    for (let a = 8; a < 161; a += 9) {
      const wool = a > 126 ? .35 : 1;                                                                     // thread makes less noise than ink
      const at = (t) => { const k = (a + t) * rate, i = Math.min(S.length - 2, Math.floor(k)); return (drag[i] + (drag[i + 1] - drag[i]) * (k - i)) * Math.min(1, t / .02, (9.02 - t) / .02); };
      const nib = breath(9.02, [['high', 2300, .6], ['peak', 4200, .9, 6], ['low', 9000, .6]], at);
      let tooth = 0; for (let i = 0; i < nib.length; i++) { if (i % 180 === 0) tooth = .35 + .65 * rnd() ** 2; nib[i] *= tooth; }
      await lay(nib, a, .020 * wool, 0, .03);
    }
    await puff(.05, .05, 'low', 700, .7, .8, 0, 0);                                                         // the dot

    // Paper: big sheets slide, small ones are pressed down with a thumb.
    for (const key in SHEETS) {
      const [t, how, a] = SHEETS[key], many = key.endsWith('*');
      if (how === 'lay') { await puff(t + .02, .60, 'band', 900, .7, .16, 2600, pm(.4)); await puff(t + .60, .09, 'low', 420, .7, .28); }
      else for (let i = 0; i < (many ? Math.min(9, Math.round(1.6 / a)) : 1); i++) { const q = t + i * (many ? a : 0); const g = many ? .4 : .7; await puff(q + .04, .05, 'band', 1500 + rnd() * 900, .9, .17 * g); await puff(q + .05, .07, 'low', 340 + rnd() * 160, .8, .30 * g); }
    }
    // home: a stove, ticking
    for (let t = 19.8; t < 26; t += .09 + rnd() * .5) await puff(t, .012 + rnd() * .02, 'band', 900 + rnd() * 2600, 1.6, .10 + rnd() * .16, 0, -.3 + pm(.1));
    // rain: a wash, and drops you could count
    const rain = shape([[0, 0], [1.6, 1], [7.8, 1], [10.4, 0]]);
    await lay(breath(10.4, [['high', 900, .7], ['low', 6800, .7]], rain), 30.8, .030, -.3, .1); await lay(breath(10.4, [['high', 1100, .7], ['low', 6200, .7]], rain), 30.8, .030, .3, .1); await lay(breath(10.4, [['band', 420, .5]], rain), 30.8, .075, 0, .1);
    for (let t = 31; t < 40.4; t += .014 + rnd() * .07) { const f = 1300 + rnd() * 2600; await lay(chirp(f, f * (.7 + rnd() * .2), .018 + rnd() * .03), t, (.008 + rnd() * .022) * Math.min(1, (t - 31) / 1.4, (40.6 - t) / 1.2), pm(.9), .25); }
    // sea
    for (const [t, w] of [[40.6, 4.2], [44.4, 4.6], [48.2, 4.8], [51.6, 4.0]]) await lay(breath(w, [['low', shape([[0, 320], [w * .45, 1700], [w, 420]]), .6]], shape([[0, 0], [w * .42, 1], [w, 0]])), t, .16, pm(.4), .15);
    { // the whale says one thing
      const n = Math.floor(3.6 * SR), a = new Float32Array(n), f = shape([[0, 146], [1.1, 232], [1.7, 206], [2.5, 140], [3.4, 98]]), g = shape([[0, 0], [.5, .8], [1.5, 1], [2.5, .55], [3.5, 0]]); let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f(t) * (1 + .006 * Math.sin(TAU * 5 * t)) / SR; a[i] = (Math.sin(ph) + .45 * Math.sin(ph * 2) + .16 * Math.sin(ph * 3)) * g(t) * .6; } await lay(a, 48, .13, .2, 1.4);
    }
    // wind: on the mountain, then on the kite, which flutters
    for (const [a, b, g] of [[54.2, 66, .13], [93, 105.6, .12]]) { const L = b - a, F = shape(Array.from({ length: Math.ceil(L / .9) + 2 }, (_, i) => [i * .9, 380 + 420 * rnd()])); await lay(breath(L, [['band', F, 1.5]], shape([[0, 0], [2, 1], [L / 2, .5], [L - 2.4, 1], [L, 0]])), a, g, pm(.3), .3); }
    await lay(breath(11, [['band', 1300, 1]], (t) => (Math.sin(TAU * (12.5 + Math.sin(t * 1.3)) * t) > 0 ? 1 : .15) * shape([[0, 0], [2, 1], [9, 1], [11, 0]])(t)), 94, .020, -.4, .1);
    // morning: a bicycle bell, and birds who have been up for hours
    await strike('bell', 93, 68.35, 1, { seat: [.11, -.2, .4] }); await strike('bell', 93, 68.52, 1, { seat: [.13, -.2, .4] });
    for (let t = 69.4; t < 78.6; t += .5 + rnd() * 1.1) { const w = pm(.8), f = 2600 + rnd() * 1700, k = 2 + Math.floor(rnd() * 4); for (let i = 0; i < k; i++) await lay(chirp(f * (1 + rnd() * .12), f * (1.25 + rnd() * .35), .05 + rnd() * .03), t + i * (.085 + rnd() * .03), .020 + rnd() * .018, w, .5); }
    // night: crickets, and something going quietly into the water
    for (const [w, f, r] of [[-.6, 4300, 2.3], [.55, 4720, 1.9]]) for (let t = 80.6 + rnd(); t < 91.6; t += 1 / r * (1 + pm(.1))) for (let i = 0; i < 3; i++) await lay(chirp(f, f * .985, .03), t + i * .042, .011 * Math.min(1, (t - 80) / 2.5, (92.4 - t) / 2), w, .4);
    await lay(chirp(240, 640, .10), 84.35, .13, .1, .5); await lay(chirp(420, 980, .07), 84.5, .07, .15, .5);
    // silence: water against wood
    for (let t = 108.4; t < 119; t += .9 + rnd() * 1.5) { await puff(t, .30 + rnd() * .2, 'low', 520, .8, .075, 240, pm(.5), .2); if (rnd() < .6) { const f = 260 + rnd() * 160; await lay(chirp(f, f * 1.7, .08), t + .1, .035, pm(.3), .3); } }
    // the cat, running
    const purr = (t) => { const br = (t % 2.5) / 2.5, inn = br < .46, k = inn ? br / .46 : (br - .46) / .54; return Math.max(0, Math.sin(TAU * (inn ? 26 : 23) * t)) ** 2.4 * (inn ? .8 : 1) * Math.sqrt(Math.max(0, Math.sin(Math.PI * k))) * shape([[0, 0], [1.2, 1], [8.8, 1], [10.2, 0]])(t); };
    await lay(breath(10.2, [['low', 210, .8], ['low', 420, .7]], purr), 122.4, .95, -.1, .02);
    // needles, in time with the knitting
    for (let e = 0; e < 78; e++) { const t = 10 * PHRASE + .5 + e * EIGHTH; if (t > 153) break; await strike('marimba', 105 + (e % 2) * 4, t, 1, { seat: [(.045 + rnd() * .02) * Math.min(1, (153 - t) / 6), .15, .1] }); }
  }

  /* ---------------------------------------------------------------- tape */

  /** Three tracks: left, right, and what is sent into the hall. */
  class Tape {
    constructor(seconds) { this.n = Math.ceil(seconds * SR); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); this.W = new Float32Array(this.n); }
    /** Lay a mono sound down at time t. lift: when the damper falls, and how fast. */
    add(a, t, g, pan, wet, lift = 1e9, fall = .1) {
      const i0 = Math.round(t * SR), q = (pan + 1) * Math.PI / 4, l = g * Math.cos(q) * 1.414, r = g * Math.sin(q) * 1.414, w = g * wet;
      const cut = Math.round((lift - t) * SR), k = Math.exp(-1 / (fall * SR)); let e = 1;
      const end = Math.min(a.length, this.n - i0, cut + Math.round(fall * SR * 8));
      for (let i = Math.max(0, -i0); i < end; i++) { if (i > cut) e *= k; const v = a[i] * e, j = i0 + i; this.L[j] += v * l; this.R[j] += v * r; this.W[j] += v * w; }
    }
    /** Fold in a rendered phrase: left, right, hall. */
    fold(buf, t) { const i0 = Math.round(t * SR); [this.L, this.R, this.W].forEach((track, c) => { const d = buf.getChannelData(c); for (let i = Math.max(0, -i0); i < d.length && i0 + i < this.n; i++) track[i0 + i] += d[i]; }); }
  }

  /** The usual second-order filters, for sounds made of noise. */
  function biquad(type, f, q, gain = 0) {
    const w = TAU * Math.min(f, SR * .47) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (gain / 40); let b0, b1, b2, a0, a1, a2;
    if (type === 'low') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'high') { b1 = -1 - c; b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'band') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  /** Noise through filters. chain: [[type, f or f(t), q, gain]]; env(t) 0..1, both read every 64 samples. */
  function breath(seconds, chain, env) {
    const n = Math.floor(seconds * SR), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = rnd() * 2 - 1;
    for (const [type, f, q, gain] of chain) {
      const moving = typeof f === 'function'; let k = biquad(type, moving ? f(0) : f, q, gain), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < n; i++) { if (moving && (i & 63) === 0) k = biquad(type, f(i / SR), q, gain); const x = out[i], y = k[0] * x + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y; }
    }
    let e = env(0); for (let i = 0; i < n; i += 64) { const e1 = env((i + 64) / SR), m = Math.min(64, n - i); for (let j = 0; j < m; j++) out[i + j] *= e + (e1 - e) * j / 64; e = e1; }
    return out;
  }
  /** A note that slides: f0 to f1 in d seconds. */
  function chirp(f0, f1, d, soft = .25) {
    const n = Math.floor((d * 1.5) * SR), out = new Float32Array(n), g = Math.log(f1 / f0) / (d * SR), up = d * soft * SR; let ph = 0;
    for (let i = 0; i < n; i++) { ph += TAU * f0 * Math.exp(g * Math.min(i, d * SR)) / SR; out[i] = Math.sin(ph) * Math.min(1, i / up) * (i > d * SR * .5 ? Math.exp(-(i - d * SR * .5) / (d * SR * .18)) : 1); }
    return out;
  }
  const shape = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return pts[pts.length - 1][1]; };

  /** The hall itself: noise that dies away, treble first. */
  function hall(ac) {
    const n = Math.floor(SR * 3.4), ir = ac.createBuffer(2, n, SR);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lo = 0, mi = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR, w = rnd() * 2 - 1; lo += .045 * (w - lo); mi += .38 * (w - mi);
        const on = Math.min(1, Math.max(0, (t - .016) / .03));
        d[i] = on * (lo * 2.6 * Math.exp(-t * 2.15) + (mi - lo) * 1.15 * Math.exp(-t * 2.7) + (w - mi) * .30 * Math.exp(-t * 5.4));
      }
      for (let k = 0; k < 11; k++) d[Math.floor(SR * (.011 + rnd() * .07))] += pm(.55) * Math.exp(-k * .12);
    }
    return ir;
  }

  /* ---------------------------------------------------------------- who sits where: level, pan, how much hall */

  const SEAT = {
    piano: [.62, -.10, .30], harp: [.78, .26, .36], cello: [.200, -.22, .36], horn: [.150, .30, .80], flute: [.215, .16, .46], celesta: [.30, .38, .55],
    whistle: [.180, -.32, .50], glass: [.115, 0, .70], clarinet: [.36, -.36, .28], marimba: [.40, .20, .26], choir: [.135, 0, .75], bass: [.27, 0, .15]
  };

  const LEAD = .6, TAIL = 2.4;                                   // room around a phrase for slides and last breaths

  /* ---------------------------------------------------------------- the performance */

  class Score {
    constructor(speed) { this.speed = speed; this.buffer = null; this.ctx = null; this.src = null; this.muted = false; }

    /** Render everything. Yields to the page between notes, so the title stays responsive. */
    render() {
      if (!this.rendering) this.rendering = this._render().then((b) => (this.buffer = b));
      return this.rendering;
    }

    async _render() {
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const tape = new Tape(LENGTH + 2);
      let last = performance.now();
      const breathe = async () => { if (performance.now() - last > 12) { await new Promise((r) => setTimeout(r, 0)); last = performance.now(); } };

      const made = new Map();
      const strike = async (kind, m, t, v, { seat = kind, lift, fall } = {}) => {
        const key = kind + m + (kind === 'piano' ? '/' + Math.round(v * 6) : '');
        if (!made.has(key)) { made.set(key, MAKE[kind](m, Math.round(v * 6) / 6)); await breathe(); }
        const [g, pan, wet] = Array.isArray(seat) ? seat : SEAT[seat]; tape.add(made.get(key), t, g * v, pan, wet, lift, fall); await breathe();
      };

      const beatAt = (p) => (e) => p * PHRASE + e * EIGHTH;
      // There. You. Are. And the last bars take their time.
      const slow = (e) => 13 * PHRASE + e * EIGHTH + .0024 * Math.max(0, e - 24) ** 2;
      const pick = (name, v, from, to, when) => VOICES[name].filter(([e]) => e >= from * 6 && e < to * 6).map(([e, d, n, a = 1], i, L) => {
        const t = when(e); return { e, t: t + pm(.006), d: when(e + d) - t, m: midi(n), f: hz(midi(n)), v: v * a * (1 + pm(.05)), last: i === L.length - 1 };
      });

      // Struck things ring, but not into the next bar's harmony.
      const FALL = { piano: .11, harp: .20, celesta: .5, marimba: .3, glass: 1.2 };
      const hit = async (name, p, v, from = 0, to = 8, when = beatAt(p)) => { for (const n of pick(name, v, from, to, when)) await strike(name, n.m, n.t, n.v, { lift: name === 'marimba' ? 1e9 : when(Math.floor(n.e / 6) * 6 + (n.e >= 46 ? 8 : name === 'glass' ? 7 : 6)) + .06, fall: FALL[name] }); };

      // Sung, bowed and blown things are rendered a phrase at a time, all phrases at once.
      const phrases = [];
      const sung = (p, cast, when = beatAt(p)) => {
        const origin = p * PHRASE - LEAD, ac = new Offline(3, Math.ceil(SR * (LEAD + PHRASE + TAIL + (p === 13 ? 1.6 : 0))), SR), here = (e) => when(e) - origin;
        const band = players(ac);
        for (const [name, v, from = 0, to = 8] of cast) { if (name === 'choir' || name === 'bass') band[name](v, from, to, here); else { const n = pick(name, v, from, to, here); if (n.length) band[name](n); } }
        phrases.push(ac.startRendering().then((b) => tape.fold(b, origin)));
      };

      /* ------------------------------------------------ the form */

      // Before anything: three notes, far apart. You will hear them again.
      await strike('piano', midi('A4'), 1.667, .62); await strike('piano', midi('D5'), 5.556, .56); await strike('piano', midi('F#5'), 8.889, .66);

      sung(3, [['cello', 1]]); sung(4, [['horn', 1]]); sung(5, [['flute', 1]]); sung(7, [['whistle', 1]]); sung(9, [['clarinet', 1]]);
      // Standing back, one more joins at every bar line. Then everybody.
      sung(11, [['clarinet', .85, 0], ['cello', .85, 2], ['horn', .75, 4], ['flute', .72, 6], ['whistle', .8, 7], ['choir', .4, 4], ['bass', .5, 4]]);
      sung(12, [['clarinet', .8], ['cello', 1.35], ['horn', .92], ['flute', .84], ['whistle', .84], ['choir', .85], ['bass', .9]]);
      sung(13, [['cello', .46, 2], ['choir', .30, 1]], slow);

      await hit('piano', 1, .92);
      for (const [b, n] of [[0, 'D6'], [3, 'C#6'], [5, 'F#5']]) await strike('harp', midi(n), 2 * PHRASE + b * BEAT, .8);   // the rain begins as single drops
      await hit('harp', 2, 1, 2); await hit('celesta', 6, 1); await hit('glass', 8, .72); await hit('marimba', 10, .9);
      await hit('marimba', 11, .86); await hit('glass', 11, .75, 1); await hit('harp', 11, .7, 3); await hit('celesta', 11, .8, 5);
      await hit('marimba', 12, .8); await hit('glass', 12, .7); await hit('harp', 12, .86); await hit('celesta', 12, 1.05); await hit('piano', 12, 1.12);
      for (const n of pick('piano', .55, 0, 8, beatAt(12))) await strike('piano', n.m + 12, n.t + .004, n.v, { lift: beatAt(12)(Math.floor(n.e / 6) * 6 + 6) + .06, fall: .11 });
      await hit('piano', 13, .82, 0, 8, slow); await hit('glass', 13, .55, 1, 8, slow);
      const end = slow(48);
      for (const [n, dt, v] of [['D3', 0, .6], ['A3', .09, .5], ['D4', .18, .5], ['F#4', .27, .46], ['D5', .36, .62]]) await strike('piano', midi(n), end + dt, v);
      await strike('glass', midi('D4'), end + .1, .55); await strike('glass', midi('A4'), end + .5, .26);
      for (const [n, dt, v] of [['A5', 2.0, .34], ['D6', 2.62, .32], ['F#6', 3.3, .34]]) await strike('celesta', midi(n), end + dt, v);

      await world(tape, this.speed, strike, breathe);
      await Promise.all(phrases);

      // everything into one room, gently held together
      const ac = new Offline(2, tape.n, SR), dry = ac.createBuffer(2, tape.n, SR), wet = ac.createBuffer(1, tape.n, SR);
      dry.copyToChannel(tape.L, 0); dry.copyToChannel(tape.R, 1); wet.copyToChannel(tape.W, 0);
      const d = ac.createBufferSource(), w = ac.createBufferSource(), room = ac.createConvolver(), back = ac.createGain(), glue = ac.createDynamicsCompressor();
      d.buffer = dry; w.buffer = wet; room.buffer = hall(ac); back.gain.value = 1.5;
      glue.threshold.value = -16; glue.ratio.value = 2.2; glue.knee.value = 18; glue.attack.value = .016; glue.release.value = .28;
      d.connect(glue); w.connect(room); room.connect(back); back.connect(glue); glue.connect(ac.destination); d.start(0); w.start(0);
      const out = await ac.startRendering();
      const f0 = 190.5 * SR, f1 = (LENGTH + .6) * SR;                      // the last chord leaves the room
      for (let c = 0; c < 2; c++) { const x = out.getChannelData(c); for (let i = Math.floor(f0); i < x.length; i++) x[i] *= Math.max(0, 1 - (i - f0) / (f1 - f0)) ** 1.6; }
      let peak = 0; for (let c = 0; c < 2; c++) { const x = out.getChannelData(c); for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; } }
      this.trim = peak > 0 ? Math.min(3, .89 / peak) : 1;
      return out;
    }

    /* ---------------------------------------------------------------- playing it back */

    /** Must be called from a click or a key press the first time. */
    wake() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = this.muted ? 0 : 1; this.out.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    start(at) {
      this.stop(); if (!this.buffer || !this.ctx || at >= this.buffer.duration) return false;
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), now = this.ctx.currentTime + .03; s.buffer = this.buffer;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(this.trim, now + .04); s.connect(g); g.connect(this.out); s.start(now, Math.max(0, at));
      this.src = s; this.fader = g; this.zero = now - at; return true;
    }
    stop() {
      if (!this.src) return; const t = this.ctx.currentTime; this.fader.gain.cancelScheduledValues(t); this.fader.gain.setTargetAtTime(0, t, .03); try { this.src.stop(t + .2); } catch (_) { /* already over */ } this.src = null;
    }
    /** Film time according to the sound, which is the clock that must not stutter. */
    time() { if (!this.src) return null; const lag = this.ctx.outputLatency || this.ctx.baseLatency || 0; return Math.max(0, this.ctx.currentTime - this.zero - lag); }
    mute(m) { this.muted = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .05); }
  }

  root.Score = Score;
})(window);
