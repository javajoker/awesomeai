/*
 * renderer.js: WebGL2 multi-pass HDR renderer for Where the Stars Go in the Morning.
 * Passes: Scene (sky, clouds, Milky Way, aurora, analytic ocean, whale halo)
 *       -> Additive points (whales, motes, falling stars, spout, kept star, user stars + reflections)
 *       -> Dual-level separable Gaussian bloom (1/4 and 1/8 res)
 *       -> ACES filmic composite with letterbox, micro CA, vignette and film grain.
 */
(function (root) {
  'use strict';

  const Particles = root.Tide && root.Tide.Particles;
  const Timeline = root.Tide && root.Tide.Timeline;

  const FULL_VERT = `#version 300 es
  out vec2 vUv;
  void main() {
    vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  /* ----------------------------------------------------------- SCENE SHADER */

  const SCENE_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uRes;
  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform float uTanH;
  uniform float uAspect;

  uniform vec3 uSunDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunGlow;
  uniform vec3 uSunCol;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudDark;
  uniform vec3 uWaterDeep;
  uniform float uAmbient;

  uniform float uStarAmt;
  uniform float uGlitter;
  uniform float uSeaGlow;
  uniform float uAurora;
  uniform float uCloudCov;
  uniform float uWaveT;
  uniform float uLifeT;
  uniform float uFilmT;
  uniform float uCalm;

  uniform vec3 uAxisTail;
  uniform vec3 uAxisHead;
  uniform float uWhaleGlow;
  uniform vec3 uBlowhole;
  uniform float uSpoutGlow;

  uniform float uRippleOn;
  uniform vec4 uRipple[40];
  uniform float uUserRipOn;
  uniform vec4 uUserRip[24];
  uniform float uHdr; // 1.0 if float FBO, 0.0 if RGBA8 fallback

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float hash13(vec3 p3) {
    p3 = fract(p3 * 0.1031);
    p3 += dot(p3, p3.zyx + 31.32);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm5(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise2(p);
      p = m * p * 2.04 + vec2(17.1, 9.7);
      a *= 0.5;
    }
    return v;
  }

  float fbm3(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * noise2(p);
      p = m * p * 2.07 + vec2(5.3, 11.4);
      a *= 0.5;
    }
    return v;
  }

  float segDist(vec3 p, vec3 a, vec3 b, out vec3 closest) {
    vec3 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(1e-4, dot(ab, ab)), 0.0, 1.0);
    closest = a + ab * t;
    return length(p - closest);
  }

  // Distance between ray (ro + rd*t, t>=0) and segment (a, b)
  float raySegDist(vec3 ro, vec3 rd, vec3 a, vec3 b, out vec3 bestSeg) {
    vec3 ab = b - a;
    float ab2 = dot(ab, ab);
    vec3 ao = ro - a;
    float d_ab = dot(rd, ab);
    float denom = ab2 - d_ab * d_ab;
    float s = 0.0;
    if (denom > 1e-5) {
      float b_ao = dot(ab, ao);
      float d_ao = dot(rd, ao);
      s = clamp((b_ao - d_ab * d_ao) / denom, 0.0, 1.0);
    }
    bestSeg = a + ab * s;
    float t = max(0.0, dot(bestSeg - ro, rd));
    return length(ro + rd * t - bestSeg);
  }

  vec3 renderStars(vec3 d) {
    vec3 col = vec3(0.0);
    float elevFade = smoothstep(-0.01, 0.14, d.y);
    if (elevFade <= 0.001) return col;

    // Fine star layer + hero bright layer
    for (int layer = 0; layer < 2; layer++) {
      float sc = (layer == 0) ? 145.0 : 72.0;
      vec3 g = d * sc;
      vec3 id = floor(g);
      vec3 f = fract(g) - 0.5;
      float r = hash13(id + float(layer) * 41.7);
      float thresh = (layer == 0) ? 0.968 : 0.986;
      if (r > thresh) {
        vec3 off = vec3(
          hash13(id + vec3(1.1, 2.3, 4.7)),
          hash13(id + vec3(5.2, 1.7, 3.1)),
          hash13(id + vec3(9.4, 6.1, 2.5))
        ) - 0.5;
        float dist = length(f - off * 0.55);
        float core = exp(-dist * dist * (layer == 0 ? 75.0 : 48.0));
        float tw = (uCalm > 0.5) ? 1.0 : (0.72 + 0.28 * sin(uLifeT * (1.8 + r * 3.1) + r * 62.0));
        float tint = hash13(id + vec3(12.7, 3.9, 8.1));
        vec3 sCol = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.91, 0.72), tint);
        col += sCol * core * tw * (layer == 0 ? 0.85 : 1.55);
      }
    }

    // Soft Milky Way band along a tilted great circle
    vec3 mwN = normalize(vec3(0.62, 0.48, -0.62));
    float band = exp(-pow(dot(d, mwN) / 0.22, 2.0));
    if (band > 0.01) {
      vec2 mp = vec2(atan(d.z, d.x) * 2.4, d.y * 3.8);
      float dust = fbm3(mp + vec2(3.1, 1.7));
      float core = fbm3(mp * 2.1 - vec2(1.4, 5.2));
      vec3 mwCol = mix(vec3(0.08, 0.09, 0.20), vec3(0.24, 0.18, 0.26), core);
      col += mwCol * band * smoothstep(0.25, 0.85, dust) * 0.65;
    }

    return col * elevFade;
  }

  vec3 renderAurora(vec3 d) {
    float elev = smoothstep(0.01, 0.16, d.y);
    if (elev <= 0.001) return vec3(0.0);
    vec3 acc = vec3(0.0);
    vec2 baseQ = d.xz / max(d.y, 0.045);

    for (int k = 0; k < 16; k++) {
      float fk = float(k) / 15.0;
      float h = 0.80 + 0.06 * float(k);
      vec2 q = baseQ * h;
      float fold = sin(q.x * 0.55 + uLifeT * 0.14 + fk * 0.9) * 0.65
                 + sin(q.x * 1.15 - uLifeT * 0.09 + 1.7) * 0.30;
      float dBand = abs(q.y - (1.85 + fold));
      float curtain = exp(-dBand * dBand * 3.4);
      // Secondary fainter ribbon
      float fold2 = sin(q.x * 0.42 - uLifeT * 0.11 + 3.2) * 0.8;
      float dBand2 = abs(q.y - (3.1 + fold2));
      curtain += 0.55 * exp(-dBand2 * dBand2 * 2.8);

      float ray = 0.65 + 0.35 * sin(q.x * 9.0 + uLifeT * 0.45 + fbm3(vec2(q.x * 1.1, uLifeT * 0.06)) * 5.0);
      vec3 cBot = vec3(0.06, 1.00, 0.44);
      vec3 cTop = vec3(0.44, 0.12, 0.90);
      vec3 tint = mix(cBot, cTop, pow(fk, 0.9));
      float env = sin(fk * 3.14159265) * (1.0 - fk * 0.28);
      acc += tint * curtain * ray * env;
    }

    float distFade = exp(-dot(baseQ, baseQ) * 0.018);
    return acc * elev * distFade * 0.17;
  }

  vec3 sky(vec3 d, bool includeDetails) {
    float dy = max(d.y, 0.0);
    vec3 col = mix(uHorizon, uZenith, pow(dy, 0.45));

    // Sun-side horizon glow
    vec2 dxz = normalize(d.xz + vec2(1e-5));
    vec2 sxz = normalize(uSunDir.xz + vec2(1e-5));
    float azGlow = pow(max(dot(dxz, sxz), 0.0), 3.0) * exp(-6.0 * dy);
    col += uSunGlow * azGlow * 0.85;

    // Mie halo
    float ds = max(dot(d, uSunDir), 0.0);
    col += uSunCol * (pow(ds, 8.0) * 0.32 + pow(ds, 64.0) * 0.58) * smoothstep(-0.12, 0.12, uSunDir.y);

    // Sun disc
    if (uSunDir.y > -0.03) {
      float disc = smoothstep(0.9994, 0.9997, dot(d, uSunDir));
      col += uSunCol * disc * 20.0;
    }

    // Starfield & Milky Way
    if (includeDetails && uStarAmt > 0.01) {
      col += renderStars(d) * uStarAmt;
    }

    // Aurora curtains
    if (includeDetails && uAurora > 0.01 && d.y > 0.0) {
      col += renderAurora(d) * uAurora;
    }

    // Volumetric-feeling 2D FBM clouds
    if (uCloudCov > 0.02 && d.y > 0.018) {
      float tCloud = 1200.0 / max(d.y, 0.035);
      vec2 cp = d.xz * tCloud * 0.00075 + vec2(uWaveT * 0.0045, uWaveT * 0.0018);
      float n = fbm5(cp);
      float thresh = mix(0.68, 0.38, uCloudCov);
      float dens = smoothstep(thresh, thresh + 0.32, n);
      if (dens > 0.001) {
        float nSun = fbm3(cp + uSunDir.xz * 0.12);
        float lit = clamp((n - nSun) * 2.2 + 0.5 + ds * 0.45, 0.0, 1.0);
        float silver = pow(ds, 6.0) * (1.0 - dens * 0.55) * 0.65;
        vec3 cCol = mix(uCloudDark, uCloudLit, lit) + uSunCol * silver * 0.32;
        float horizFade = smoothstep(0.018, 0.20, d.y) * exp(-tCloud * 0.00004);
        col = mix(col, cCol, dens * horizFade * 0.90);
      }
    }

    return col;
  }

  // Analytic ocean waves (6 directional sine waves + 2 noise octaves faded by distance)
  vec3 waveNormal(vec2 xz, float dist, out float sparkleNoise) {
    vec2 g = vec2(0.0);
    // (dirX, dirZ, amplitude, wavelength)
    const vec4 w0 = vec4( 0.88,  0.47, 0.34, 58.0);
    const vec4 w1 = vec4(-0.62,  0.78, 0.22, 31.0);
    const vec4 w2 = vec4( 0.34, -0.94, 0.14, 17.0);
    const vec4 w3 = vec4(-0.92, -0.39, 0.10,  9.5);
    const vec4 w4 = vec4( 0.52,  0.85, 0.07,  6.2);
    const vec4 w5 = vec4(-0.24,  0.97, 0.05,  4.1);
    vec4 ws[6] = vec4[6](w0, w1, w2, w3, w4, w5);

    float fadeHi = exp(-dist / 150.0);
    for (int i = 0; i < 6; i++) {
      vec4 w = ws[i];
      float k = 6.2831853 / w.w;
      float omega = sqrt(9.81 * k) * 0.72;
      float ph = k * dot(w.xy, xz) - omega * uWaveT;
      float atten = (i >= 3) ? fadeHi : exp(-dist / 480.0);
      float slope = w.z * k * cos(ph) * atten;
      g += w.xy * slope;
    }

    // Two gentle noise octaves for fine micro-ripples near camera
    vec2 np = xz * 0.24 + vec2(uWaveT * 0.16, -uWaveT * 0.11);
    float eps = 0.22;
    float h0 = fbm3(np);
    float hx = fbm3(np + vec2(eps, 0.0));
    float hz = fbm3(np + vec2(0.0, eps));
    vec2 ng = vec2(hx - h0, hz - h0) / eps * 0.095 * fadeHi;
    g += ng;
    sparkleNoise = clamp((h0 - 0.35) * 2.2, 0.0, 1.0) * fadeHi;

    return normalize(vec3(-g.x, 1.0, -g.y));
  }

  void main() {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec3 rd = normalize(uCamFwd + ndc.x * uAspect * uTanH * uCamRight + ndc.y * uTanH * uCamUp);
    vec3 ro = uCamPos;

    vec3 col;
    float oceanDist = 1e6;

    if (rd.y >= 0.0) {
      col = sky(rd, true);
    } else {
      float tHit = -ro.y / min(rd.y, -1e-4);
      oceanDist = tHit;
      vec3 hit = ro + rd * tHit;
      float sparkle;
      vec3 N = waveNormal(hit.xz, tHit, sparkle);

      // Ripples from 40 falling hero stars
      vec3 rippleGlow = vec3(0.0);
      if (uRippleOn > 0.5) {
        for (int i = 0; i < 40; i++) {
          vec4 rp = uRipple[i];
          float tau = uFilmT - rp.z;
          if (tau > 0.0 && tau < 4.0) {
            vec2 dv = hit.xz - rp.xy;
            float d = length(dv);
            float rad = 6.0 * tau;
            float band = d - rad;
            float env = exp(-band * band / 2.2) * (1.0 - tau / 4.0);
            if (env > 0.002) {
              vec2 dir = dv / max(d, 0.01);
              N = normalize(N + vec3(-dir.x, 0.0, -dir.y) * sin(band * 2.6) * env * 0.45);
              rippleGlow += vec3(1.0, 0.88, 0.62) * env * 0.85;
            }
          }
        }
      }

      // User interactive ripples (stay mode)
      if (uUserRipOn > 0.5) {
        for (int i = 0; i < 24; i++) {
          vec4 rp = uUserRip[i];
          if (rp.z > 0.0) {
            float tau = uLifeT - rp.z;
            if (tau > 0.0 && tau < 4.5) {
              vec2 dv = hit.xz - rp.xy;
              float d = length(dv);
              float rad = 6.5 * tau;
              float band = d - rad;
              float env = exp(-band * band / 2.6) * (1.0 - tau / 4.5);
              if (env > 0.002) {
                vec2 dir = dv / max(d, 0.01);
                N = normalize(N + vec3(-dir.x, 0.0, -dir.y) * sin(band * 2.5) * env * 0.5);
                rippleGlow += vec3(0.65, 0.90, 1.0) * env * 1.15;
              }
            }
          }
        }
      }

      vec3 R = reflect(rd, N);
      R.y = max(R.y, 0.006);
      vec3 refl = sky(normalize(R), true);

      float NoV = max(dot(N, -rd), 0.0);
      float fres = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);

      float sunDiff = max(dot(N, uSunDir), 0.0);
      vec3 body = uWaterDeep * (uAmbient + sunDiff * 0.85);
      // Warm subsurface scatter on wave crests toward sun
      float sss = pow(max(dot(rd, uSunDir), 0.0), 4.0) * max(1.0 - NoV, 0.0) * smoothstep(-0.08, 0.12, uSunDir.y);
      body += uSunCol * vec3(0.10, 0.35, 0.42) * sss * 0.25;

      col = mix(body, refl, fres);

      // Sun specular glitter path
      if (uSunDir.y > -0.04) {
        vec3 H = normalize(uSunDir - rd);
        float nh = max(dot(N, H), 0.0);
        float spec = pow(nh, 1200.0) * 14.0 + pow(nh, 160.0) * 0.55;
        float spark = 1.0 + uGlitter * (0.4 + 2.4 * sparkle * sparkle);
        col += uSunCol * spec * spark * smoothstep(-0.04, 0.08, uSunDir.y);
      }

      // Ripples glow
      col += rippleGlow;

      // Bioluminescent night sea patches
      if (uSeaGlow > 0.01) {
        float bio = fbm3(hit.xz * 0.045 + vec2(uWaveT * 0.025, -uWaveT * 0.018));
        float bio2 = fbm3(hit.xz * 0.11 - vec2(uWaveT * 0.04, uWaveT * 0.02));
        float bioMask = smoothstep(0.42, 0.78, bio) * (0.4 + 0.6 * bio2);
        col += vec3(0.08, 0.52, 0.72) * bioMask * uSeaGlow * exp(-tHit / 260.0) * 0.55;
      }

      // Whale underwater projected cyan glow pool
      if (uWhaleGlow > 0.005) {
        vec2 ab = uAxisHead.xz - uAxisTail.xz;
        float uT = clamp(dot(hit.xz - uAxisTail.xz, ab) / max(1e-3, dot(ab, ab)), 0.0, 1.0);
        float d2d = length(hit.xz - mix(uAxisTail.xz, uAxisHead.xz, uT));
        float segY = mix(uAxisTail.y, uAxisHead.y, uT);
        float depthAtten = exp(min(segY, 0.0) * 0.06);
        float pool = exp(-d2d * d2d / (15.0 * 15.0)) * depthAtten * uWhaleGlow;
        col += vec3(0.10, 0.72, 0.94) * pool * 0.58;
      }

      // Horizon fog blending seamlessly into the sky horizon
      float fog = 1.0 - exp(-tHit * 0.0028);
      col = mix(col, uHorizon, fog);
    }

    // Soft volumetric whale halo across all rays (smoothly blended across sea level)
    if (uWhaleGlow > 0.005) {
      vec3 bestSeg;
      float dSeg = raySegDist(ro, rd, uAxisTail, uAxisHead, bestSeg);
      float segT = dot(bestSeg - ro, rd);
      if (segT > 0.0 && segT < oceanDist + 24.0) {
        float halo = uWhaleGlow * exp(-dSeg * dSeg / (8.5 * 8.5)) * 0.16;
        float aboveMix = smoothstep(-3.5, 3.5, bestSeg.y);
        vec3 underwaterCol = vec3(0.12, 0.70, 0.92) * exp(min(bestSeg.y, 0.0) * 0.055);
        vec3 aboveCol = vec3(0.55, 0.80, 1.0) * 0.75;
        col += mix(underwaterCol, aboveCol, aboveMix) * halo;
      }
    }

    // Blowhole mist column during the spout
    if (uSpoutGlow > 0.01) {
      vec3 top = uBlowhole + vec3(0.0, 32.0, 0.0);
      vec3 best;
      float d = raySegDist(ro, rd, uBlowhole, top, best);
      float along = clamp((best.y - uBlowhole.y) / 32.0, 0.0, 1.0);
      float w = mix(1.2, 6.5, along);
      float mist = exp(-d * d / (w * w)) * (1.0 - along * 0.75) * smoothstep(0.0, 0.14, along + 0.04);
      col += vec3(0.52, 0.78, 1.0) * mist * uSpoutGlow * 0.24;
    }

    if (uHdr < 0.5) {
      col = col / (1.0 + col);
    }
    fragColor = vec4(max(col, 0.0), 1.0);
  }`;

  /* ---------------------------------------------------------- POINTS SHADER */

  const POINT_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec4 a0; // (kind, seed, tA, tB)
  layout(location = 1) in vec4 a1; // (seaPos.xyz, size)
  layout(location = 2) in vec4 a2; // (whaleLocal.xyz, flag)
  layout(location = 3) in vec4 a3; // (skyDir.xyz, extra)

  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform float uTanH;
  uniform float uAspect;
  uniform float uPxScale;
  uniform float uMaxPtSize;

  uniform float uFilmT;
  uniform float uLifeT;
  uniform float uMoteVis;
  uniform float uCalm;
  uniform float uReflect;

  uniform mat4 uWhale;
  uniform float uWhaleGlow;
  uniform float uFlexPhase;
  uniform vec3 uSpoutOrigin;
  uniform vec3 uSpoutVel;
  uniform vec4 uUser[24];

  out vec3 vCol;
  out float vAlpha;
  out float vBright;

  const vec3 ANCHOR = vec3(0.0, 6.0, 30.0);
  const float WHALE_L = 48.0;
  const float DEG = 0.0174532925;

  vec3 spoutLaunchVel(float seed) {
    float r1 = fract(sin(seed * 127.1 + 311.7) * 43758.5453);
    float r2 = fract(sin(seed * 269.5 + 183.3) * 43758.5453);
    float ang = r1 * 6.2831853;
    float cone = sqrt(r2) * (18.0 * DEG);
    float spd = 20.0 + seed * 14.0;
    return vec3(sin(cone) * cos(ang), cos(cone), sin(cone) * sin(ang)) * spd;
  }

  void main() {
    float kind = a0.x;
    float seed = a0.y;
    float tA = a0.z;
    float tB = a0.w;

    vec3 pos = vec3(0.0);
    vec3 col = vec3(1.0);
    float alpha = 0.0;
    float size = a1.w;
    float bright = 1.0;
    bool allowRefl = false;

    if (kind < 2.5) {
      // Motes: 0 = surface, 1 = spout, 2 = stay
      if (uFilmT >= tA) {
        float sink = clamp((uFilmT - tA) / 4.0, 0.0, 1.0);
        float driftT = (uCalm > 0.5) ? 0.0 : uLifeT;
        pos = vec3(
          a1.x + sin(driftT * 0.31 + seed * 6.283) * 0.8,
          a1.y * sink,
          a1.z + cos(driftT * 0.27 + seed * 5.1) * 0.8
        );
        alpha = uMoteVis;

        // Warm faint daytime vs cool luminous cyan/white underwater at night
        float nightMix = smoothstep(0.25, 0.85, uMoteVis);
        col = mix(vec3(1.0, 0.84, 0.52), vec3(0.55, 0.90, 1.0), nightMix);

        if (kind < 1.5 && uFilmT >= tB) {
          // Gather toward whale surface/body along a gentle upward arc
          float g = smoothstep(tB, tB + 5.0, uFilmT);
          vec3 loc = a2.xyz;
          float flex = (loc.x < 0.0)
            ? 1.2 * pow(-loc.x / (WHALE_L * 0.5), 2.0) * sin(uFlexPhase - 0.12 * loc.x)
            : 0.0;
          loc.y += flex;
          vec3 wPos = (uWhale * vec4(loc, 1.0)).xyz;
          pos = mix(pos, wPos, g);
          pos.y += sin(g * 3.14159265) * 3.5;

          float isEye = (kind < 0.5 && a2.w > 1.5) ? 1.0 : 0.0;
          col = mix(vec3(0.58, 0.92, 1.0), vec3(0.95, 0.98, 1.0), g * 0.65);
          if (isEye > 0.5) {
            col = vec3(1.0, 0.96, 0.82);
            bright = 1.6;
          }
          if (kind > 0.5 && kind < 1.5) {
            // Spout motes dim inside whale until eruption
            alpha *= mix(1.0, 0.18, g);
            // Once spout starts:
            float spoutT = a2.w;
            if (uFilmT >= spoutT) {
              float tau = uFilmT - spoutT;
              vec3 v0 = spoutLaunchVel(seed);
              float drag = (1.0 - exp(-0.6 * tau)) / 0.6;
              vec3 plume = uSpoutOrigin + uSpoutVel * (spoutT - 132.0) + v0 * drag;
              vec3 skyTarget = ANCHOR + a3.xyz * 700.0;
              float k = pow(smoothstep(1.0, 9.0, tau), 2.0);
              pos = mix(plume, skyTarget, k);
              float temp = a3.w;
              vec3 cA = vec3(0.76, 0.88, 1.0);
              vec3 cB = vec3(1.0, 0.98, 0.95);
              vec3 cC = vec3(1.0, 0.90, 0.68);
              col = temp < 0.5 ? mix(cA, cB, temp * 2.0) : mix(cB, cC, (temp - 0.5) * 2.0);
              float flare = 1.3 * exp(-tau * 0.45) + (0.65 + 0.35 * temp) * (1.0 - exp(-tau * 0.45));
              bright = flare;
              alpha = 1.0;
              allowRefl = true;
              size *= mix(1.15, 2.2, k);
            }
          } else {
            // Whale surface motes ride her body and glow warmly/brightly
            float wFade = smoothstep(100.0, 108.0, uFilmT) * (1.0 - smoothstep(158.0, 164.0, uFilmT));
            alpha = mix(alpha, max(0.75, uWhaleGlow) * (isEye > 0.5 ? 1.4 : 1.05), g);
            if (uFilmT > 158.0) alpha *= (1.0 - smoothstep(158.0, 164.0, uFilmT));
            bright = mix(0.95, isEye > 0.5 ? 1.7 : 1.15, g) * max(0.25, wFade);
            allowRefl = (pos.y > 0.5);
          }
        } else if (kind > 1.5) {
          // Stay motes fade gently after 158..164
          alpha *= (1.0 - smoothstep(158.0, 164.0, uFilmT));
        }

        // Underwater cyan tint & depth fade
        if (pos.y < 0.0) {
          alpha *= exp(0.12 * pos.y);
          col = mix(col, vec3(0.25, 0.85, 1.0), 0.35);
        }

        // Gentle shimmer
        float shim = (uCalm > 0.5) ? 1.0 : (0.78 + 0.22 * sin(uLifeT * (2.2 + seed * 3.8) + seed * 51.0));
        size *= shim;
      }
    } else if (kind < 4.5) {
      // Hero falling star head (3) and trails (4)
      float fallT = tA;
      float dur = max(0.2, tB);
      float k = a2.w;
      float rawP = (uFilmT - fallT) / dur - k * 0.032;
      if (rawP >= 0.0 && rawP <= 1.02) {
        float p = clamp(rawP, 0.0, 1.0);
        vec3 start = ANCHOR + a3.xyz * 700.0;
        vec3 end = vec3(a1.x, 0.0, a1.z);
        float ease = pow(p, 1.7);
        pos = mix(start, end, ease);
        pos.x += sin(p * 3.14159265) * a2.x;
        pos.y += sin(p * 3.14159265) * 18.0;
        col = vec3(1.0, 0.90, 0.68);
        float trailA = (k < 0.5) ? 1.0 : (k < 1.5 ? 0.60 : (k < 2.5 ? 0.35 : 0.15));
        float endFade = (k < 0.5) ? (1.0 - smoothstep(0.90, 1.02, rawP)) : 1.0;
        alpha = trailA * endFade;
        bright = a3.w * (k < 0.5 ? 1.45 : 0.95);
        allowRefl = true;
      }
    } else if (kind < 5.5) {
      // Kept star (5) resting beneath the deep water from 156
      if (uFilmT >= tA) {
        pos = a1.xyz;
        float appear = smoothstep(156.0, 160.0, uFilmT);
        float pulse = (uCalm > 0.5) ? 1.0 : (0.78 + 0.22 * sin(uLifeT * (6.2831853 / 4.0)));
        col = vec3(1.0, 0.92, 0.66);
        alpha = appear * 1.1;
        bright = 1.65 * pulse;
        size *= pulse;
      }
    } else {
      // User stars (6) spawned by tapping the sea in stay mode
      int idx = clamp(int(seed + 0.5), 0, 23);
      vec4 us = uUser[idx];
      if (us.w > 0.0) {
        float tau = uLifeT - us.w;
        if (tau >= 0.0) {
          float u = clamp(tau / 6.0, 0.0, 1.0);
          float e = u * u * (3.0 - 2.0 * u);
          float az = (fract(sin(float(idx) * 12.9898 + us.x) * 43758.54) * 2.0 - 1.0) * 0.9;
          float el = 0.28 + fract(sin(float(idx) * 78.233 + us.z) * 19341.2) * 0.72;
          vec3 skyTarget = ANCHOR + vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el)) * 700.0;
          pos = mix(us.xyz, skyTarget, e * e);
          pos.y += sin(u * 3.14159265) * 14.0;
          col = mix(vec3(0.66, 0.92, 1.0), vec3(1.0, 0.93, 0.72), a3.w);
          alpha = smoothstep(0.0, 0.25, tau);
          bright = 1.45 * exp(-tau * 0.16) + 0.95;
          size *= mix(1.2, 2.2, e);
          allowRefl = true;
        }
      }
    }

    if (uReflect > 0.5) {
      if (!allowRefl || pos.y <= 0.5) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        vAlpha = 0.0;
        vCol = vec3(0.0);
        vBright = 0.0;
        return;
      }
      pos.y = -pos.y;
      alpha *= 0.30;
    }

    if (alpha <= 0.002) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vCol = vec3(0.0);
      vBright = 0.0;
      return;
    }

    vec3 rel = pos - uCamPos;
    float z = dot(rel, uCamFwd);
    if (z < 0.2) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vCol = vec3(0.0);
      vBright = 0.0;
      return;
    }

    float cx = dot(rel, uCamRight) / (z * uTanH * uAspect);
    float cy = dot(rel, uCamUp) / (z * uTanH);
    gl_Position = vec4(cx, cy, 0.0, 1.0);
    gl_PointSize = clamp(size * uPxScale / z, 1.5, uMaxPtSize);
    vCol = col;
    vAlpha = alpha;
    vBright = bright;
  }`;

  const POINT_FRAG = `#version 300 es
  precision highp float;
  in vec3 vCol;
  in float vAlpha;
  in float vBright;
  uniform float uHdr;
  out vec4 fragColor;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    float core = exp(-r2 * 115.0);
    float halo = exp(-r2 * 18.0) * 0.22;
    float spikes = 0.0;
    if (vBright > 0.9) {
      float sx = exp(-abs(p.y) * 44.0) * exp(-abs(p.x) * 7.5);
      float sy = exp(-abs(p.x) * 44.0) * exp(-abs(p.y) * 7.5);
      spikes = (sx + sy) * 0.26 * (vBright - 0.75);
    }
    vec3 col = vCol * vBright * vAlpha * (core + halo + spikes);
    if (uHdr < 0.5) col = col / (1.0 + col * 0.65);
    fragColor = vec4(col, 1.0);
  }`;

  /* ---------------------------------------------------------- BLOOM SHADERS */

  const BRIGHT_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uTex;
  void main() {
    vec3 c = texture(uTex, vUv).rgb;
    float l = max(max(c.r, c.g), c.b);
    float thresh = 0.95;
    float knee = 0.45;
    float soft = clamp((l - thresh + knee) / (2.0 * knee), 0.0, 1.0);
    soft = soft * soft * knee;
    float contrib = max(soft, l - thresh) / max(l, 1e-4);
    fragColor = vec4(c * contrib, 1.0);
  }`;

  const BLUR_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uTex;
  uniform vec2 uDir;
  void main() {
    vec3 sum = texture(uTex, vUv).rgb * 0.227027;
    sum += texture(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
    sum += texture(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
    sum += texture(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
    sum += texture(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
    fragColor = vec4(sum, 1.0);
  }`;

  /* -------------------------------------------------------- COMPOSITE SHADER */

  const COMP_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uScene;
  uniform sampler2D uBloom1;
  uniform sampler2D uBloom2;
  uniform vec2 uCanvasRes;
  uniform float uExposure;
  uniform float uHasBloom;
  uniform float uLetterbox;
  uniform float uFade;
  uniform float uTime;
  uniform float uCalm;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec3 aces(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    // Letterbox bars (2.2:1 when aspect > 1.3)
    float aspect = uCanvasRes.x / max(1.0, uCanvasRes.y);
    float barFrac = 0.0;
    if (aspect > 1.3) {
      float targetH = uCanvasRes.x / 2.2;
      barFrac = max(0.0, (1.0 - targetH / uCanvasRes.y) * 0.5) * uLetterbox;
    }
    if (vUv.y < barFrac || vUv.y > 1.0 - barFrac) {
      fragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    // Subtle radial chromatic aberration (<= 0.6 px at corners)
    vec2 fromC = vUv - 0.5;
    vec2 ca = fromC * (1.2 / max(uCanvasRes, vec2(1.0)));
    vec3 col;
    if (uHasBloom > 0.5) {
      col.r = texture(uScene, vUv + ca).r;
      col.g = texture(uScene, vUv).g;
      col.b = texture(uScene, vUv - ca).b;
      vec3 b = texture(uBloom1, vUv).rgb * 0.62 + texture(uBloom2, vUv).rgb * 0.52;
      col = aces(col * uExposure + b * 0.55);
    } else {
      col = texture(uScene, vUv).rgb;
      col = clamp(col * (0.95 + 0.1 * uExposure), 0.0, 1.0);
    }

    col = pow(max(col, 0.0), vec3(1.0 / 2.2));
    // Gentle vignette
    col *= 1.0 - 0.34 * dot(fromC, fromC) * 1.5;
    // Fine film grain
    float gt = (uCalm > 0.5) ? 0.0 : fract(uTime * 11.7);
    col += (hash12(gl_FragCoord.xy + gt * 197.0) - 0.5) * 0.018;
    col = clamp(col, 0.0, 1.0) * uFade;
    fragColor = vec4(col, 1.0);
  }`;

  /* --------------------------------------------------------------- helpers */

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(sh) || 'Shader error';
      gl.deleteShader(sh);
      throw new Error(msg);
    }
    return sh;
  }

  function link(gl, vsSrc, fsSrc) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Link error');
    }
    return prog;
  }

  function makeFBO(gl, w, h, isFloat) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (isFloat) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, tex, w, h, ok };
  }

  function freeFBO(gl, obj) {
    if (!obj) return;
    gl.deleteFramebuffer(obj.fbo);
    gl.deleteTexture(obj.tex);
  }

  function norm3(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function cross3(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function camBasis(pos, target) {
    const fwd = norm3([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
    const right = norm3(cross3([0, 1, 0], fwd));
    const up = cross3(fwd, right);
    return { fwd, right, up };
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false
      });
      if (!gl) throw new Error('WebGL 2 unavailable');
      this.gl = gl;

      this.pt = Particles || (root.Tide && root.Tide.Particles);
      this.tl = Timeline || (root.Tide && root.Tide.Timeline);

      const range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
      this.maxPtSize = Math.min(48.0, range ? range[1] : 48.0);

      // Test float FBO capability safely
      this.useFloat = false;
      if (gl.getExtension('EXT_color_buffer_float')) {
        const probe = makeFBO(gl, 8, 8, true);
        if (probe.ok) this.useFloat = true;
        freeFBO(gl, probe);
      }

      this.progScene = link(gl, FULL_VERT, SCENE_FRAG);
      this.progPoint = link(gl, POINT_VERT, POINT_FRAG);
      this.progBright = link(gl, FULL_VERT, BRIGHT_FRAG);
      this.progBlur = link(gl, FULL_VERT, BLUR_FRAG);
      this.progComp = link(gl, FULL_VERT, COMP_FRAG);

      this.fullVao = gl.createVertexArray();

      // Particle VAO / VBO (4 vec4 attributes, stride = 16 floats = 64 bytes)
      this.ptVao = gl.createVertexArray();
      gl.bindVertexArray(this.ptVao);
      this.ptVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ptVbo);
      gl.bufferData(gl.ARRAY_BUFFER, this.pt.data, gl.STATIC_DRAW);
      const strideB = 16 * 4;
      for (let loc = 0; loc < 4; loc++) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, strideB, loc * 16);
      }
      gl.bindVertexArray(null);

      // Cache uniform locations
      const mapU = (prog, list) => {
        const o = {};
        for (const k of list) o[k] = gl.getUniformLocation(prog, k);
        return o;
      };
      this.uS = mapU(this.progScene, [
        'uRes', 'uCamPos', 'uCamFwd', 'uCamRight', 'uCamUp', 'uTanH', 'uAspect',
        'uSunDir', 'uZenith', 'uHorizon', 'uSunGlow', 'uSunCol', 'uCloudLit', 'uCloudDark', 'uWaterDeep', 'uAmbient',
        'uStarAmt', 'uGlitter', 'uSeaGlow', 'uAurora', 'uCloudCov', 'uWaveT', 'uLifeT', 'uFilmT', 'uCalm',
        'uAxisTail', 'uAxisHead', 'uWhaleGlow', 'uBlowhole', 'uSpoutGlow',
        'uRippleOn', 'uRipple', 'uUserRipOn', 'uUserRip', 'uHdr'
      ]);
      this.uP = mapU(this.progPoint, [
        'uCamPos', 'uCamFwd', 'uCamRight', 'uCamUp', 'uTanH', 'uAspect', 'uPxScale', 'uMaxPtSize',
        'uFilmT', 'uLifeT', 'uMoteVis', 'uCalm', 'uReflect',
        'uWhale', 'uWhaleGlow', 'uFlexPhase', 'uSpoutOrigin', 'uSpoutVel', 'uUser', 'uHdr'
      ]);
      this.uBr = mapU(this.progBright, ['uTex']);
      this.uBl = mapU(this.progBlur, ['uTex', 'uDir']);
      this.uC = mapU(this.progComp, ['uScene', 'uBloom1', 'uBloom2', 'uCanvasRes', 'uExposure', 'uHasBloom', 'uLetterbox', 'uFade', 'uTime', 'uCalm']);

      this.renderScale = 0.75;
      this.cw = 1; this.ch = 1;
      this.fboScene = null;
      this.fboB1A = null; this.fboB1B = null;
      this.fboB2A = null; this.fboB2B = null;
      this.zeroUsers = new Float32Array(24 * 4);
      this.zeroUserRip = new Float32Array(24 * 4);
    }

    setScale(s) {
      const ns = Math.max(0.4, Math.min(1.0, s));
      if (Math.abs(ns - this.renderScale) > 0.01) {
        this.renderScale = ns;
        this.rebuildFBOs();
      }
    }

    resize(cssW, cssH, dpr) {
      const s = Math.min(dpr || 1, 2);
      const cw = Math.max(1, Math.round(cssW * s));
      const ch = Math.max(1, Math.round(cssH * s));
      if (cw === this.cw && ch === this.ch && this.fboScene) return;
      this.cw = cw; this.ch = ch;
      this.canvas.width = cw;
      this.canvas.height = ch;
      this.rebuildFBOs();
    }

    rebuildFBOs() {
      const gl = this.gl;
      freeFBO(gl, this.fboScene);
      freeFBO(gl, this.fboB1A); freeFBO(gl, this.fboB1B);
      freeFBO(gl, this.fboB2A); freeFBO(gl, this.fboB2B);

      const sw = Math.max(16, Math.round(this.cw * this.renderScale));
      const sh = Math.max(16, Math.round(this.ch * this.renderScale));
      this.fboScene = makeFBO(gl, sw, sh, this.useFloat);
      if (this.useFloat) {
        const b1w = Math.max(8, sw >> 2), b1h = Math.max(8, sh >> 2);
        const b2w = Math.max(4, sw >> 3), b2h = Math.max(4, sh >> 3);
        this.fboB1A = makeFBO(gl, b1w, b1h, true);
        this.fboB1B = makeFBO(gl, b1w, b1h, true);
        this.fboB2A = makeFBO(gl, b2w, b2h, true);
        this.fboB2B = makeFBO(gl, b2w, b2h, true);
      } else {
        this.fboB1A = this.fboB1B = this.fboB2A = this.fboB2B = null;
      }
    }

    render(f, opts) {
      const gl = this.gl;
      const o = opts || {};
      const waveT = o.waveT != null ? o.waveT : f.t;
      const lifeT = o.lifeT != null ? o.lifeT : f.t;
      const filmT = o.filmT != null ? o.filmT : f.t;
      const calm = o.calm ? 1.0 : 0.0;
      const users = o.users || this.zeroUsers;
      const userRipples = o.userRipples || this.zeroUserRip;

      const aspect = this.cw / Math.max(1, this.ch);
      const tanH = Math.tan(((f.cam.fov || 50) * Math.PI) / 360);
      const b = camBasis(f.cam.pos, f.cam.target);
      const w = f.whale;
      const p = f.palette;
      const hdrFlag = this.useFloat ? 1.0 : 0.0;

      // 1. Scene pass -> fboScene
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboScene.fbo);
      gl.viewport(0, 0, this.fboScene.w, this.fboScene.h);
      gl.disable(gl.BLEND);
      gl.useProgram(this.progScene);
      gl.bindVertexArray(this.fullVao);

      const uS = this.uS;
      gl.uniform2f(uS.uRes, this.fboScene.w, this.fboScene.h);
      gl.uniform3fv(uS.uCamPos, f.cam.pos);
      gl.uniform3fv(uS.uCamFwd, b.fwd);
      gl.uniform3fv(uS.uCamRight, b.right);
      gl.uniform3fv(uS.uCamUp, b.up);
      gl.uniform1f(uS.uTanH, tanH);
      gl.uniform1f(uS.uAspect, aspect);
      gl.uniform3fv(uS.uSunDir, f.sunDir);
      gl.uniform3fv(uS.uZenith, p.zenith);
      gl.uniform3fv(uS.uHorizon, p.horizon);
      gl.uniform3fv(uS.uSunGlow, p.sunGlow);
      gl.uniform3fv(uS.uSunCol, p.sunCol);
      gl.uniform3fv(uS.uCloudLit, p.cloudLit);
      gl.uniform3fv(uS.uCloudDark, p.cloudDark);
      gl.uniform3fv(uS.uWaterDeep, p.waterDeep);
      gl.uniform1f(uS.uAmbient, p.ambient);
      gl.uniform1f(uS.uStarAmt, f.starAmt);
      gl.uniform1f(uS.uGlitter, f.glitter);
      gl.uniform1f(uS.uSeaGlow, f.seaGlow);
      gl.uniform1f(uS.uAurora, f.aurora);
      gl.uniform1f(uS.uCloudCov, f.cloudCov);
      gl.uniform1f(uS.uWaveT, waveT);
      gl.uniform1f(uS.uLifeT, lifeT);
      gl.uniform1f(uS.uFilmT, filmT);
      gl.uniform1f(uS.uCalm, calm);
      gl.uniform3fv(uS.uAxisTail, w.axisTail);
      gl.uniform3fv(uS.uAxisHead, w.axisHead);
      gl.uniform1f(uS.uWhaleGlow, w.glow);
      gl.uniform3fv(uS.uBlowhole, w.blowhole);
      gl.uniform1f(uS.uSpoutGlow, f.spoutGlow);
      gl.uniform1f(uS.uRippleOn, (filmT >= 14 && filmT <= 42) ? 1.0 : 0.0);
      gl.uniform4fv(uS.uRipple, this.pt.RIPPLE_VECS);
      gl.uniform1f(uS.uUserRipOn, o.userRipples ? 1.0 : 0.0);
      gl.uniform4fv(uS.uUserRip, userRipples);
      gl.uniform1f(uS.uHdr, hdrFlag);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2. Additive Points pass (reflections + primary) -> fboScene
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(this.progPoint);
      gl.bindVertexArray(this.ptVao);

      const uP = this.uP;
      gl.uniform3fv(uP.uCamPos, f.cam.pos);
      gl.uniform3fv(uP.uCamFwd, b.fwd);
      gl.uniform3fv(uP.uCamRight, b.right);
      gl.uniform3fv(uP.uCamUp, b.up);
      gl.uniform1f(uP.uTanH, tanH);
      gl.uniform1f(uP.uAspect, aspect);
      gl.uniform1f(uP.uPxScale, this.fboScene.h * 0.24 / tanH);
      gl.uniform1f(uP.uMaxPtSize, this.maxPtSize);
      gl.uniform1f(uP.uFilmT, filmT);
      gl.uniform1f(uP.uLifeT, lifeT);
      gl.uniform1f(uP.uMoteVis, f.moteVis);
      gl.uniform1f(uP.uCalm, calm);
      gl.uniformMatrix4fv(uP.uWhale, false, w.matrix);
      gl.uniform1f(uP.uWhaleGlow, w.glow);
      gl.uniform1f(uP.uFlexPhase, w.flexPhase);
      gl.uniform3fv(uP.uSpoutOrigin, this.tl.SPOUT_ORIGIN);
      gl.uniform3fv(uP.uSpoutVel, this.tl.SPOUT_VEL);
      gl.uniform4fv(uP.uUser, users);
      gl.uniform1f(uP.uHdr, hdrFlag);

      // Reflection pass
      gl.uniform1f(uP.uReflect, 1.0);
      gl.drawArrays(gl.POINTS, 0, this.pt.TOTAL);
      // Primary pass
      gl.uniform1f(uP.uReflect, 0.0);
      gl.drawArrays(gl.POINTS, 0, this.pt.TOTAL);
      gl.disable(gl.BLEND);

      // 3. Dual-level separable bloom (HDR float path)
      gl.bindVertexArray(this.fullVao);
      if (this.useFloat) {
        gl.useProgram(this.progBright);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB1A.fbo);
        gl.viewport(0, 0, this.fboB1A.w, this.fboB1A.h);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
        gl.uniform1i(this.uBr.uTex, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Blur level 1
        gl.useProgram(this.progBlur);
        gl.uniform1i(this.uBl.uTex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB1B.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.fboB1A.tex);
        gl.uniform2f(this.uBl.uDir, 1.0 / this.fboB1A.w, 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB1A.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.fboB1B.tex);
        gl.uniform2f(this.uBl.uDir, 0.0, 1.0 / this.fboB1A.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Blur level 2 (1/8 res)
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB2A.fbo);
        gl.viewport(0, 0, this.fboB2A.w, this.fboB2A.h);
        gl.bindTexture(gl.TEXTURE_2D, this.fboB1A.tex);
        gl.uniform2f(this.uBl.uDir, 0.0, 1.0 / this.fboB2A.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB2B.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.fboB2A.tex);
        gl.uniform2f(this.uBl.uDir, 1.0 / this.fboB2A.w, 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB2A.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.fboB2B.tex);
        gl.uniform2f(this.uBl.uDir, 0.0, 1.0 / this.fboB2A.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // 4. Composite to canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.cw, this.ch);
      gl.useProgram(this.progComp);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
      gl.uniform1i(this.uC.uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.useFloat ? this.fboB1A.tex : this.fboScene.tex);
      gl.uniform1i(this.uC.uBloom1, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.useFloat ? this.fboB2A.tex : this.fboScene.tex);
      gl.uniform1i(this.uC.uBloom2, 2);
      gl.uniform2f(this.uC.uCanvasRes, this.cw, this.ch);
      gl.uniform1f(this.uC.uExposure, f.exposure);
      gl.uniform1f(this.uC.uHasBloom, hdrFlag);
      gl.uniform1f(this.uC.uLetterbox, o.letterbox != null ? o.letterbox : f.letterbox);
      gl.uniform1f(this.uC.uFade, f.fade);
      gl.uniform1f(this.uC.uTime, lifeT);
      gl.uniform1f(this.uC.uCalm, calm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  root.Tide = root.Tide || {};
  root.Tide.Renderer = Renderer;
  if (typeof module !== 'undefined') module.exports = Renderer;
})(typeof window !== 'undefined' ? window : globalThis);
