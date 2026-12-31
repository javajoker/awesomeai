/*
 * score.js: 6/8 lullaby in E-flat major (eighth = 0.4 s, bar = 2.4 s),
 * with felt piano, strings, choir, celesta/chimes, timpani, whale song and ocean bed curve.
 */
(function (root) {
  'use strict';

  const TL = (root.Tide && root.Tide.Timeline) || (typeof require !== 'undefined' ? require('./timeline.js') : null);
  const PT = (root.Tide && root.Tide.Particles) || (typeof require !== 'undefined' ? require('./particles.js') : null);

  const EIGHTH = TL ? TL.EIGHTH : 0.4;
  const BAR = TL ? TL.BAR : 2.4;

  const NOTE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4,
    F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9,
    'A#': 10, Bb: 10, B: 11
  };
  const n = (name) => {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
    return (Number(m[2]) + 1) * 12 + NOTE_MAP[m[1]];
  };

  const PENT = ['Eb5', 'G5', 'Bb5', 'C6', 'Eb6'].map(n);
  const PENT_WIDE = ['Eb4', 'G4', 'Bb4', 'C5', 'Eb5', 'G5', 'Bb5', 'C6', 'Eb6'].map(n);

  // Chords: arpeggio notes [root, 5th, octave, 10th, octave, 5th] + pad voicing
  const CHORDS = {
    Eb:     { arp: ['Eb2', 'Bb2', 'Eb3', 'G3',  'Eb3', 'Bb2'].map(n), pad: ['Eb3', 'G3', 'Bb3', 'Eb4'].map(n) },
    Cm7:    { arp: ['C2',  'G2',  'C3',  'Eb3', 'C3',  'G2'].map(n),  pad: ['C3', 'Eb3', 'G3', 'Bb3'].map(n) },
    Abmaj7: { arp: ['Ab1', 'Eb2', 'Ab2', 'C3',  'Ab2', 'Eb2'].map(n), pad: ['Ab3', 'C4', 'Eb4', 'G4'].map(n) },
    Bbsus:  { arp: ['Bb1', 'F2',  'Bb2', 'Eb3', 'D3',  'F2'].map(n),  pad: ['Bb3', 'Eb4', 'F4'].map(n) },
    EbG:    { arp: ['G1',  'D2',  'Eb3', 'Bb3', 'Eb3', 'D2'].map(n),  pad: ['G3', 'Bb3', 'Eb4'].map(n) },
    Ab:     { arp: ['Ab1', 'Eb2', 'Ab2', 'C3',  'Ab2', 'Eb2'].map(n), pad: ['Ab3', 'C4', 'Eb4'].map(n) },
    Fm7:    { arp: ['F1',  'C2',  'F2',  'Ab2', 'F2',  'C2'].map(n),  pad: ['F3', 'Ab3', 'C4', 'Eb4'].map(n) },
    Bb7sus: { arp: ['Bb1', 'F2',  'Ab2', 'Eb3', 'Ab2', 'F2'].map(n),  pad: ['Bb3', 'Eb4', 'F4', 'Ab4'].map(n) }
  };

  const PROG_A = ['Eb', 'Cm7', 'Abmaj7', 'Bbsus'];
  const PROG_B = ['EbG', 'Ab', 'Fm7', 'Bb7sus'];

  // 8-bar lullaby melody: [noteName, durInEighths]
  const MELODY = [
    [['Bb4', 3], ['G4', 2], ['Ab4', 1]],
    [['Bb4', 3], ['Eb5', 3]],
    [['C5', 3], ['Bb4', 2], ['Ab4', 1]],
    [['G4', 3], ['F4', 3]],
    [['G4', 2], ['Ab4', 1], ['Bb4', 3]],
    [['Eb5', 3], ['C5', 2], ['Ab4', 1]],
    [['C5', 3], ['Ab4', 2], ['F4', 1]],
    [['Ab4', 2], ['G4', 1], ['F4', 3]]
  ];

  const events = [];
  const push = (t, inst, midi, vel, dur) => events.push({ t, inst, midi, vel, dur });

  function addArp(bar, chordName, vel, octaveShift) {
    const t0 = bar * BAR;
    const notes = CHORDS[chordName].arp;
    const sh = octaveShift || 0;
    for (let i = 0; i < 6; i++) {
      push(t0 + i * EIGHTH, 'piano', notes[i] + sh, vel * (i === 0 ? 1.0 : i === 3 ? 0.85 : 0.72), 2.8);
    }
  }

  function addPad(bar, chordName, vel, inst, durBars) {
    const t0 = bar * BAR;
    const d = (durBars || 1) * BAR;
    CHORDS[chordName].pad.forEach((m) => push(t0, inst || 'pad', m, vel, d * 1.05));
  }

  function addMelody(startBar, barCount, inst, vel, octaveShift) {
    const sh = octaveShift || 0;
    for (let b = 0; b < barCount; b++) {
      const phrase = MELODY[b % 8];
      let e = 0;
      for (let i = 0; i < phrase.length; i++) {
        const [note, len] = phrase[i];
        push((startBar + b) * BAR + e * EIGHTH, inst, n(note) + sh, vel * (e === 0 ? 1.0 : 0.86), len * EIGHTH * 1.25);
        e += len;
      }
    }
  }

  /* ------------------------------------------------------------------ dawn */

  const dawnProg = [...PROG_A, ...PROG_B, ...PROG_A];
  for (let i = 0; i < 12; i++) {
    const bar = 2 + i;
    addArp(bar, dawnProg[i], 0.56 + (i / 12) * 0.14);
    if (bar >= 6) addPad(bar, dawnProg[i], 0.42, 'strings', 1);
  }
  // 40 chimes aligned EXACTLY with the 40 falling-star ripple touchdowns
  if (PT && PT.RIPPLES) {
    for (let i = 0; i < PT.RIPPLES.length; i++) {
      push(PT.RIPPLES[i].t, 'chime', PENT[i % PENT.length], 0.52 + (i % 3) * 0.08, 2.2);
    }
  }

  /* ------------------------------------------------------------------- day */

  const dayProg = [...PROG_A, ...PROG_B];
  for (let i = 0; i < 8; i++) {
    addArp(14 + i, dayProg[i], 0.72);
    addPad(14 + i, dayProg[i], 0.46, 'strings', 1);
  }
  addMelody(14, 8, 'piano', 0.82, 0);

  for (let i = 0; i < 4; i++) {
    addArp(22 + i, PROG_A[i], 0.74);
    addPad(22 + i, PROG_A[i], 0.52, 'strings', 1);
  }
  addMelody(22, 4, 'piano', 0.80, 0);
  addMelody(22, 4, 'strings', 0.62, -12);

  /* ------------------------------------------------------------------ dusk */

  for (let i = 0; i < 8; i++) {
    addArp(26 + i, dayProg[i], 0.68);
    addPad(26 + i, dayProg[i], 0.56, 'strings', 1);
  }
  addMelody(26, 8, 'strings', 0.74, -12);

  const duskSwell = [...PROG_B, ...PROG_A.slice(0, 2)];
  for (let i = 0; i < 6; i++) {
    const v = 0.65 + (i / 5) * 0.25;
    addArp(34 + i, duskSwell[i], v);
    addPad(34 + i, duskSwell[i], 0.62 + (i / 5) * 0.2, 'choir', 1);
  }
  addPad(40, 'Eb', 0.52, 'strings', 1.6);

  /* ------------------------------------------------------------ night hush */

  const hushNotes = ['Bb5', 'Eb5', 'G5', 'C6', 'Bb5', 'G5', 'Eb5', 'Bb5', 'G5', 'Eb5', 'C5'];
  for (let i = 0; i < 11; i++) {
    const bar = 41 + i;
    push(bar * BAR + EIGHTH * (i % 3), 'piano', n(hushNotes[i]), 0.38, 4.0);
  }
  push(41 * BAR, 'strings', n('Eb1'), 0.45, 26.5);
  push(41 * BAR, 'choir', n('Eb3'), 0.28, 26.5);
  push(41 * BAR, 'choir', n('Bb3'), 0.24, 26.5);

  /* ------------------------------------------------------------------ rise */

  const riseChords = ['Eb', 'Abmaj7', 'Bbsus'];
  for (let i = 0; i < 3; i++) {
    const bar = 52 + i;
    const ch = CHORDS[riseChords[i]].pad;
    const velBase = 0.42 + i * 0.16;
    for (let e = 0; e < 6; e++) {
      const m = ch[e % ch.length];
      push(bar * BAR + e * EIGHTH, 'strings', m, velBase + (e / 6) * 0.08, EIGHTH * 1.4);
    }
    addPad(bar, riseChords[i], 0.45 + i * 0.15, 'choir', 1);
  }
  // Low 50 Hz timpani swell on bar 54 downbeat (129.6 s)
  push(54 * BAR, 'timpani', 31, 0.92, 1.8);

  /* ----------------------------------------------------------------- spout */

  const spoutProg = [...PROG_A, ...PROG_B];
  for (let i = 0; i < 7; i++) {
    const bar = 55 + i;
    addArp(bar, spoutProg[i], 0.78, 0);
    addArp(bar, spoutProg[i], 0.42, 12);
    addPad(bar, spoutProg[i], 0.68, 'choir', 1);
  }
  addMelody(55, 7, 'strings', 0.86, 12);

  // Chime shower: 40 ascending pentatonic chimes every 0.18 s from 132.0
  for (let i = 0; i < 40; i++) {
    const t = 132.0 + i * 0.18;
    const note = PENT_WIDE[i % PENT_WIDE.length];
    push(t, 'chime', note, 0.34 + 0.28 * Math.sin((i / 39) * Math.PI), 2.4);
  }

  /* --------------------------------------------------------- aurora & dive */

  for (let i = 0; i < 7; i++) {
    const bar = 62 + i;
    addPad(bar, spoutProg[i], 0.44, 'strings', 1.2);
  }
  addMelody(62, 7, 'piano', 0.64, 0);

  /* ---------------------------------------------------------------- ending */

  addMelody(69, 4, 'celesta', 0.62, 12);
  const finalRoll = ['Eb2', 'Bb2', 'Eb3', 'G3', 'Bb3', 'Eb4', 'G4'].map(n);
  finalRoll.forEach((m, i) => {
    push(73 * BAR + i * 0.14, 'piano', m, 0.72 - i * 0.04, 6.0);
  });
  addPad(73, 'Eb', 0.44, 'strings', 4.3);
  // Single high chime Eb6 at 180 s (the kept star)
  push(180.0, 'chime', n('Eb6'), 0.66, 4.8);

  /* ------------------------------------------------------------ whale song */

  const whaleCalls = [
    { t: 106, freqs: [180, 145, 120], dur: 3.4, vel: 0.62 },
    { t: 111, freqs: [140, 210, 310], dur: 2.6, vel: 0.68 },
    { t: 117, freqs: [260, 340, 220], dur: 3.6, vel: 0.76 },
    { t: 121, freqs: [175, 290, 250], dur: 2.8, vel: 0.80 },
    { t: 127, freqs: [210, 360, 290], dur: 3.8, vel: 0.88 },
    { t: 134, freqs: [240, 390, 260], dur: 4.0, vel: 0.86 },
    { t: 141, freqs: [270, 220, 165], dur: 3.6, vel: 0.74 },
    { t: 147, freqs: [155, 280, 230], dur: 3.0, vel: 0.68 },
    { t: 152, freqs: [200, 160, 118], dur: 3.8, vel: 0.62 },
    { t: 158, freqs: [165, 130, 108], dur: 4.2, vel: 0.52 }
  ];
  for (const w of whaleCalls) {
    events.push({ t: w.t, inst: 'whale', freqs: w.freqs, vel: w.vel, dur: w.dur });
  }

  events.sort((a, b) => a.t - b.t || (a.inst < b.inst ? -1 : a.inst > b.inst ? 1 : 0));

  /* ------------------------------------------------------------- ocean bed */

  function oceanAt(t) {
    const sm = (a, b, x) => {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    const day = sm(24, 48, t) * (1 - sm(82, 102, t));
    const breach = Math.exp(-Math.pow((t - 129) / 7.5, 2));
    return {
      gain: 0.045 + 0.032 * day + 0.055 * breach,
      cutoff: 350 + 550 * day + 420 * breach
    };
  }

  const Score = { EIGHTH, BAR, PENT, CHORDS, MELODY, events, oceanAt };
  root.Tide = root.Tide || {};
  root.Tide.Score = Score;
  if (typeof module !== 'undefined') module.exports = Score;
})(typeof window !== 'undefined' ? window : globalThis);
