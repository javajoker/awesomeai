/*
 * world.js — Zero-GC living environmental simulation & instanced sprite filler
 * for "The Passing Light" (Carbon · Plate I).
 *
 * SPRITE_STRIDE = 12 → [x, y, z, w, h, angle, kind, r, g, b, alpha, aux]
 *   kind 0: Curved tapered grass / shoreline reed (aux = wind bend curvature)
 *   kind 1: Organic overarching tree branch / twig segment
 *   kind 2: Translucent sakura petal / autumn maple leaf (aux = bokeh 0..1)
 *   kind 3: Golden seed-silk / warm firefly ember / falling snowflake (aux = bokeh)
 *   kind 4: Slanted summer rain streak (silver → gold during komorebi sunbreak)
 *   kind 5: Gliding crane / swallow silhouette (aux = wing flap phase)
 *   kind 6: Floating paper river-lantern (aux = candle flicker)
 */
(function (root) {
  'use strict';

  const PL = (root.PassingLight = root.PassingLight || {});

  const MAX_SPRITES = 3000;
  const SPRITE_STRIDE = 12;
  const MAX_RIPPLES = 16;
  const MAX_LANTERNS = 12;

  const WATER_Y = -0.38;

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  function World() {
    this.spriteData = new Float32Array(MAX_SPRITES * SPRITE_STRIDE);
    this.ripplesFlat = new Float32Array(MAX_RIPPLES * 4);
    this.lanternsFlat = new Float32Array(MAX_LANTERNS * 4);

    this.ripples = [];
    for (let i = 0; i < MAX_RIPPLES; i++) {
      this.ripples.push({ x: 0, z: -5, age: 99, strength: 0 });
    }
    this.rippleCursor = 0;
    this.rainSpawnAccum = 0;
    this.petalRippleAccum = 0;

    // Seeded interactive user-launched lanterns
    this.userLanterns = [];
    this.lastTime = 0;

    // Precompute deterministic grass/meadow field (~920 curved golden stalks)
    this.grass = [];
    for (let i = 0; i < 920; i++) {
      const rx = hash(i * 1.13 + 0.5);
      const rz = hash(i * 2.37 + 1.1);
      const z = -1.2 - rz * 3.9;
      const spread = 1.65 + (-z) * 1.05;
      const x = (rx * 2 - 1) * spread;
      const hillY = -0.44 - Math.pow(Math.max(0, (-z - 1.2) / 3.9), 1.4) * 0.24 - Math.pow(Math.abs(x) / 6.5, 2.0) * 0.08;
      this.grass.push({
        x,
        y: hillY,
        z,
        h: 0.28 + hash(i * 3.7) * 0.34,
        w: 0.022 + hash(i * 5.3) * 0.024,
        phase: hash(i * 7.1) * Math.PI * 2,
        tone: hash(i * 11.3),
        seed: i * 1.91
      });
    }

    // Shoreline dark reeds framing Acts I & III
    this.reeds = [];
    for (let i = 0; i < 86; i++) {
      const leftSide = i < 48;
      const rx = hash(i * 4.13 + 12.1);
      const z = -1.8 - hash(i * 3.31 + 2.5) * 2.6;
      const x = leftSide ? (-1.25 - rx * 1.95) : (1.35 + rx * 1.95);
      this.reeds.push({
        x,
        y: WATER_Y - 0.04,
        z,
        h: 0.52 + hash(i * 8.1) * 0.55,
        w: 0.026 + hash(i * 2.9) * 0.022,
        phase: hash(i * 6.7) * Math.PI * 2,
        lean: leftSide ? 0.14 : -0.14
      });
    }

    // Overarching organic boughs lowered gracefully to frame 2.39:1 Scope shots!
    this.cherryBough = this._makeBough(-2.65, 0.90, -2.9, 1, 0.98, 21);
    this.mapleBough = this._makeBough(2.70, 0.92, -2.85, -1, 1.02, 57);

    // Floating river lanterns (8 natural poetic drift lanterns)
    this.baseLanterns = [];
    for (let i = 0; i < 8; i++) {
      this.baseLanterns.push({
        x0: (hash(i * 5.7 + 3.1) - 0.5) * 3.8,
        z0: -2.2 - hash(i * 9.3 + 1.4) * 5.8,
        speedX: (hash(i * 3.1) - 0.45) * 0.09,
        speedZ: -0.06 - hash(i * 4.7) * 0.08,
        scale: 0.13 + hash(i * 7.9) * 0.08,
        phase: hash(i * 2.3) * Math.PI * 2,
        hue: hash(i * 6.1)
      });
    }

    // Petals, rain streaks, seed silk, snowflakes
    this.petals = [];
    for (let i = 0; i < 160; i++) {
      this.petals.push({
        x: hash(i * 2.1 + 1),
        y: hash(i * 3.7 + 2),
        z: hash(i * 5.3 + 3),
        speed: 0.055 + hash(i * 7.1) * 0.065,
        sway: 0.6 + hash(i * 11.7) * 1.1,
        size: 0.036 + hash(i * 13.1) * 0.044,
        rot: hash(i * 17.3) * Math.PI * 2,
        bokeh: hash(i * 19.9)
      });
    }

    this.rain = [];
    for (let i = 0; i < 280; i++) {
      this.rain.push({
        x: hash(i * 1.7 + 5),
        y: hash(i * 2.9 + 8),
        z: hash(i * 4.3 + 11),
        speed: 1.55 + hash(i * 6.7) * 0.75,
        len: 0.18 + hash(i * 8.3) * 0.22,
        alpha: 0.22 + hash(i * 9.7) * 0.35
      });
    }

    this.snow = [];
    for (let i = 0; i < 210; i++) {
      this.snow.push({
        x: hash(i * 3.1 + 9),
        y: hash(i * 4.7 + 2),
        z: hash(i * 6.3 + 4),
        speed: 0.065 + hash(i * 7.9) * 0.085,
        sway: 0.4 + hash(i * 12.1) * 0.8,
        size: 0.022 + hash(i * 14.3) * 0.055,
        bokeh: Math.pow(hash(i * 16.9), 1.6)
      });
    }
  }

  World.prototype._makeBough = function (sx, sy, z, dirX, scale, seedBase) {
    const segs = [];
    const blossoms = [];
    let x = sx, y = sy;
    let ang = dirX > 0 ? -0.34 : Math.PI + 0.34;
    const count = 11;
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const len = (0.34 - f * 0.09) * scale;
      const thick = (0.115 * (1 - f * 0.76)) * scale;
      ang += (hash(seedBase + i * 2.3) - 0.48) * 0.22 + (dirX > 0 ? 0.03 : -0.03);
      const nx = x + Math.cos(ang) * len;
      const ny = y + Math.sin(ang) * len;
      segs.push({ x: (x + nx) * 0.5, y: (y + ny) * 0.5, z, w: len * 1.12, h: thick, angle: ang });

      // Twiglets & blossom/leaf clusters
      if (i >= 2) {
        const subDir = (i % 2 === 0 ? 1 : -1);
        const sa = ang + subDir * (0.45 + hash(seedBase + i * 4.1) * 0.35);
        const sl = len * 0.72;
        const tx = nx + Math.cos(sa) * sl * 0.5;
        const ty = ny + Math.sin(sa) * sl * 0.5;
        segs.push({ x: tx, y: ty, z: z + 0.02, w: sl, h: thick * 0.56, angle: sa });

        const ex = nx + Math.cos(sa) * sl;
        const ey = ny + Math.sin(sa) * sl;
        const cluster = 5 + (i % 4);
        for (let b = 0; b < cluster; b++) {
          const ba = hash(seedBase + i * 19 + b * 3.1) * Math.PI * 2;
          const br = hash(seedBase + i * 23 + b * 5.7) * 0.19;
          blossoms.push({
            x: ex + Math.cos(ba) * br,
            y: ey + Math.sin(ba) * br,
            z: z + 0.05 + (hash(seedBase + i * 31 + b) - 0.5) * 0.1,
            size: (0.048 + hash(seedBase + i * 41 + b) * 0.046) * scale,
            angle: ba,
            phase: hash(seedBase + i * 47 + b) * Math.PI * 2
          });
        }
      }
      x = nx;
      y = ny;
    }
    return { segs, blossoms };
  };

  World.prototype.addRipple = function (wx, wz, strength) {
    const r = this.ripples[this.rippleCursor];
    r.x = wx;
    r.z = wz;
    r.age = 0;
    r.strength = strength;
    this.rippleCursor = (this.rippleCursor + 1) % MAX_RIPPLES;
  };

  World.prototype.spawnInteraction = function (normX, normY, isClick, activeAct, animTime) {
    // Project pointer roughly onto water plane z = -2.2..-8.5 when pointing below horizon
    const wx = normX * 3.6;
    const wz = lerp(-1.8, -8.5, clamp((-normY + 0.05) * 1.15, 0, 1));
    if (normY < 0.05 || isClick) {
      this.addRipple(wx, wz, isClick ? 1.0 : 0.42);
    }
    if (isClick && (activeAct === 3 || activeAct === 4)) {
      if (this.userLanterns.length >= 4) this.userLanterns.shift();
      this.userLanterns.push({
        x: clamp(wx, -3.2, 3.2),
        z: clamp(wz, -7.2, -1.7),
        bornAt: animTime,
        hue: hash(animTime * 13.7),
        phase: animTime
      });
    }
  };

  World.prototype._writeSprite = function (count, x, y, z, w, h, angle, kind, r, g, b, alpha, aux) {
    if (count >= MAX_SPRITES || alpha <= 0.005) return count;
    const o = count * SPRITE_STRIDE;
    const d = this.spriteData;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = w;
    d[o + 4] = h;
    d[o + 5] = angle;
    d[o + 6] = kind;
    d[o + 7] = r;
    d[o + 8] = g;
    d[o + 9] = b;
    d[o + 10] = alpha;
    d[o + 11] = aux;
    return count + 1;
  };

  World.prototype.update = function (opts) {
    const dt = clamp(opts.dt || 0.016, 0, 0.1);
    const t = opts.time || 0;
    const anim = opts.animTime || t;
    const acts = opts.acts; // Float32Array(5)
    const breeze = clamp(opts.breeze !== undefined ? opts.breeze : 0.5, 0.05, 1.0);
    const calm = !!opts.calm;
    const motion = calm ? 0.18 : 1.0;
    const pX = opts.pointerX || 0;
    const sunbreak = opts.sunbreak || 0; // 0..1 during Act III golden break

    // Advance active water ripples
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = this.ripples[i];
      rp.age += dt * (calm ? 0.45 : 1.0);
      if (rp.age > 5.5) rp.strength = 0;
    }

    // Automatic ambient ripples (raindrops in Act III, gentle blossom drops in Act I)
    if (acts[2] > 0.15) {
      this.rainSpawnAccum += dt * acts[2] * (calm ? 1.4 : 4.2);
      while (this.rainSpawnAccum >= 1.0) {
        this.rainSpawnAccum -= 1.0;
        const rx = (Math.random() - 0.5) * 6.8;
        const rz = -1.6 - Math.random() * 6.2;
        this.addRipple(rx, rz, 0.58 * acts[2]);
      }
    }
    if (acts[0] > 0.2) {
      this.petalRippleAccum += dt * acts[0] * (calm ? 0.25 : 0.75);
      while (this.petalRippleAccum >= 1.0) {
        this.petalRippleAccum -= 1.0;
        this.addRipple((Math.random() - 0.5) * 5.2, -2.0 - Math.random() * 5.2, 0.34 * acts[0]);
      }
    }

    // Pack ripples uniform
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const o = i * 4;
      this.ripplesFlat[o] = this.ripples[i].x;
      this.ripplesFlat[o + 1] = this.ripples[i].z;
      this.ripplesFlat[o + 2] = this.ripples[i].age;
      this.ripplesFlat[o + 3] = this.ripples[i].strength;
    }

    let n = 0;
    let lanternCount = 0;
    this.lanternsFlat.fill(0);

    // ------------------------------------------------------------------
    // Act I: Dawn Mist & Fallen Blossoms
    // ------------------------------------------------------------------
    const a0 = acts[0];
    if (a0 > 0.01) {
      // Dark silhouetted cherry bough framing upper-left corner
      for (const sg of this.cherryBough.segs) {
        n = this._writeSprite(n, sg.x, sg.y, sg.z, sg.w, sg.h, sg.angle, 1, 0.045, 0.032, 0.038, a0 * 0.96, 0.35);
      }
      for (const bl of this.cherryBough.blossoms) {
        const sway = Math.sin(anim * 0.9 * motion + bl.phase) * 0.025 * breeze;
        n = this._writeSprite(n, bl.x + sway, bl.y + sway * 0.3, bl.z, bl.size, bl.size, bl.angle, 2, 0.98, 0.78, 0.79, a0 * 0.90, 0.15);
      }

      // Gently drifting blush petals catching dawn gold
      for (let i = 0; i < 68; i++) {
        const pt = this.petals[i];
        const age = (anim * pt.speed * motion + pt.y * 5.0) % 1.0;
        const px = -2.8 + (pt.x * 5.8 + age * (1.8 + breeze * 2.2) + Math.sin(anim * pt.sway * motion + i) * 0.25) % 6.2;
        const py = 1.65 - age * 2.15 + Math.cos(anim * pt.sway * 0.8 * motion + i) * 0.06;
        const pz = -1.6 - pt.z * 3.8;
        const glowMix = 0.5 + 0.5 * Math.sin(anim * 1.4 + i);
        n = this._writeSprite(
          n, px, py, pz, pt.size, pt.size * 0.85,
          pt.rot + anim * 0.9 * motion, 2,
          lerp(0.95, 1.0, glowMix), lerp(0.74, 0.88, glowMix), lerp(0.76, 0.86, glowMix),
          a0 * 0.88 * Math.sin(age * Math.PI), pt.bokeh * 0.65
        );
      }

      // Distant V-flight of cranes gliding serenely across the misty horizon
      const craneBaseX = -3.8 + ((anim * 0.16 * motion) % 8.4);
      for (let c = 0; c < 5; c++) {
        const ox = -Math.abs(c - 2) * 0.42 - (c % 2) * 0.12;
        const oy = 0.62 + (c - 2) * 0.09 + Math.sin(anim * 0.4 + c) * 0.04;
        const flap = Math.sin(anim * 2.4 * motion + c * 1.1);
        n = this._writeSprite(n, craneBaseX + ox, oy, -7.2, 0.26, 0.11, 0, 5, 0.10, 0.09, 0.11, a0 * 0.78, flap);
      }
    }

    // ------------------------------------------------------------------
    // Shoreline Reeds (Acts I & III)
    // ------------------------------------------------------------------
    const reedVis = clamp(acts[0] * 0.9 + acts[2] * 0.85, 0, 1);
    if (reedVis > 0.01) {
      const darkR = lerp(0.03, 0.02, acts[2]);
      const darkG = lerp(0.032, 0.048, acts[2]);
      const darkB = lerp(0.038, 0.042, acts[2]);
      for (const rd of this.reeds) {
        const gust = Math.sin(anim * 1.1 * motion + rd.x * 0.8 + rd.phase) * (0.14 + breeze * 0.22);
        const push = Math.exp(-Math.pow((rd.x - pX * 2.5) * 0.9, 2)) * pX * 0.22;
        n = this._writeSprite(n, rd.x, rd.y, rd.z, rd.w, rd.h, rd.lean + gust + push, 0, darkR, darkG, darkB, reedVis * 0.92, (gust + rd.lean) * 0.85);
      }
    }

    // ------------------------------------------------------------------
    // Act II: Wind Made Visible — Backlit Golden Meadow & Seed Silk
    // ------------------------------------------------------------------
    const a1 = acts[1];
    if (a1 > 0.01) {
      for (const g of this.grass) {
        // Rolling travelling wind gust sweeping left → right across the meadow!
        const gustWave = Math.sin(g.x * 0.72 - anim * (1.25 + breeze * 1.15) * motion + g.z * 0.45);
        const secondGust = Math.sin(g.x * 1.45 - anim * 2.1 * motion + g.phase) * 0.3;
        const bend = (0.18 + breeze * 0.42) + (gustWave * 0.28 + secondGust * 0.14) * breeze;
        const push = Math.exp(-Math.pow((g.x - pX * 3.0) * 1.1, 2)) * 0.35;

        // Warm backlit amber core / gold rim tips
        const tipGlow = clamp(0.45 + 0.55 * gustWave, 0, 1);
        const r = lerp(0.14, 0.96, g.tone * 0.55 + tipGlow * 0.35);
        const gr = lerp(0.10, 0.68, g.tone * 0.5 + tipGlow * 0.32);
        const b = lerp(0.03, 0.20, g.tone * 0.4 + tipGlow * 0.2);
        n = this._writeSprite(n, g.x, g.y, g.z, g.w * 2.25, g.h * 1.15, bend * 0.48 + push * 0.25, 0, r, gr, b, a1 * 0.96, bend * 0.95);
      }

      // Luminous golden seed-silk drifting upward in warm thermals
      for (let i = 0; i < 65; i++) {
        const pt = this.petals[i + 70];
        const age = (anim * pt.speed * 0.9 * motion + pt.y * 3.0) % 1.0;
        const px = -3.4 + ((pt.x * 6.8 + anim * (0.35 + breeze * 0.55) * motion) % 6.8);
        const py = -0.35 + age * 2.1 + Math.sin(anim * 1.3 * motion + i) * 0.14;
        const pz = -1.3 - pt.z * 3.6;
        n = this._writeSprite(n, px, py, pz, pt.size * 0.95, pt.size * 0.95, 0, 3, 1.0, 0.86, 0.52, a1 * 0.72 * Math.sin(age * Math.PI), 0.35 + pt.bokeh * 0.5);
      }

      // Distant banking swallows
      for (let c = 0; c < 4; c++) {
        const sx = -2.8 + ((anim * (0.32 + c * 0.04) * motion + c * 1.7) % 6.4);
        const sy = 0.78 + Math.sin(anim * 0.7 + c * 1.4) * 0.22;
        n = this._writeSprite(n, sx, sy, -5.8 - c * 0.5, 0.18, 0.08, -0.08, 5, 0.14, 0.10, 0.07, a1 * 0.72, Math.sin(anim * 5.2 * motion + c * 2.1));
      }
    }

    // ------------------------------------------------------------------
    // Act III: Sunshower on Jade Water (Silver → Golden Rain)
    // ------------------------------------------------------------------
    const a2 = acts[2];
    if (a2 > 0.01) {
      const goldMix = sunbreak;
      const rr = lerp(0.76, 1.0, goldMix);
      const rg = lerp(0.92, 0.88, goldMix);
      const rb = lerp(0.90, 0.54, goldMix);
      const rainCount = Math.floor(this.rain.length * (0.45 + 0.55 * breeze));
      for (let i = 0; i < rainCount; i++) {
        const rn = this.rain[i];
        const age = (anim * rn.speed * motion + rn.y * 2.0) % 1.0;
        const px = -3.8 + ((rn.x * 7.6 - age * 0.85) % 7.6 + 7.6) % 7.6;
        const py = 2.05 - age * 2.65;
        const pz = -1.3 - rn.z * 4.2;
        n = this._writeSprite(n, px, py, pz, 0.014, rn.len * (0.8 + 0.4 * breeze), -0.14, 4, rr, rg, rb, a2 * rn.alpha * (0.75 + 0.35 * goldMix), goldMix);
      }
    }

    // ------------------------------------------------------------------
    // Act IV: Lanterns at Dusk & Autumn Maple Bough
    // ------------------------------------------------------------------
    const a3 = acts[3];
    if (a3 > 0.01 || this.userLanterns.length > 0) {
      if (a3 > 0.01) {
        // Dark autumn maple bough framing upper-right
        for (const sg of this.mapleBough.segs) {
          n = this._writeSprite(n, sg.x, sg.y, sg.z, sg.w, sg.h, sg.angle, 1, 0.04, 0.025, 0.028, a3 * 0.96, 0.5);
        }
        for (const bl of this.mapleBough.blossoms) {
          const sway = Math.sin(anim * 0.85 * motion + bl.phase) * 0.025;
          n = this._writeSprite(n, bl.x + sway, bl.y, bl.z, bl.size * 1.15, bl.size * 1.15, bl.angle, 2, 0.88, 0.28, 0.14, a3 * 0.90, 0.2);
        }

        // Falling autumn maple leaves
        for (let i = 0; i < 40; i++) {
          const pt = this.petals[i];
          const age = (anim * pt.speed * 0.72 * motion + pt.y * 4.0) % 1.0;
          const px = 2.8 - ((pt.x * 5.6 + age * 2.2) % 6.0);
          const py = 1.6 - age * 2.05;
          const pz = -1.7 - pt.z * 3.5;
          n = this._writeSprite(n, px, py, pz, pt.size * 1.25, pt.size * 1.1, pt.rot + anim * 1.1 * motion, 2, 0.94, 0.36, 0.15, a3 * 0.82 * Math.sin(age * Math.PI), pt.bokeh * 0.5);
        }

        // Rising warm firefly / dusk embers
        for (let i = 0; i < 28; i++) {
          const pt = this.petals[i + 120];
          const fx = (pt.x - 0.5) * 5.2 + Math.sin(anim * 0.7 * motion + i) * 0.35;
          const fy = -0.25 + pt.y * 1.55 + Math.cos(anim * 0.9 * motion + i * 2) * 0.18;
          const fz = -1.8 - pt.z * 3.4;
          const flick = Math.pow(0.5 + 0.5 * Math.sin(anim * 2.4 + i * 3.1), 2.0);
          n = this._writeSprite(n, fx, fy, fz, 0.042, 0.042, 0, 3, 1.0, 0.72, 0.26, a3 * flick * 0.95, 0.18);
        }

        // Natural floating paper river lanterns
        for (const bl of this.baseLanterns) {
          const drift = (anim * 0.28 * motion) % 12.0;
          const lx = bl.x0 + Math.sin(anim * 0.22 + bl.phase) * 0.28 + drift * bl.speedX;
          const lz = -2.0 - ((-bl.z0 - 2.0 + drift * 0.28) % 6.8);
          const flicker = 0.86 + 0.14 * Math.sin(anim * 6.4 + bl.phase) * Math.cos(anim * 3.1 + bl.hue * 10);
          n = this._writeSprite(n, lx, WATER_Y + bl.scale * 0.44, lz, bl.scale * 0.95, bl.scale * 1.15, 0, 6, 1.0, 0.62, 0.22, a3 * 0.98, flicker);
          if (lanternCount < MAX_LANTERNS) {
            const o = lanternCount * 4;
            this.lanternsFlat[o] = lx;
            this.lanternsFlat[o + 1] = lz;
            this.lanternsFlat[o + 2] = a3 * flicker;
            this.lanternsFlat[o + 3] = bl.hue;
            lanternCount++;
          }
        }
      }

      // User-launched glowing river lanterns (persisting gracefully in Acts IV & V)
      const ulVis = clamp(acts[3] + acts[4], 0, 1);
      if (ulVis > 0.02) {
        for (const ul of this.userLanterns) {
          const age = Math.max(0, anim - ul.bornAt);
          const lz = ul.z - age * 0.08 * motion;
          const lx = ul.x + Math.sin(age * 0.45 + ul.phase) * 0.14;
          const flicker = 0.88 + 0.12 * Math.sin(anim * 5.8 + ul.phase);
          n = this._writeSprite(n, lx, WATER_Y + 0.08, lz, 0.18, 0.22, 0, 6, 1.0, 0.68, 0.26, ulVis * 0.99, flicker);
          if (lanternCount < MAX_LANTERNS) {
            const o = lanternCount * 4;
            this.lanternsFlat[o] = lx;
            this.lanternsFlat[o + 1] = lz;
            this.lanternsFlat[o + 2] = ulVis * flicker * 1.25;
            this.lanternsFlat[o + 3] = ul.hue;
            lanternCount++;
          }
        }
      }
    }

    // ------------------------------------------------------------------
    // Act V: Snow & The Starry Mirror (Bokeh Snowfall)
    // ------------------------------------------------------------------
    const a4 = acts[4];
    if (a4 > 0.01) {
      const snowCount = Math.floor(this.snow.length * (0.45 + 0.55 * breeze));
      for (let i = 0; i < snowCount; i++) {
        const sn = this.snow[i];
        const age = (anim * sn.speed * motion + sn.y * 3.0) % 1.0;
        const sx = -3.8 + ((sn.x * 7.6 + Math.sin(anim * sn.sway * motion + i) * 0.35 + age * 0.5 * breeze) % 7.6);
        const sy = 1.95 - age * 2.6;
        const sz = -1.1 - sn.z * 4.5;
        const szScale = sn.size * (1.0 + sn.bokeh * 1.4);
        n = this._writeSprite(
          n, sx, sy, sz, szScale, szScale, 0, 3,
          0.90, 0.95, 1.0,
          a4 * (0.36 + 0.52 * (1 - sn.bokeh)) * Math.sin(age * Math.PI),
          0.25 + sn.bokeh * 0.68
        );
      }
    }

    return {
      spriteCount: n,
      lanternCount
    };
  };

  PL.World = World;
})(window);
