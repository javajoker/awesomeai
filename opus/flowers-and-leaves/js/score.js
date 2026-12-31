/*
 * score.js: canon music in F major (3/4 at 90 BPM) plus loom sounds.
 * One sorted event list drives both Web Audio synthesis and warp string vibration.
 */
(function (root) {
  'use strict';

  const TL = (root.Loom && root.Loom.Timeline) || (typeof require !== 'undefined' ? require('./timeline.js') : null);
  const BEAT = TL ? TL.BEAT : 2 / 3;
  const BAR = TL ? TL.BAR : 2.0;

  const SCALE = [0, 2, 4, 5, 7, 9, 11]; // F major degrees
  const COURSES = 24;

  function courseMidi(g) {
    return 41 + 12 * Math.floor(g / 7) + SCALE[g % 7];
  }

  function midiToCourse(midi) {
    let m = Math.round(midi);
    while (m < 41) m += 12;
    while (m > courseMidi(COURSES - 1)) m -= 12;
    const rel = m - 41;
    const oct = Math.floor(rel / 12);
    const pc = rel % 12;
    const deg = SCALE.indexOf(pc);
    if (deg < 0) return 0;
    const g = oct * 7 + deg;
    return g < 0 ? 0 : g >= COURSES ? COURSES - 1 : g;
  }

  const NOTE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4,
    F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9,
    'A#': 10, Bb: 10, B: 11
  };

  function n(name) {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
    if (!m) throw new Error('Bad note: ' + name);
    return (Number(m[2]) + 1) * 12 + NOTE_MAP[m[1]];
  }

  const GROUND = ['F2', 'E2', 'D2', 'C2', 'Bb1', 'A1', 'Bb1', 'C2'].map(n);

  const VAR_A = ['A4', 'G4', 'F4', 'E4', 'D4', 'C4', 'D4', 'E4'].map(n);
  const VAR_B = [
    ['C5', 'A4', 'F4'], ['G4', 'C5', 'E5'], ['D5', 'A4', 'F4'], ['E4', 'A4', 'C5'],
    ['Bb4', 'D5', 'F5'], ['F5', 'C5', 'A4'], ['Bb4', 'C5', 'D5'], ['E5', 'D5', 'C5']
  ].map((bar) => bar.map(n));
  const VAR_C = [
    ['F5', 'E5', 'F5', 'C5', 'A4', 'C5'],
    ['E5', 'D5', 'E5', 'C5', 'G4', 'C5'],
    ['D5', 'C5', 'D5', 'A4', 'F4', 'A4'],
    ['C5', 'D5', 'C5', 'A4', 'E4', 'A4'],
    ['Bb4', 'C5', 'D5', 'F5', 'D5', 'Bb4'],
    ['A4', 'C5', 'F5', 'C5', 'A4', 'F4'],
    ['D5', 'C5', 'Bb4', 'D5', 'F5', 'D5'],
    ['E5', 'F5', 'G5', 'E5', 'C5', 'G4']
  ].map((bar) => bar.map(n));
  const VAR_D = [
    ['C5', 'F5', 'G5', 'A5'],
    ['G5', 'E5', 'D5', 'C5'],
    ['D5', 'F5', 'E5', 'D5'],
    ['C5', 'E5', 'D5', 'C5'],
    ['Bb4', 'C5', 'D5', 'F5'],
    ['A5', 'G5', 'F5', 'C5'],
    ['D5', 'C5', 'Bb4', 'D5'],
    ['E5', 'G5', 'F5', 'E5']
  ].map((bar) => bar.map(n));
  const RHYTHM_D = [1, 0.5, 0.5, 1];

  const events = [];
  function push(t, inst, midi, vel, dur, course) {
    events.push({
      t,
      inst,
      midi,
      vel,
      dur,
      course: course === undefined ? (midi == null ? null : midiToCourse(midi)) : course
    });
  }

  function velRamp(cycle, barIdx, base) {
    if (cycle !== 8) return base;
    if (barIdx < 4) return base;
    const f = 1 - ((barIdx - 4) / 4) * 0.45; // 1 -> ~0.55 across final 4 bars
    return base * f;
  }

  function playGround(t0, cycle, octaveShift, velBase) {
    for (let b = 0; b < 8; b++) {
      const m = GROUND[b] + (octaveShift || 0);
      push(t0 + b * BAR, 'cello', m, velRamp(cycle, b, velBase), BAR * 1.04);
    }
  }

  function playA(t0, cycle, inst, octaveShift, velBase) {
    for (let b = 0; b < 8; b++) {
      const m = VAR_A[b] + (octaveShift || 0);
      push(t0 + b * BAR, inst, m, velRamp(cycle, b, velBase), BAR * 1.02);
    }
  }

  function playB(t0, cycle, inst, octaveShift, velBase) {
    for (let b = 0; b < 8; b++) {
      for (let i = 0; i < 3; i++) {
        const m = VAR_B[b][i] + (octaveShift || 0);
        const t = t0 + b * BAR + i * BEAT;
        push(t, inst, m, velRamp(cycle, b, velBase * (i === 0 ? 1.0 : 0.85)), BEAT * (inst === 'harp' ? 2.6 : 1.3));
      }
    }
  }

  function playC(t0, cycle, inst, octaveShift, velBase) {
    for (let b = 0; b < 8; b++) {
      for (let i = 0; i < 6; i++) {
        const m = VAR_C[b][i] + (octaveShift || 0);
        const t = t0 + b * BAR + i * (BEAT * 0.5);
        push(t, inst, m, velRamp(cycle, b, velBase * (i === 0 ? 1.0 : i === 3 ? 0.86 : 0.78)), BEAT * (inst === 'harp' ? 1.8 : 1.2));
      }
    }
  }

  function playD(t0, cycle, inst, octaveShift, velBase) {
    for (let b = 0; b < 8; b++) {
      let beatAcc = 0;
      for (let i = 0; i < RHYTHM_D.length; i++) {
        const len = RHYTHM_D[i];
        const m = VAR_D[b][i] + (octaveShift || 0);
        const t = t0 + b * BAR + beatAcc * BEAT;
        push(t, inst, m, velRamp(cycle, b, velBase * (i === 0 ? 1.0 : 0.88)), len * BEAT * 1.15);
        beatAcc += len;
      }
    }
  }

  /* ------------------------------------------------------------------ intro */

  for (let g = 0; g < COURSES; g++) {
    const tg = TL ? TL.stringingTime(g) : 4 + g * BEAT;
    push(tg, 'harp', courseMidi(g), 0.78, 3.0, g);
  }
  // Warm entry pad F3 A3 C4 F4 over 20–25 s
  ['F3', 'A3', 'C4', 'F4'].map(n).forEach((m) => {
    push(20.0, 'pad', m, 0.72, 5.2);
  });

  /* ------------------------------------------------------------- canon c0–8 */

  for (let c = 0; c <= 8; c++) {
    const t0 = (12 + 8 * c) * BAR; // c0 = 24 s, c4 = 88 s, c8 = 152 s
    if (c === 0) {
      playGround(t0, c, 0, 0.78);
      playA(t0, c, 'strings', 0, 0.68);
    } else if (c === 1) {
      playGround(t0, c, 0, 0.82);
      playB(t0, c, 'harp', 0, 0.78);
      playA(t0, c, 'strings', 0, 0.68);
    } else if (c === 2) {
      playGround(t0, c, 0, 0.86);
      playC(t0, c, 'celesta', 0, 0.72);
      playB(t0, c, 'harp', 0, 0.76);
      playA(t0, c, 'strings', 0, 0.66);
    } else if (c === 3) {
      playGround(t0, c, 0, 0.90);
      playD(t0, c, 'solo', 0, 0.82);
      playC(t0, c, 'celesta', 0, 0.70);
      playB(t0, c, 'harp', 0, 0.76);
    } else if (c === 4) {
      // HUSH: b44–51 (88–104 s)
      playA(t0, c, 'celesta', 12, 0.62);
      push(t0, 'pad', n('F3'), 0.65, 16.2);
      push(t0, 'pad', n('C4'), 0.58, 16.2);
    } else if (c === 5) {
      playGround(t0, c, 0, 0.88);
      playA(t0, c, 'strings', 12, 0.66);
      playB(t0, c, 'harp', 0, 0.76);
      playC(t0, c, 'celesta', 0, 0.68);
    } else if (c === 6) {
      playGround(t0, c, 0, 0.92);
      playGround(t0, c, 12, 0.55);
      playD(t0, c, 'solo', 0, 0.86);
      playC(t0, c, 'celesta', 0, 0.70);
      playB(t0, c, 'harp', 0, 0.74);
      playA(t0, c, 'strings', -12, 0.62);
    } else if (c === 7) {
      playGround(t0, c, 0, 0.95);
      playGround(t0, c, 12, 0.60);
      playD(t0, c, 'solo', 0, 0.88);
      playC(t0, c, 'harp', 0, 0.74);
      playB(t0, c, 'celesta', 12, 0.66);
      playA(t0, c, 'strings', 0, 0.70);
    } else if (c === 8) {
      playGround(t0, c, 0, 0.80);
      playD(t0, c, 'solo', 0, 0.74);
      playA(t0, c, 'strings', 12, 0.62);
      playC(t0, c, 'celesta', 0, 0.60);
    }
  }

  /* ------------------------------------------------------------------- coda */

  const rollNotes = ['F2', 'C3', 'F3', 'A3', 'C4', 'F4', 'A4', 'C5'].map(n);
  rollNotes.forEach((m, i) => {
    push(168.0 + (i / (rollNotes.length - 1)) * 1.2, 'harp', m, 0.84 - i * 0.03, 4.0);
  });
  ['F3', 'A3', 'C4', 'F4'].map(n).forEach((m) => {
    push(168.0, 'strings', m, 0.62, 9.6);
  });
  // Final solitary low F2 pluck rings softly to the end
  push(178.0, 'harp', n('F2'), 0.88, 7.6, 0);

  /* ------------------------------------------------------------ loom sounds */

  if (TL && TL.PICKS) {
    for (let i = 0; i < TL.PICKS.length; i++) {
      const p = TL.PICKS[i];
      const hush = p.tk >= 88 && p.tk < 104;
      const vScale = hush ? 0.35 : 1.0;
      push(p.t0, 'swish', null, 0.55 * vScale, p.tk - p.t0, null);
      push(p.tk, 'beat', null, (p.index % 2 === 0 ? 0.72 : 0.62) * vScale, 0.08, null);
    }
  }

  events.sort((a, b) => a.t - b.t || (a.inst < b.inst ? -1 : a.inst > b.inst ? 1 : 0));

  /* ------------------------------------------------- per-course energy lookup */

  const courseOnsets = Array.from({ length: COURSES }, () => []);
  const courseVels = Array.from({ length: COURSES }, () => []);
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.course == null || e.course < 0 || e.course >= COURSES) continue;
    courseOnsets[e.course].push(e.t);
    courseVels[e.course].push(e.vel);
  }

  function lowerBound(arr, x) {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function energyAt(t, out24) {
    const out = out24 || new Float32Array(COURSES);
    const startT = t - 2.5;
    for (let g = 0; g < COURSES; g++) {
      const on = courseOnsets[g];
      const vs = courseVels[g];
      let e = 0;
      for (let i = lowerBound(on, startT); i < on.length; i++) {
        const ot = on[i];
        if (ot > t) break;
        e += vs[i] * Math.exp(-(t - ot) / 0.6);
      }
      out[g] = e > 1.5 ? 1.5 : e;
    }
    return out;
  }

  const Score = {
    SCALE, COURSES, GROUND, VAR_A, VAR_B, VAR_C, VAR_D, RHYTHM_D,
    courseMidi, midiToCourse, events, energyAt
  };
  root.Loom = root.Loom || {};
  root.Loom.Score = Score;
  if (typeof module !== 'undefined') module.exports = Score;
})(typeof window !== 'undefined' ? window : globalThis);
