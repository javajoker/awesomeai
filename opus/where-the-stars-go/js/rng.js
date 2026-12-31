/*
 * rng.js: deterministic mulberry32 PRNG for Where the Stars Go in the Morning.
 */
(function (root) {
  'use strict';

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  root.Tide = root.Tide || {};
  root.Tide.rng = rng;
  if (typeof module !== 'undefined') module.exports = rng;
})(typeof window !== 'undefined' ? window : globalThis);
