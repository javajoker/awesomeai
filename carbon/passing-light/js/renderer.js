/*
 * renderer.js — Multi-pass HDR Painterly WebGL2 Engine for "The Passing Light" (Carbon · Plate I).
 *
 *   Pass 1 (LANDSCAPE_FS): Rayleigh/Mie atmospheric sky, volumetric FBM clouds,
 *     crepuscular god-rays, Song-dynasty 4-layer misty mountain silhouettes,
 *     jittered circular Milky Way & aurora, living Fresnel mirror water with
 *     16 real-time ripples + 12 wave-distorted lantern reflection pillars.
 *   Pass 2 (SPRITE_VS/FS): Premultiplied-alpha + HDR emissive instanced SDF sprites
 *     (curved grass/reeds, organic boughs, petals/leaves, rain, bokeh snow, birds, lanterns).
 *   Pass 3 (BLOOM_FS + GRADE_FS): Half-res anamorphic halation bloom + perceptual
 *     filmic grading, vignette, subtle 35mm grain, and anti-banding dither.
 */
(function (root) {
  'use strict';

  const PL = (root.PassingLight = root.PassingLight || {});
  const { MAX_SPRITES, SPRITE_STRIDE, MAX_RIPPLES, MAX_LANTERNS } = {
    MAX_SPRITES: 3000,
    SPRITE_STRIDE: 12,
    MAX_RIPPLES: 16,
    MAX_LANTERNS: 12
  };

  const QUAD_VS = `#version 300 es
  layout(location = 0) in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const LANDSCAPE_FS = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outColor;

  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_anim;
  uniform float u_acts[5];
  uniform vec3 u_sunDir;
  uniform float u_breeze;
  uniform float u_sunbreak;
  uniform float u_dawnReturn;
  uniform vec2 u_pointer;
  uniform vec4 u_ripples[16];
  uniform vec4 u_lanterns[12];
  uniform int u_lanternCount;
  uniform float u_hdrScale;
  uniform float u_calm;

  const float PI = 3.14159265359;
  const float WATER_Y = -0.38;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = m * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = m * p * 2.05 + vec2(3.1, 5.7);
      a *= 0.5;
    }
    return v;
  }

  // Smooth jittered circular sub-pixel stars (zero blocky grid squares)
  float starLayer(vec2 p, float scale, float seed, float t) {
    vec2 sp = p * scale;
    vec2 id = floor(sp);
    vec2 gv = fract(sp) - 0.5;
    float rnd = hash21(id + seed);
    if (rnd < 0.84) return 0.0;
    vec2 off = vec2(hash21(id + seed + 17.3), hash21(id + seed + 43.1)) - 0.5;
    float d = length(gv - off * 0.7);
    float twinkle = 0.72 + 0.28 * sin(t * (0.8 + rnd * 1.4) + rnd * 60.0);
    float core = exp(-d * d * 260.0);
    float halo = exp(-d * 18.0) * 0.14;
    return (core + halo) * twinkle * smoothstep(0.84, 1.0, rnd);
  }

  float hgPhase(float mu, float g) {
    float g2 = g * g;
    return (1.0 - g2) / max(0.001, pow(1.0 + g2 - 2.0 * g * mu, 1.5));
  }

  // Weighted palette helpers across the 5 acts
  vec3 blend5(vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4) {
    return c0 * u_acts[0] + c1 * u_acts[1] + c2 * u_acts[2] + c3 * u_acts[3] + c4 * u_acts[4];
  }

  // Sky radiance along direction rd (used for both sky and mirror water reflection!)
  vec3 evalSky(vec3 rd, float t, bool includeDetail) {
    float h = clamp(rd.y, 0.0, 1.0);
    float hPow = pow(1.0 - h, 2.35);

    // True linear-light zenith colors (deep Turner / Song-dynasty pigments after ACES + 1/2.2 gamma!)
    vec3 z0 = vec3(0.032, 0.068, 0.115);  // Dawn celadon-blue
    vec3 z1 = vec3(0.014, 0.055, 0.185);  // Golden hour deep cerulean
    vec3 z2 = mix(vec3(0.008, 0.022, 0.030), vec3(0.016, 0.052, 0.064), u_sunbreak); // Moody storm jade
    vec3 z3 = vec3(0.004, 0.008, 0.040);  // Deep Prussian twilight
    vec3 z4 = vec3(0.0012, 0.0024, 0.011); // Cosmic midnight indigo

    // True linear-light horizon colors
    vec3 ho0 = vec3(0.68, 0.28, 0.21);    // Pearl-rose dawn
    vec3 ho1 = vec3(0.88, 0.30, 0.06);    // Molten amber-gold
    vec3 ho2 = mix(vec3(0.055, 0.125, 0.112), vec3(0.38, 0.34, 0.16), u_sunbreak); // Jade mist → gold break
    vec3 ho3 = vec3(0.62, 0.10, 0.032);   // Burning Venetian crimson-amber
    vec3 ho4 = mix(vec3(0.005, 0.012, 0.034), vec3(0.32, 0.095, 0.085), u_dawnReturn); // Returning dawn hairline

    vec3 zenith = blend5(z0, z1, z2, z3, z4);
    vec3 horizon = blend5(ho0, ho1, ho2, ho3, ho4);
    vec3 col = mix(zenith, horizon, hPow);

    // Twilight violet-rose mid-sky band (Act IV) & dawn lavender wash (Act I)
    float midBand = exp(-pow((h - 0.18) * 5.8, 2.0));
    col += vec3(0.14, 0.026, 0.085) * midBand * u_acts[3] * 0.9;
    col += vec3(0.16, 0.11, 0.18) * exp(-pow((h - 0.24) * 4.8, 2.0)) * u_acts[0] * 0.32;

    // Dual-lobe Mie sun / moon scattering
    float mu = dot(rd, u_sunDir);
    float mieBroad = hgPhase(max(mu, -0.5), 0.70) * 0.075;
    float mieTight = pow(max(mu, 0.0), 48.0) * 1.1;
    float disc = smoothstep(0.9974, 0.9990, mu) * 4.2;

    vec3 sunCol = blend5(
      vec3(1.0, 0.62, 0.42),
      vec3(1.0, 0.66, 0.18),
      vec3(1.0, 0.80, 0.36) * (0.22 + 1.05 * u_sunbreak),
      vec3(1.0, 0.28, 0.06),
      vec3(0.45, 0.62, 1.0) * 0.08
    );
    float sunVis = clamp(u_acts[0] + u_acts[1] + u_acts[2] * (0.3 + 0.7 * u_sunbreak) + u_acts[3] * 0.92, 0.0, 1.0);
    col += sunCol * (mieBroad + mieTight * 0.62 + disc) * sunVis;

    // Act V: Dramatic Milky Way dust band, emerald-violet aurora veil & jittered circular starfield
    float starVis = clamp(u_acts[4] + u_acts[3] * 0.55 * smoothstep(0.14, 0.52, h), 0.0, 1.0);
    if (starVis > 0.01 && h > 0.002) {
      vec2 sp = vec2(rd.x, rd.y);
      // Diagonal Milky Way star-cloud (smooth in direction space — zero curved seams!)
      float mwCoord = (sp.x * 0.60 - sp.y * 0.80 + 0.08);
      float mwBand = exp(-mwCoord * mwCoord * 10.5) * smoothstep(0.0, 0.16, h);
      float mwDust = fbm(sp * 5.2 + vec2(2.3, -1.7));
      float mwRift = smoothstep(0.36, 0.68, fbm3(sp * 9.0 + 4.1));
      vec3 mwCol = mix(vec3(0.048, 0.095, 0.28), vec3(0.16, 0.085, 0.24), mwDust);
      col += mwCol * mwBand * (0.55 + 0.85 * mwDust) * (1.0 - mwRift * 0.52) * u_acts[4] * 1.9;

      // Gossamer emerald-teal → violet aurora silk curtain
      float ax = sp.x * 2.1;
      float wave = fbm3(vec2(ax + t * 0.035, sp.y * 1.1 - t * 0.02));
      float aurCenter = 0.26 + (wave - 0.5) * 0.14;
      float curtain = exp(-pow((h - aurCenter) * 9.5, 2.0)) * smoothstep(0.04, 0.18, h) * smoothstep(0.68, 0.30, h);
      float rays = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(ax * 14.0 + wave * 6.5), 1.6);
      vec3 aurCol = mix(vec3(0.025, 0.58, 0.36), vec3(0.30, 0.075, 0.62), smoothstep(0.18, 0.42, h));
      col += aurCol * curtain * rays * u_acts[4] * 1.05 * (1.0 - u_dawnReturn * 0.5);

      // Clean bright circular sub-pixel stars
      vec2 starP = sp / max(0.35, abs(rd.z) + 0.25);
      float st = starLayer(starP, 11.0, 1.7, t) * 1.45 + starLayer(starP, 23.0, 8.3, t * 0.9) * 0.95 + starLayer(starP, 41.0, 19.1, t * 0.7) * 0.62;
      col += vec3(0.92, 0.96, 1.0) * st * starVis * (1.0 - u_dawnReturn * 0.3);
    }

    // Volumetric FBM cloud strata with directional sun-rim shading
    float cloudAmt = clamp(u_acts[0] * 0.62 + u_acts[1] * 0.78 + u_acts[2] * (0.95 - 0.38 * u_sunbreak) + u_acts[3] * 0.58, 0.0, 1.0);
    if (includeDetail && cloudAmt > 0.02 && rd.y > 0.015) {
      vec2 cuv = rd.xz / (rd.y + 0.22) * 0.62 + vec2(t * (0.018 + u_breeze * 0.025), -t * 0.008);
      float cBase = fbm(cuv);
      float thresh = blend5(vec3(0.46), vec3(0.43), vec3(mix(0.24, 0.48, u_sunbreak)), vec3(0.48), vec3(0.8)).x;
      float density = smoothstep(thresh, thresh + 0.34, cBase);
      if (density > 0.005) {
        vec2 sunStep = normalize(u_sunDir.xz + vec2(0.001, 0.001)) * 0.12;
        float cLit = fbm(cuv + sunStep);
        float rim = clamp((cBase - cLit) * 3.8 + 0.45, 0.0, 1.0);
        float fwd = pow(max(mu, 0.0), 6.0);
        vec3 shadowCol = mix(zenith * 0.72, vec3(0.14, 0.16, 0.22), 0.35);
        vec3 litCol = mix(horizon * 1.15, sunCol * 1.45, clamp(rim * 0.55 + fwd * 0.55, 0.0, 1.0));
        vec3 cloudCol = mix(shadowCol, litCol, clamp(rim * 0.8 + 0.15, 0.0, 1.0));
        float horizonFade = smoothstep(0.015, 0.18, rd.y);
        col = mix(col, cloudCol, density * cloudAmt * horizonFade * 0.78);
      }
    }

    return max(col, vec3(0.0));
  }

  // Smooth Song-dynasty mountain ridge height profile
  float ridgeHeight(float x, float freq, float seed) {
    float h = fbm3(vec2(x * freq + seed, seed * 0.41));
    h += 0.35 * sin(x * freq * 0.48 + seed * 1.3);
    return h;
  }

  // Draw sky + 4-layer misty mountains for a ray direction rd
  vec3 evalBackdrop(vec3 rd, float t, bool isRefl) {
    vec3 sky = evalSky(rd, t, !isRefl);
    float mtnVis = clamp(u_acts[0] + u_acts[1] * 0.72 + u_acts[2] * 0.92 + u_acts[3] * 0.88 + u_acts[4] * 0.25, 0.0, 1.0);
    if (mtnVis < 0.01 || rd.y < -0.02) return sky;

    float x = rd.x / max(0.32, abs(rd.z) + 0.25);
    vec3 col = sky;

    vec3 mistCol = blend5(
      vec3(0.32, 0.19, 0.16),
      vec3(0.42, 0.19, 0.065),
      mix(vec3(0.032, 0.078, 0.070), vec3(0.19, 0.20, 0.11), u_sunbreak),
      vec3(0.12, 0.032, 0.036),
      vec3(0.004, 0.008, 0.022)
    );
    vec3 baseDark = blend5(
      vec3(0.012, 0.018, 0.026),
      vec3(0.016, 0.012, 0.006),
      vec3(0.005, 0.014, 0.012),
      vec3(0.004, 0.004, 0.012),
      vec3(0.001, 0.002, 0.006)
    );

    // 4 layered peaks (far → near) separated by luminous aerial mist
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float freq = 0.65 + fi * 0.38;
      float amp = (0.34 - fi * 0.055) * mix(1.0, 0.55, u_acts[1]) * mix(1.0, 0.26, u_acts[4]);
      float base = -0.008 + (3.0 - fi) * 0.022;
      float rh = ridgeHeight(x + fi * 3.7, freq, 1.3 + fi * 5.9) * amp + base;
      // Subtle pine crown texture on nearest two ridges
      if (i >= 2 && !isRefl) {
        rh += abs(noise(vec2(x * 38.0 + fi * 7.0, 2.3)) - 0.5) * 0.024 * (u_acts[2] + u_acts[0] * 0.5 + u_acts[3] * 0.6);
      }
      if (rd.y < rh) {
        float fog = 0.72 - fi * 0.18;
        // Soft valley mist pooling gently along the foot of every mountain layer
        float valleyMist = exp(-max(0.0, rd.y) * (16.0 - fi * 2.5)) * 0.28;
        vec3 ridgeCol = mix(baseDark * (0.45 + fi * 0.16), mistCol, clamp(fog + valleyMist, 0.0, 0.88));
        float edge = smoothstep(rh, rh - 0.0045, rd.y);
        col = mix(col, ridgeCol, edge * mtnVis);
      }
    }
    return col;
  }

  // Living water surface normal from 6 wave octaves + 16 interactive ripple rings
  vec3 waterNormal(vec2 wxz, float t) {
    float eps = 0.04;
    float chop = (0.016 + u_breeze * 0.022) * exp(-length(wxz) * 0.055);
    chop *= mix(1.0, 0.32, u_acts[4]); // Snow stills the mirror lake in Act V!
    chop *= mix(1.0, 0.55, u_acts[0]);

    vec2 p = wxz;
    float hC = 0.0, hX = 0.0, hZ = 0.0;
    vec2 dirs[4] = vec2[4](
      vec2(0.84, 0.54),
      vec2(-0.62, 0.78),
      vec2(0.32, -0.95),
      vec2(-0.91, -0.41)
    );
    for (int i = 0; i < 4; i++) {
      float f = 1.6 + float(i) * 1.45;
      float sp = 0.85 + float(i) * 0.38;
      float amp = chop / (1.0 + float(i) * 0.65);
      hC += sin(dot(p, dirs[i]) * f + t * sp) * amp;
      hX += sin(dot(p + vec2(eps, 0.0), dirs[i]) * f + t * sp) * amp;
      hZ += sin(dot(p + vec2(0.0, eps), dirs[i]) * f + t * sp) * amp;
    }

    // Analytical expanding concentric ripple packets
    for (int k = 0; k < 16; k++) {
      vec4 rp = u_ripples[k];
      if (rp.w < 0.01 || rp.z > 5.4) continue;
      vec2 d = p - rp.xy;
      float dist = length(d) + 0.0001;
      float waveFront = dist - rp.z * 1.25;
      float env = exp(-waveFront * waveFront * 9.0) * exp(-rp.z * 0.85) * rp.w * 0.026;
      float osc = sin(waveFront * 24.0);
      vec2 grad = (d / dist) * (cos(waveFront * 24.0) * 24.0 * env);
      hX += grad.x * eps * 0.4;
      hZ += grad.y * eps * 0.4;
      hC += osc * 0.0;
    }

    return normalize(vec3((hC - hX) / eps, 1.0, (hC - hZ) / eps));
  }

  void main() {
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 sp = v_uv * 2.0 - 1.0;
    float t = u_anim * mix(1.0, 0.22, u_calm);

    // Subtle cinematic breathing camera pan
    float fov = 0.66;
    float tanH = tan(fov * 0.5);
    vec3 rd = normalize(vec3(sp.x * aspect * tanH + u_pointer.x * 0.022, sp.y * tanH + 0.055 + u_pointer.y * 0.014, -1.0));
    vec3 ro = vec3(u_pointer.x * 0.08, 0.14, 0.0);

    vec3 col;
    if (rd.y >= 0.0) {
      col = evalBackdrop(rd, t, false);
    } else {
      // Intersect water mirror plane
      float tHit = (WATER_Y - ro.y) / min(rd.y, -0.0015);
      vec2 wxz = ro.xz + rd.xz * min(tHit, 48.0);
      vec3 Nw = waterNormal(wxz, t);
      vec3 reflDir = reflect(rd, Nw);
      reflDir.y = abs(reflDir.y);

      vec3 reflCol = evalBackdrop(reflDir, t, true);

      // Deep true-linear translucent water-body colors per act
      vec3 w0 = vec3(0.010, 0.018, 0.028);
      vec3 w1 = vec3(0.005, 0.024, 0.048);
      vec3 w2 = mix(vec3(0.003, 0.022, 0.018), vec3(0.008, 0.042, 0.034), u_sunbreak);
      vec3 w3 = vec3(0.002, 0.005, 0.016);
      vec3 w4 = vec3(0.0008, 0.0018, 0.007);
      vec3 bodyCol = blend5(w0, w1, w2, w3, w4);

      float cosTheta = max(dot(Nw, -rd), 0.0);
      float fresnel = 0.06 + 0.94 * pow(1.0 - cosTheta, 4.2);
      fresnel = mix(fresnel, max(fresnel, 0.88), u_acts[4]); // Infinite starry mirror in Act V!
      col = mix(bodyCol, reflCol * 0.92, fresnel);

      // Broken GGX solar glitter facets on wave crests
      vec3 H = normalize(u_sunDir - rd);
      float spec = pow(max(dot(Nw, H), 0.0), 120.0) * 3.2;
      float sunVis = clamp(u_acts[0] * 0.65 + u_acts[1] * 1.15 + u_acts[2] * u_sunbreak * 0.9 + u_acts[3] * 1.15, 0.0, 1.0);
      vec3 sunTint = blend5(vec3(1.0, 0.62, 0.42), vec3(1.0, 0.68, 0.18), vec3(1.0, 0.84, 0.36), vec3(1.0, 0.34, 0.08), vec3(0.65, 0.80, 1.0));
      col += sunTint * spec * sunVis * smoothstep(2.0, 26.0, tHit);

      // Exact wave-distorted molten-amber reflection pillars beneath glowing river lanterns!
      for (int k = 0; k < 12; k++) {
        if (k >= u_lanternCount) break;
        vec4 ln = u_lanterns[k];
        if (ln.z < 0.01) continue;
        float dx = (wxz.x - ln.x) + Nw.x * 0.68;
        float dz = wxz.y - ln.y;
        float colMask = exp(-dx * dx * 20.0) * smoothstep(-0.32, 0.72, dz) * exp(-max(0.0, dz) * 0.78);
        float shimmer = 0.62 + 0.38 * sin(wxz.y * 20.0 + t * 4.5 + ln.w * 20.0);
        col += vec3(1.0, 0.36, 0.06) * colMask * shimmer * ln.z * 0.95;
      }

      // Seamless horizon blend + smooth reflection damping right at the horizon (zero notches!)
      vec3 seamCol = evalBackdrop(normalize(vec3(rd.x, 0.002, rd.z)), t, true);
      float distFog = smoothstep(14.0, 44.0, tHit);
      float horizonDamp = smoothstep(0.0, 0.055, -rd.y);
      col = mix(col, seamCol * 0.90, distFog * 0.72);
      col = mix(seamCol * 0.90, col, horizonDamp);

      // Act II: Warm dark backlit golden coastal meadow hillside framing lower foreground
      if (u_acts[1] > 0.01) {
        float hillEdge = -0.14 + 0.045 * sin(sp.x * 1.9 + 0.8) + 0.025 * cos(sp.x * 3.7);
        float hillMask = smoothstep(hillEdge + 0.06, hillEdge - 0.08, sp.y);
        vec3 grassGround = mix(vec3(0.008, 0.005, 0.001), vec3(0.036, 0.020, 0.004), clamp(1.0 + sp.y * 1.2, 0.0, 1.0));
        col = mix(col, grassGround, hillMask * u_acts[1] * 0.98);
      }
    }

    // Subtle crepuscular god-rays streaming from sun direction (Acts I, II, III)
    float rayVis = u_acts[0] * 0.38 + u_acts[1] * 0.48 + u_acts[2] * (0.12 + 0.85 * u_sunbreak);
    if (rayVis > 0.02 && rd.y > -0.25) {
      vec3 rayDir = normalize(u_sunDir);
      vec2 sunScreen = rayDir.xy / max(0.3, -rayDir.z);
      vec2 delta = vec2(sp.x * aspect * tanH, sp.y * tanH + 0.055) - sunScreen;
      float radial = exp(-length(delta) * 1.35);
      float ang = atan(delta.y, delta.x);
      float shafts = pow(0.5 + 0.5 * sin(ang * 9.0 + t * 0.08), 3.0) * 0.65
                   + pow(0.5 + 0.5 * sin(ang * 17.0 - t * 0.05 + 1.4), 4.0) * 0.45;
      vec3 rayTint = mix(vec3(1.0, 0.85, 0.68), vec3(1.0, 0.92, 0.62), u_acts[2]);
      col += rayTint * radial * shafts * rayVis * 0.28;
    }

    outColor = vec4(max(col, vec3(0.0)) * u_hdrScale, 1.0);
  }`;

  /* ---------------- Pass 2: Premultiplied-Alpha + HDR Emissive Sprites ----- */
  const SPRITE_VS = `#version 300 es
  layout(location = 0) in vec2 a_corner;   // [-0.5..0.5, -0.5..0.5]
  layout(location = 1) in vec3 a_pos;
  layout(location = 2) in vec2 a_size;
  layout(location = 3) in float a_angle;
  layout(location = 4) in float a_kind;
  layout(location = 5) in vec3 a_col;
  layout(location = 6) in float a_alpha;
  layout(location = 7) in float a_aux;

  uniform float u_aspect;
  uniform vec2 u_pointer;

  out vec2 v_uv;
  out float v_kind;
  out vec3 v_col;
  out float v_alpha;
  out float v_aux;

  void main() {
    vec3 camPos = vec3(u_pointer.x * 0.08, 0.14, 0.0);
    vec3 rel = a_pos - camPos;
    float z = -rel.z;
    if (z <= 0.25) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float tanH = tan(0.66 * 0.5);
    vec2 center = vec2((rel.x / (z * tanH * u_aspect)) - u_pointer.x * 0.022 / tanH / u_aspect,
                       (rel.y / (z * tanH)) - (0.055 + u_pointer.y * 0.014) / tanH);

    // Grass / reed anchor at bottom edge so stalks sway cleanly from the earth
    vec2 local = a_corner;
    if (a_kind < 0.5) local.y += 0.5;
    float ca = cos(a_angle), sa = sin(a_angle);
    vec2 scaled = local * a_size;
    vec2 rot = vec2(scaled.x * ca - scaled.y * sa, scaled.x * sa + scaled.y * ca);
    vec2 off = vec2(rot.x / (z * tanH * u_aspect), rot.y / (z * tanH));

    v_uv = a_corner + 0.5; // [0..1, 0..1]
    v_kind = a_kind;
    v_col = a_col;
    v_alpha = a_alpha;
    v_aux = a_aux;
    gl_Position = vec4(center + off, 0.0, 1.0);
  }`;

  const SPRITE_FS = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_kind;
  in vec3 v_col;
  in float v_alpha;
  in float v_aux;

  uniform float u_hdrScale;
  out vec4 outColor;

  void main() {
    float k = v_kind;
    float alpha = 0.0;
    vec3 rgb = v_col;
    vec3 emissive = vec3(0.0);

    if (k < 0.5) {
      // Graceful curved tapered grass / reed blade (alpha multiplies rim so ZERO rectangular quad!)
      float y = v_uv.y;
      float bend = clamp(v_aux, -0.55, 0.55) * 0.32;
      float cx = 0.5 + bend * y * y;
      float halfW = mix(0.22, 0.008, pow(y, 0.72));
      float d = abs(v_uv.x - cx);
      alpha = smoothstep(halfW + 0.04, halfW * 0.25, d) * smoothstep(0.0, 0.05, y) * smoothstep(1.0, 0.90, y);
      // Deep velvet dark stalk base rising into warm backlit golden rim tips
      rgb = mix(v_col * 0.16, v_col * 0.95, pow(y, 1.15));
      float rim = pow(y, 1.4) * smoothstep(halfW * 0.18, halfW, d) * alpha;
      emissive = rgb * rim * 0.65;
    } else if (k < 1.5) {
      // Organic gnarled branch segment
      float x = v_uv.x;
      float y = v_uv.y - 0.5;
      float wobble = sin(x * 7.0 + v_aux * 4.0) * 0.06;
      float halfH = mix(0.44, 0.30, x);
      alpha = smoothstep(halfH + 0.08, halfH - 0.08, abs(y - wobble)) * smoothstep(0.0, 0.08, x) * smoothstep(1.0, 0.92, x);
      // Subtle top rim catchlight
      emissive = vec3(0.85, 0.65, 0.48) * smoothstep(0.08, 0.36, y) * alpha * 0.06;
    } else if (k < 2.5) {
      // Sakura petal / autumn maple leaf with depth-of-field bokeh
      vec2 q = (v_uv - 0.5) * 2.0;
      float r = length(q * vec2(1.0, 0.82));
      float notch = smoothstep(0.28, 0.0, abs(q.x)) * smoothstep(0.25, 0.85, q.y) * 0.22;
      float soft = mix(0.14, 0.48, v_aux);
      alpha = smoothstep(0.86 + soft * 0.3, 0.72 - soft * 0.35, r + notch);
      emissive = rgb * alpha * 0.22;
    } else if (k < 3.5) {
      // Luminous seed-silk / firefly ember / optical bokeh snowflake
      vec2 q = (v_uv - 0.5) * 2.0;
      float r = length(q);
      float bokeh = v_aux;
      float disc = smoothstep(mix(0.55, 0.96, bokeh), mix(0.12, 0.58, bokeh), r);
      float core = exp(-r * r * mix(16.0, 5.0, bokeh));
      alpha = clamp(disc * 0.65 + core * 0.55, 0.0, 1.0);
      emissive = rgb * (core * 0.9 + disc * 0.28);
    } else if (k < 4.5) {
      // Slanted translucent summer rain streak
      float x = abs(v_uv.x - 0.5) * 2.0;
      float y = v_uv.y;
      alpha = smoothstep(0.85, 0.12, x) * sin(y * 3.14159);
      emissive = rgb * alpha * (0.38 + 0.55 * v_aux);
    } else if (k < 5.5) {
      // Gliding crane / swallow silhouette with flapping wings
      vec2 q = (v_uv - 0.5) * 2.0;
      float ax = abs(q.x);
      float wingCurve = -0.18 * ax * ax + v_aux * 0.38 * ax;
      float thick = mix(0.22, 0.03, ax);
      alpha = smoothstep(thick + 0.08, thick * 0.3, abs(q.y - wingCurve)) * smoothstep(1.0, 0.85, ax);
    } else {
      // Floating glowing paper river-lantern (washi shade + candle flame + dark wood rim)
      vec2 q = (v_uv - 0.5) * 2.0;
      float body = smoothstep(0.58, 0.48, abs(q.x)) * smoothstep(0.66, 0.54, abs(q.y + 0.06));
      float baseRim = smoothstep(0.64, 0.52, abs(q.x)) * smoothstep(0.14, 0.04, abs(q.y + 0.62));
      float flame = exp(-length((q - vec2(0.0, 0.06)) * vec2(1.4, 1.1)) * 3.6);
      float haloFade = smoothstep(1.0, 0.45, length(q));
      float halo = exp(-length(q) * 2.5) * 0.52 * haloFade * v_aux;

      vec3 paper = mix(vec3(0.76, 0.14, 0.025), vec3(1.0, 0.64, 0.16), clamp(1.0 - abs(q.x) * 1.45, 0.0, 1.0));
      rgb = mix(paper, vec3(0.02, 0.012, 0.008), baseRim);
      alpha = clamp(max(body, baseRim), 0.0, 1.0);
      emissive = (vec3(1.0, 0.52, 0.10) * flame * 1.65 + vec3(1.0, 0.32, 0.05) * halo * 1.1) * v_aux;
    }

    alpha *= v_alpha;
    if (alpha < 0.004 && dot(emissive, emissive) < 0.0001) discard;
    // IMPORTANT: scale ONLY RGB by u_hdrScale so alpha remains exact [0..1] on RGBA8 fallback!
    outColor = vec4((rgb * alpha + emissive * v_alpha) * u_hdrScale, clamp(alpha, 0.0, 1.0));
  }`;

  /* ---------------- Pass 3A: Anamorphic Separable Bloom -------------------- */
  const BLOOM_FS = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform sampler2D u_tex;
  uniform vec2 u_texelDir;
  uniform float u_extract;
  uniform float u_hdrScale;

  void main() {
    if (u_extract > 0.5) {
      vec3 c = texture(u_tex, v_uv).rgb / max(u_hdrScale, 0.01);
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float knee = max(lum - 0.62, 0.0);
      float w = lum > 1e-4 ? knee / (lum + 0.35) : 0.0;
      outColor = vec4(c * w * u_hdrScale, 1.0);
      return;
    }
    vec3 sum = texture(u_tex, v_uv).rgb * 0.227027;
    sum += texture(u_tex, v_uv + u_texelDir * 1.384615).rgb * 0.316216;
    sum += texture(u_tex, v_uv - u_texelDir * 1.384615).rgb * 0.316216;
    sum += texture(u_tex, v_uv + u_texelDir * 3.230769).rgb * 0.070270;
    sum += texture(u_tex, v_uv - u_texelDir * 3.230769).rgb * 0.070270;
    outColor = vec4(sum, 1.0);
  }`;

  /* ---------------- Pass 3B: Perceptual Cinema Grade ----------------------- */
  const GRADE_FS = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform sampler2D u_scene;
  uniform sampler2D u_bloom;
  uniform float u_hdrScale;
  uniform float u_anim;
  uniform float u_fade;

  vec3 aces(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 scene = texture(u_scene, v_uv).rgb / max(u_hdrScale, 0.01);
    vec3 bloom = texture(u_bloom, v_uv).rgb / max(u_hdrScale, 0.01);
    // Gentle 35mm warm amber-red halation kiss on highlights
    vec3 halation = bloom * vec3(1.06, 0.96, 0.88);
    vec3 col = scene + halation * 0.44;

    col = aces(col * 1.06);
    col = pow(col, vec3(1.0 / 2.2));

    // Gentle poetic vignette
    vec2 vig = v_uv - 0.5;
    col *= 1.0 - dot(vig, vig) * 0.44;

    // Fine 35mm grain + anti-banding dither
    float g = (hash12(gl_FragCoord.xy + fract(u_anim) * 191.0) - 0.5) * 0.016;
    float dither = (hash12(gl_FragCoord.xy * 1.73) - 0.5) / 255.0;
    col = clamp(col + g + dither, 0.0, 1.0) * u_fade;

    outColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error('Shader error: ' + log);
    }
    return s;
  }

  function link(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  function makeFBO(gl, w, h, useFloat) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, useFloat ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fb);
      return null;
    }
    return { fb, tex, w, h };
  }

  function Renderer(canvas) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.canvas = canvas;
    this.width = 1280;
    this.height = 720;

    this.useFloat = !!gl.getExtension('EXT_color_buffer_float') && !!gl.getExtension('OES_texture_float_linear');
    this.hdrScale = this.useFloat ? 1.0 : 0.32;

    this.progBg = link(gl, QUAD_VS, LANDSCAPE_FS);
    this.progSpr = link(gl, SPRITE_VS, SPRITE_FS);
    this.progBloom = link(gl, QUAD_VS, BLOOM_FS);
    this.progGrade = link(gl, QUAD_VS, GRADE_FS);

    this.uBg = this._u(this.progBg, [
      'u_res', 'u_time', 'u_anim', 'u_acts[0]', 'u_sunDir', 'u_breeze',
      'u_sunbreak', 'u_dawnReturn', 'u_pointer', 'u_ripples[0]',
      'u_lanterns[0]', 'u_lanternCount', 'u_hdrScale', 'u_calm'
    ]);
    this.uSpr = this._u(this.progSpr, ['u_aspect', 'u_pointer', 'u_hdrScale']);
    this.uBloom = this._u(this.progBloom, ['u_tex', 'u_texelDir', 'u_extract', 'u_hdrScale']);
    this.uGrade = this._u(this.progGrade, ['u_scene', 'u_bloom', 'u_hdrScale', 'u_anim', 'u_fade']);

    this.quadVAO = gl.createVertexArray();
    gl.bindVertexArray(this.quadVAO);
    const qb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Instanced sprite VAO
    this.sprVAO = gl.createVertexArray();
    gl.bindVertexArray(this.sprVAO);
    const sc = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sc);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.sprBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sprBuf);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_SPRITES * SPRITE_STRIDE * 4, gl.DYNAMIC_DRAW);
    const s = SPRITE_STRIDE * 4;
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, s, 0);  gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, s, 12); gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, s, 20); gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, s, 24); gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, s, 28); gl.vertexAttribDivisor(5, 1);
    gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 1, gl.FLOAT, false, s, 40); gl.vertexAttribDivisor(6, 1);
    gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 1, gl.FLOAT, false, s, 44); gl.vertexAttribDivisor(7, 1);
    gl.bindVertexArray(null);

    this.world = new PL.World();
    this.acts = new Float32Array(5);
    this.fboScene = null;
    this.fboBloomA = null;
    this.fboBloomB = null;
    this.resize(1280, 720, 1);
  }

  Renderer.prototype._u = function (prog, names) {
    const o = {};
    for (const n of names) o[n] = this.gl.getUniformLocation(prog, n);
    return o;
  };

  Renderer.prototype._destroy = function () {
    const gl = this.gl;
    for (const k of ['fboScene', 'fboBloomA', 'fboBloomB']) {
      if (this[k]) {
        gl.deleteTexture(this[k].tex);
        gl.deleteFramebuffer(this[k].fb);
        this[k] = null;
      }
    }
  };

  Renderer.prototype.resize = function (cssW, cssH, dpr) {
    const gl = this.gl;
    const w = Math.max(320, Math.round(cssW * dpr));
    const h = Math.max(180, Math.round(cssH * dpr));
    if (this.canvas.width === w && this.canvas.height === h && this.fboScene) return;
    this.width = w;
    this.height = h;
    this.canvas.width = w;
    this.canvas.height = h;
    this._destroy();

    const bw = Math.max(160, Math.round(w * 0.5));
    const bh = Math.max(90, Math.round(h * 0.5));
    let sc = makeFBO(gl, w, h, this.useFloat);
    let ba = makeFBO(gl, bw, bh, this.useFloat);
    let bb = makeFBO(gl, bw, bh, this.useFloat);
    if (!sc || !ba || !bb) {
      if (sc) { gl.deleteTexture(sc.tex); gl.deleteFramebuffer(sc.fb); }
      if (ba) { gl.deleteTexture(ba.tex); gl.deleteFramebuffer(ba.fb); }
      if (bb) { gl.deleteTexture(bb.tex); gl.deleteFramebuffer(bb.fb); }
      this.useFloat = false;
      this.hdrScale = 0.32;
      sc = makeFBO(gl, w, h, false);
      ba = makeFBO(gl, bw, bh, false);
      bb = makeFBO(gl, bw, bh, false);
    }
    this.fboScene = sc;
    this.fboBloomA = ba;
    this.fboBloomB = bb;
  };

  Renderer.prototype._computeActs = function (t, dwellMode, dwellAct, out) {
    out.fill(0);
    if (dwellMode) {
      out[dwellAct] = 1.0;
      return;
    }
    const sm = (a, b, x) => {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    const cross = 3.2;
    let sum = 0;
    for (let i = 0; i < 5; i++) {
      const s = i * 36.0;
      const e = (i + 1) * 36.0;
      const wIn = i === 0 ? 1 : sm(s - cross * 0.5, s + cross * 0.5, t);
      const wOut = i === 4 ? 1 : 1 - sm(e - cross * 0.5, e + cross * 0.5, t);
      out[i] = wIn * wOut;
      sum += out[i];
    }
    if (sum > 1e-4) {
      for (let i = 0; i < 5; i++) out[i] /= sum;
    } else {
      out[0] = 1;
    }
  };

  Renderer.prototype.render = function (opts) {
    const gl = this.gl;
    const t = opts.time || 0;
    const anim = opts.animTime || t;
    const dt = opts.dt || 0.016;
    const calm = !!opts.calm;
    const dwellMode = !!opts.dwellMode;
    const dwellAct = opts.dwellAct || 0;
    const breeze = opts.breeze !== undefined ? opts.breeze : 0.52;
    const sunOverride = opts.sunOverride !== undefined ? opts.sunOverride : null;
    const pointerX = opts.pointerX || 0;
    const pointerY = opts.pointerY || 0;
    const fade = opts.fade !== undefined ? opts.fade : 1.0;

    if (opts.acts) {
      for (let i = 0; i < 5; i++) this.acts[i] = opts.acts[i];
    } else {
      this._computeActs(t, dwellMode, dwellAct, this.acts);
    }

    const sm = (a, b, x) => {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    // Sunbreak god-rays open midway through Act III (t = 88..108s), or controlled by Light slider in Dwell
    const sunbreak = dwellMode && dwellAct === 2 && sunOverride !== null
      ? Math.max(0, Math.min(1, (sunOverride + 0.1) * 1.4))
      : sm(87.0, 99.0, t);
    const dawnReturn = dwellMode && dwellAct === 4 && sunOverride !== null
      ? Math.max(0, Math.min(1, (sunOverride + 0.25) * 1.4))
      : sm(168.0, 179.0, t);

    // Compute sun direction
    const sunElev = sunOverride !== null
      ? sunOverride
      : (this.acts[0] * 0.15 + this.acts[1] * 0.30 + this.acts[2] * 0.42 + this.acts[3] * 0.055 - this.acts[4] * 0.18);
    const sunX = -0.35 + this.acts[1] * 0.55 + this.acts[3] * 0.38;
    const sl = Math.hypot(sunX, sunElev, -1.0);
    const sdx = sunX / sl, sdy = sunElev / sl, sdz = -1.0 / sl;

    // Update living environmental simulation & sprites
    const info = this.world.update({
      dt,
      time: t,
      animTime: anim,
      acts: this.acts,
      breeze,
      calm,
      pointerX,
      sunbreak
    });

    const aspect = this.width / Math.max(1, this.height);

    // -------- PASS 1: Atmospheric Sky, Mountains & Living Mirror Water --------
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboScene.fb);
    gl.viewport(0, 0, this.width, this.height);
    gl.disable(gl.BLEND);
    gl.useProgram(this.progBg);
    gl.uniform2f(this.uBg.u_res, this.width, this.height);
    gl.uniform1f(this.uBg.u_time, t);
    gl.uniform1f(this.uBg.u_anim, anim);
    gl.uniform1fv(this.uBg['u_acts[0]'], this.acts);
    gl.uniform3f(this.uBg.u_sunDir, sdx, sdy, sdz);
    gl.uniform1f(this.uBg.u_breeze, breeze);
    gl.uniform1f(this.uBg.u_sunbreak, sunbreak);
    gl.uniform1f(this.uBg.u_dawnReturn, dawnReturn);
    gl.uniform2f(this.uBg.u_pointer, pointerX, pointerY);
    gl.uniform4fv(this.uBg['u_ripples[0]'], this.world.ripplesFlat);
    gl.uniform4fv(this.uBg['u_lanterns[0]'], this.world.lanternsFlat);
    gl.uniform1i(this.uBg.u_lanternCount, info.lanternCount);
    gl.uniform1f(this.uBg.u_hdrScale, this.hdrScale);
    gl.uniform1f(this.uBg.u_calm, calm ? 1.0 : 0.0);

    gl.bindVertexArray(this.quadVAO);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // -------- PASS 2: Instanced Painterly Botanicals, Petals, Rain & Lanterns --------
    if (info.spriteCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.progSpr);
      gl.uniform1f(this.uSpr.u_aspect, aspect);
      gl.uniform2f(this.uSpr.u_pointer, pointerX, pointerY);
      gl.uniform1f(this.uSpr.u_hdrScale, this.hdrScale);

      gl.bindVertexArray(this.sprVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.sprBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.world.spriteData.subarray(0, info.spriteCount * SPRITE_STRIDE));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, info.spriteCount);
      gl.disable(gl.BLEND);
    }

    // -------- PASS 3A: Anamorphic Half-Res Bloom --------
    const bw = this.fboBloomA.w, bh = this.fboBloomA.h;
    gl.useProgram(this.progBloom);
    gl.bindVertexArray(this.quadVAO);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(this.uBloom.u_tex, 0);
    gl.uniform1f(this.uBloom.u_hdrScale, this.hdrScale);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomA.fb);
    gl.viewport(0, 0, bw, bh);
    gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
    gl.uniform1f(this.uBloom.u_extract, 1.0);
    gl.uniform2f(this.uBloom.u_texelDir, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.uniform1f(this.uBloom.u_extract, 0.0);
    for (let pass = 0; pass < 2; pass++) {
      const step = pass === 0 ? 1.35 : 2.8;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomB.fb);
      gl.bindTexture(gl.TEXTURE_2D, this.fboBloomA.tex);
      gl.uniform2f(this.uBloom.u_texelDir, (step * 1.4) / bw, 0); // 1.4x anamorphic horizontal spread
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomA.fb);
      gl.bindTexture(gl.TEXTURE_2D, this.fboBloomB.tex);
      gl.uniform2f(this.uBloom.u_texelDir, 0, step / bh);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // -------- PASS 3B: Perceptual Cinema Grade --------
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.progGrade);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
    gl.uniform1i(this.uGrade.u_scene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.fboBloomA.tex);
    gl.uniform1i(this.uGrade.u_bloom, 1);
    gl.uniform1f(this.uGrade.u_hdrScale, this.hdrScale);
    gl.uniform1f(this.uGrade.u_anim, anim);
    gl.uniform1f(this.uGrade.u_fade, fade);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    return info;
  };

  PL.Renderer = Renderer;
})(window);
