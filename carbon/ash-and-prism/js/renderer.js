/*
 * renderer.js — Multi-pass WebGL2 Cinema Engine for "Ash & Prism" (Carbon · Z = 6).
 *
 *   Pass 1: Full-screen physical material shader + exact analytical 18-facet
 *           Tolkowsky brilliant diamond ray-tracer with 7-band Cauchy dispersion
 *           and volumetric caustic light shafts.
 *   Pass 2: Instanced 3D molecular bonds (SDF capsules) & atoms (bokeh spheres)
 *           from zero-GC pre-allocated Float32Arrays.
 *   Pass 3: Half-res separable bloom (with automatic RGBA16F → RGBA8 fallback)
 *           + ACES filmic tone-mapping + mineral grain & hash dithering.
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});
  const Lattice = Carbon.Lattice;

  /* ------------------------------------------------------------------------
   * GLSL Shaders
   * ------------------------------------------------------------------------ */
  const QUAD_VS = `#version 300 es
  layout(location = 0) in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const SCENE_FS = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outColor;

  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_anim;
  uniform float u_weights[6];
  uniform vec3 u_alphas[3];
  uniform float u_alphaFlash;
  uniform float u_alphaWave;
  uniform vec3 u_camPos;
  uniform vec3 u_camRight;
  uniform vec3 u_camUp;
  uniform vec3 u_camFwd;
  uniform float u_fov;
  uniform vec2 u_pointer;
  uniform float u_crystalYaw;
  uniform float u_crystalPitch;
  uniform float u_crystalOpen;
  uniform float u_hdrScale;
  uniform float u_calm;

  const float PI = 3.14159265359;

  mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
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
      v += a * vnoise(p);
      p = m * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Project 3D world point to aspect-corrected screen space
  vec2 projWorld(vec3 wp) {
    vec3 rel = wp - u_camPos;
    float z = dot(rel, u_camFwd);
    if (z <= 0.1) return vec2(99.0);
    float tanH = tan(u_fov * 0.5);
    float aspect = u_res.x / max(1.0, u_res.y);
    return vec2(dot(rel, u_camRight) / (z * tanH * aspect), dot(rel, u_camUp) / (z * tanH));
  }

  // Crisp organic circular starfield (no square grid blocks!)
  float starLayer(vec2 p, float scale, float seedOff, float t) {
    vec2 sp = p * scale;
    vec2 id = floor(sp);
    vec2 gv = fract(sp) - 0.5;
    float rnd = hash21(id + seedOff);
    if (rnd < 0.86) return 0.0;
    vec2 off = vec2(hash21(id + seedOff + 13.7), hash21(id + seedOff + 41.3)) - 0.5;
    float d = length(gv - off * 0.68);
    float twinkle = 0.65 + 0.35 * sin(t * (0.9 + rnd * 1.8) + rnd * 50.0);
    float core = exp(-d * d * 240.0);
    float halo = exp(-d * 18.0) * 0.16;
    return (core + halo) * twinkle * smoothstep(0.86, 1.0, rnd);
  }

  float starField(vec2 p, float t) {
    return starLayer(p, 14.0, 1.3, t) * 0.95 + starLayer(p, 29.0, 7.9, t * 0.8) * 0.55;
  }

  /* ---------------- Movement I: Triple-Alpha Stellar Nebula ---------------- */
  vec3 bgHoyle(vec2 p, float t) {
    vec2 q = vec2(fbm(p * 1.45 + vec2(0.0, t * 0.06)), fbm(p * 1.45 + vec2(4.2, -t * 0.05)));
    float n = fbm(p * 1.8 + 1.6 * q + vec2(t * 0.03, 0.0));
    float r = length(p);

    vec3 col = vec3(0.014, 0.015, 0.024);
    col += mix(vec3(0.11, 0.045, 0.020), vec3(0.28, 0.13, 0.045), smoothstep(0.25, 0.85, n)) * exp(-r * 0.98) * 0.68;

    // Glowing embers anchored to the exact 3D alpha clusters
    vec2 sp = (v_uv * 2.0 - 1.0);
    for (int i = 0; i < 3; i++) {
      vec2 ap = projWorld(u_alphas[i]);
      float d = length((sp - ap) * vec2(u_res.x / max(1.0, u_res.y), 1.0));
      col += vec3(1.0, 0.58, 0.18) * exp(-d * 6.8) * (0.45 + 0.52 * u_alphaFlash);
      col += vec3(1.0, 0.86, 0.58) * exp(-d * 20.0) * (0.32 + 0.62 * u_alphaFlash);
    }

    // Shockwave ring emitted at t = 15.0s (Hoyle resonance lock)
    if (u_alphaWave > 0.001 && u_alphaWave < 0.99) {
      float ringR = u_alphaWave * 1.65;
      float ring = exp(-pow((r - ringR) * 16.0, 2.0)) * (1.0 - u_alphaWave);
      float damp = mix(1.0, 0.55, u_calm);
      col += vec3(1.0, 0.72, 0.28) * ring * 1.15 * damp;
    }

    // Delicate round deep-field starlight
    col += vec3(0.95, 0.89, 0.78) * starField(p, t) * 0.85;
    return col;
  }

  /* ---------------- Movement II: Warm Cave-Stone & Sumi Ink ---------------- */
  vec3 bgSumi(vec2 p, float t) {
    float fiber = fbm(p * vec2(2.6, 12.0)) * 0.5 + fbm(p * vec2(14.0, 2.4)) * 0.5;
    float stone = fbm(p * 3.1 + 2.4);
    float lightFall = exp(-length(p - u_pointer * 0.25) * 1.05);

    // Warm mineral parchment-stone undertone lit by low ochre hearth
    vec3 parchment = mix(vec3(0.085, 0.070, 0.056), vec3(0.24, 0.19, 0.135), stone * 0.6 + fiber * 0.4);
    parchment *= 0.62 + 0.72 * lightFall;

    // Spreading capillary sumi soot blotch with wet edge sheen
    float lt = clamp((u_time - 30.0) / 30.0, 0.0, 1.0);
    if (u_time < 28.0 || u_time > 62.0) lt = 0.55;
    float warp = fbm(p * 2.5 + vec2(t * 0.04, -t * 0.03));
    float dInk = length(p * vec2(0.88, 1.12)) + (warp - 0.5) * 0.58;
    float radius = 0.18 + lt * 0.72;
    float inkMask = smoothstep(radius, radius - 0.16, dInk);
    float wetEdge = exp(-pow((dInk - (radius - 0.06)) * 16.0, 2.0));

    vec3 inkCol = vec3(0.014, 0.014, 0.018);
    vec3 col = mix(parchment, inkCol, inkMask * 0.86);
    col += vec3(0.88, 0.72, 0.48) * wetEdge * 0.16 * (0.6 + 0.4 * lightFall);
    return col;
  }

  /* ---------------- Movement III: Anisotropic Brushed Graphite ------------- */
  vec3 bgGraphene(vec2 p, float t) {
    float grain = fbm(vec2(p.x * 24.0, p.y * 2.2));
    float sheen = exp(-pow(dot(normalize(vec2(0.85, 0.52)), p - u_pointer * 0.45) * 1.45, 2.0));

    // Faint hexagonal interference moiré echoing the graphene lattice
    vec2 hp = p * 3.8;
    float hex = abs(sin(hp.x * 1.732 + t * 0.12)) * abs(sin((hp.x * 0.866 + hp.y * 1.5) - t * 0.09)) * abs(sin((hp.x * 0.866 - hp.y * 1.5) + t * 0.07));
    float moire = smoothstep(0.08, 0.0, hex);

    vec3 col = vec3(0.022, 0.028, 0.044);
    col += vec3(0.065, 0.095, 0.15) * (0.35 + 0.65 * grain) * (0.45 + 0.75 * sheen);
    col += vec3(0.32, 0.58, 0.86) * moire * 0.075 * exp(-length(p) * 0.75);
    return col;
  }

  /* ---------------- Movement IV: Geodesic Architectural Field -------------- */
  vec3 bgFullerene(vec2 p, float t) {
    vec3 col = mix(vec3(0.018, 0.022, 0.036), vec3(0.048, 0.034, 0.042), clamp(0.5 - p.y * 0.5, 0.0, 1.0));
    float r = length(p);
    // Warm copper geodesic back-halo + delicate radial compass rings
    col += vec3(0.38, 0.17, 0.09) * exp(-r * 1.65) * 0.48;
    float rings = smoothstep(0.012, 0.0, abs(fract(r * 3.2 - t * 0.04) - 0.5));
    col += vec3(0.90, 0.58, 0.36) * rings * 0.035 * exp(-r * 0.9);
    float radial = smoothstep(0.018, 0.0, abs(sin(atan(p.y, p.x) * 6.0)));
    col += vec3(0.56, 0.74, 0.88) * radial * 0.024 * smoothstep(0.25, 1.35, r) * exp(-r * 0.8);
    return col;
  }

  /* ---------------- Movement V: Analytical Tolkowsky Diamond --------------- */
  // Returns plane normal (xyz) and distance (w) for 18 convex facets:
  //   0: top table, 1: bottom culet, 2..9: 8 crown bezels (34.5°), 10..17: 8 pavilion mains (40.75°)
  vec4 getFacetPlane(int i) {
    if (i == 0) return vec4(0.0, 1.0, 0.0, 0.54);
    if (i == 1) return vec4(0.0, -1.0, 0.0, 0.78);
    if (i < 10) {
      float a = float(i - 2) * (PI * 0.25);
      float tilt = 0.6021386; // 34.5 deg
      return vec4(sin(tilt) * cos(a), cos(tilt), sin(tilt) * sin(a), 0.77);
    }
    float a = (float(i - 10) + 0.5) * (PI * 0.25);
    float tilt = 0.7112217; // 40.75 deg
    return vec4(sin(tilt) * cos(a), -cos(tilt), sin(tilt) * sin(a), 0.72);
  }

  // Exact convex-polyhedron entry intersection (returns hit t, normal)
  bool intersectCrystal(vec3 ro, vec3 rd, out float tEnter, out vec3 nEnter) {
    float tMin = -1e9;
    float tMax = 1e9;
    vec3 nBest = vec3(0.0, 1.0, 0.0);
    for (int i = 0; i < 18; i++) {
      vec4 pl = getFacetPlane(i);
      float denom = dot(pl.xyz, rd);
      float num = pl.w - dot(pl.xyz, ro);
      if (abs(denom) < 1e-6) {
        if (num < 0.0) return false;
      } else {
        float t = num / denom;
        if (denom < 0.0) {
          if (t > tMin) { tMin = t; nBest = pl.xyz; }
        } else {
          if (t < tMax) { tMax = t; }
        }
        if (tMin > tMax) return false;
      }
    }
    if (tMax < 0.0 || tMin < 0.0) return false;
    tEnter = tMin;
    nEnter = nBest;
    return true;
  }

  // Exact convex-polyhedron exit intersection from interior point
  bool exitCrystal(vec3 ro, vec3 rd, out float tExit, out vec3 nExit) {
    float tMin = 1e9;
    vec3 nBest = vec3(0.0, -1.0, 0.0);
    bool found = false;
    for (int i = 0; i < 18; i++) {
      vec4 pl = getFacetPlane(i);
      float denom = dot(pl.xyz, rd);
      if (denom > 1e-5) {
        float t = (pl.w - dot(pl.xyz, ro)) / denom;
        if (t > 0.0005 && t < tMin) {
          tMin = t;
          nBest = pl.xyz;
          found = true;
        }
      }
    }
    tExit = tMin;
    nExit = nBest;
    return found;
  }

  // High-contrast dark-field studio light rig for dramatic diamond scintillation & fire
  vec3 studioEnv(vec3 dir, vec3 keyDir) {
    float key = pow(max(dot(dir, keyDir), 0.0), 48.0) * 8.5;
    float rim1 = pow(max(dot(dir, normalize(vec3(-0.78, 0.42, 0.42))), 0.0), 28.0) * 4.2;
    float rim2 = pow(max(dot(dir, normalize(vec3(0.42, -0.72, 0.52))), 0.0), 22.0) * 3.4;
    float stripA = smoothstep(0.11, 0.0, abs(dir.x * 0.82 + dir.y * 0.57 - 0.18)) * 1.35;
    float stripB = smoothstep(0.09, 0.0, abs(dir.y - 0.28)) * 1.1;
    // Deep obsidian floor so unlit facets stay ink-dark against blazing reflections
    float sky = 0.015 + 0.035 * smoothstep(-0.3, 0.9, dir.y);
    return vec3(
      key + rim1 * 0.45 + rim2 * 1.15 + stripA * 0.85 + stripB * 0.95 + sky * 0.65,
      key * 0.98 + rim1 * 0.95 + rim2 * 0.72 + stripA * 0.92 + stripB * 0.98 + sky * 0.80,
      key * 0.96 + rim1 * 1.25 + rim2 * 0.92 + stripA * 1.08 + stripB * 1.08 + sky * 1.15
    );
  }

  // Saturated jewel 7-band visible spectrum RGB weights
  vec3 bandWeight(int b) {
    if (b == 0) return vec3(0.62, 0.02, 0.01); // ruby red
    if (b == 1) return vec3(0.38, 0.16, 0.00); // fire amber
    if (b == 2) return vec3(0.18, 0.30, 0.01); // canary gold
    if (b == 3) return vec3(0.00, 0.42, 0.12); // emerald green
    if (b == 4) return vec3(0.00, 0.18, 0.38); // electric cyan
    if (b == 5) return vec3(0.02, 0.02, 0.44); // royal sapphire
    return vec3(0.16, 0.00, 0.36);             // prism violet
  }

  vec3 bgDiamond(vec2 p, float t) {
    float open = u_crystalOpen;
    vec3 col = vec3(0.014, 0.018, 0.030);

    // Subtle atmospheric radial lift behind the crystal
    float bgDist = length(p);
    col += vec3(0.055, 0.078, 0.12) * exp(-bgDist * 1.35) * (0.4 + 0.6 * open);

    // Construct camera ray
    float tanH = tan(u_fov * 0.5);
    vec3 rdWorld = normalize(u_camFwd + p.x * u_camRight * tanH + p.y * u_camUp * tanH);
    vec3 roWorld = u_camPos;

    // Transform ray into diamond crystal local space
    mat2 ry = rot2(u_crystalYaw);
    mat2 rx = rot2(u_crystalPitch);
    vec3 ro = roWorld * 1.05;
    vec3 rd = rdWorld;
    ro.yz = rx * ro.yz; rd.yz = rx * rd.yz;
    ro.xz = ry * ro.xz; rd.xz = ry * rd.xz;

    vec3 keyDir = normalize(vec3(0.58 + u_pointer.x * 0.35, 0.66 - u_pointer.y * 0.25, 0.48));
    keyDir.yz = rx * keyDir.yz;
    keyDir.xz = ry * keyDir.xz;

    // Volumetric spectral caustic shafts fanning behind the crystal
    float ang = atan(p.y, p.x);
    float shaftGlow = 0.0;
    vec3 shaftCol = vec3(0.0);
    for (int b = 0; b < 7; b++) {
      float fb = float(b) / 6.0;
      float beamAng = -0.34 + fb * 0.68 + 0.08 * sin(t * 0.35 + fb * 2.0);
      float dAng = abs(sin(ang - beamAng));
      float dAng2 = abs(sin(ang - (beamAng + PI)));
      float fan = exp(-dAng * 22.0) * 0.72 + exp(-dAng2 * 26.0) * 0.48;
      float radialMask = smoothstep(0.16, 0.46, bgDist) * exp(-bgDist * 1.15);
      shaftCol += bandWeight(b) * fan * radialMask * (1.25 * open);
    }
    col += shaftCol;

    // Exact analytical ray-traced diamond with 7-band Cauchy dispersion + 4 internal TIR bounces
    float tHit;
    vec3 nHit;
    if (intersectCrystal(ro, rd, tHit, nHit)) {
      vec3 hitPos = ro + rd * tHit;
      float cosTheta = max(dot(-rd, nHit), 0.0);
      float F0 = 0.172; // Diamond average reflectance
      float fresnel = F0 + (1.0 - F0) * pow(1.0 - cosTheta, 5.0);

      vec3 reflDir = reflect(rd, nHit);
      vec3 surfRefl = studioEnv(reflDir, keyDir) * (0.48 + fresnel * 1.65);

      vec3 disp = vec3(0.0);
      for (int b = 0; b < 7; b++) {
        float fb = float(b) / 6.0;
        float ior = 2.24 + 0.24 * fb * fb; // Amplified artistic Cauchy dispersion (ruby → violet)
        vec3 insideDir = refract(rd, nHit, 1.0 / ior);
        if (length(insideDir) < 0.001) continue;
        vec3 curPos = hitPos - nHit * 0.002;
        vec3 throughput = vec3(1.0);
        vec3 rayAccum = vec3(0.0);

        for (int bounce = 0; bounce < 4; bounce++) {
          float tOut;
          vec3 nOut;
          if (!exitCrystal(curPos, insideDir, tOut, nOut)) break;
          curPos += insideDir * tOut;
          vec3 outDir = refract(insideDir, -nOut, ior);
          if (length(outDir) > 0.001) {
            float cosOut = max(dot(-insideDir, nOut), 0.0);
            float fOut = F0 + (1.0 - F0) * pow(1.0 - cosOut, 5.0);
            rayAccum += studioEnv(outDir, keyDir) * (1.0 - fOut) * throughput;
            insideDir = reflect(insideDir, -nOut);
            curPos -= nOut * 0.002;
            throughput *= max(fOut, 0.30);
          } else {
            // Total Internal Reflection!
            insideDir = reflect(insideDir, -nOut);
            curPos -= nOut * 0.002;
            throughput *= 0.96;
          }
        }
        disp += bandWeight(b) * rayAccum * 1.9;
      }

      // Crisp specular facet edge glint
      vec3 halfVec = normalize(keyDir - rd);
      float spec = pow(max(dot(nHit, halfVec), 0.0), 160.0) * 4.5;
      float edgeGlint = pow(1.0 - cosTheta, 4.0) * 0.55;
      vec3 diamondCol = surfRefl * 0.42 + disp * 1.18 + vec3(0.86, 0.94, 1.0) * edgeGlint + vec3(1.0, 0.99, 0.96) * spec;
      col = mix(col, diamondCol, clamp(open * 1.15, 0.0, 1.0));
    }

    return col;
  }

  /* ---------------- Movement VI: Chiral Breath & Living Halo --------------- */
  vec3 bgChiral(vec2 p, float t) {
    float n = fbm(p * 1.55 + vec2(t * 0.05, -t * 0.04));
    float r = length(p);
    vec3 col = mix(vec3(0.012, 0.020, 0.024), vec3(0.028, 0.064, 0.052), smoothstep(0.2, 0.85, n) * exp(-r * 0.88));
    col += vec3(0.22, 0.54, 0.40) * exp(-r * 1.95) * 0.26;
    col += vec3(0.50, 0.32, 0.14) * exp(-length(p - vec2(0.18, -0.12)) * 2.2) * 0.16;

    col += vec3(0.84, 0.96, 0.90) * starField(p + vec2(3.1, -1.7), t * 0.85) * 0.65;
    return col;
  }

  void main() {
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 p = (v_uv * 2.0 - 1.0);
    p.x *= aspect;

    vec3 col = vec3(0.0);
    float t = u_anim * mix(1.0, 0.18, u_calm);

    if (u_weights[0] > 0.001) col += bgHoyle(p, t) * u_weights[0];
    if (u_weights[1] > 0.001) col += bgSumi(p, t) * u_weights[1];
    if (u_weights[2] > 0.001) col += bgGraphene(p, t) * u_weights[2];
    if (u_weights[3] > 0.001) col += bgFullerene(p, t) * u_weights[3];
    if (u_weights[4] > 0.001) col += bgDiamond(p, t) * u_weights[4];
    if (u_weights[5] > 0.001) col += bgChiral(p, t) * u_weights[5];

    outColor = vec4(max(col, vec3(0.0)) * u_hdrScale, 1.0);
  }`;

  /* ---------------- Pass 2A: Instanced 3D Molecular Bonds ------------------ */
  const BOND_VS = `#version 300 es
  layout(location = 0) in vec2 a_corner;   // [0..1, -1..1]
  layout(location = 1) in vec3 a_p0;
  layout(location = 2) in vec3 a_p1;
  layout(location = 3) in float a_rad;
  layout(location = 4) in vec3 a_col;
  layout(location = 5) in float a_pulse;

  uniform vec3 u_camPos;
  uniform vec3 u_camRight;
  uniform vec3 u_camUp;
  uniform vec3 u_camFwd;
  uniform float u_fov;
  uniform float u_aspect;

  out vec2 v_local;
  out vec3 v_col;
  out float v_pulse;
  out float v_len;

  vec2 projectPt(vec3 wp, out float viewZ) {
    vec3 rel = wp - u_camPos;
    viewZ = dot(rel, u_camFwd);
    float z = max(viewZ, 0.2);
    float tanH = tan(u_fov * 0.5);
    return vec2(dot(rel, u_camRight) / (z * tanH * u_aspect), dot(rel, u_camUp) / (z * tanH));
  }

  void main() {
    float z0, z1;
    vec2 s0 = projectPt(a_p0, z0);
    vec2 s1 = projectPt(a_p1, z1);
    if (z0 < 0.25 && z1 < 0.25) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec2 aspectVec = vec2(u_aspect, 1.0);
    vec2 d = (s1 - s0) * aspectVec;
    float L = length(d);
    vec2 dir = L > 1e-5 ? d / L : vec2(1.0, 0.0);
    vec2 nrm = vec2(-dir.y, dir.x);

    float avgZ = max(0.5, (z0 + z1) * 0.5);
    float radNDC = (a_rad / (avgZ * tan(u_fov * 0.5))) * 1.45;
    float pad = radNDC * 1.8;

    vec2 p = mix(s0 * aspectVec - dir * pad, s1 * aspectVec + dir * pad, a_corner.x) + nrm * (a_corner.y * pad);
    p /= aspectVec;

    v_local = vec2((a_corner.x - 0.5) * (L + pad * 2.0), a_corner.y * pad);
    v_len = L * 0.5;
    v_col = a_col;
    v_pulse = a_pulse;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const BOND_FS = `#version 300 es
  precision highp float;
  in vec2 v_local;
  in vec3 v_col;
  in float v_pulse;
  in float v_len;
  uniform float u_hdrScale;
  out vec4 outColor;

  void main() {
    // Signed distance to capsule in NDC (crisp jewel filament)
    float x = max(abs(v_local.x) - v_len, 0.0);
    float d = length(vec2(x, v_local.y));
    float width = max(0.0032, 0.0062 * v_pulse + 0.0022);
    float core = exp(-pow(d / (width * 0.52), 2.0));
    float halo = exp(-d / (width * 1.4)) * 0.22;
    float alpha = clamp(core + halo, 0.0, 1.0);
    vec3 col = v_col * (0.42 + 0.72 * v_pulse) * (core * 0.94 + halo * 0.46);
    outColor = vec4(col * u_hdrScale, alpha * 0.45);
  }`;

  /* ---------------- Pass 2B: Instanced 3D Atoms (Bokeh Spheres) ------------ */
  const ATOM_VS = `#version 300 es
  layout(location = 0) in vec2 a_corner;   // [-1..1, -1..1]
  layout(location = 1) in vec3 a_pos;
  layout(location = 2) in float a_rad;
  layout(location = 3) in vec3 a_col;
  layout(location = 4) in float a_glow;

  uniform vec3 u_camPos;
  uniform vec3 u_camRight;
  uniform vec3 u_camUp;
  uniform vec3 u_camFwd;
  uniform float u_fov;
  uniform float u_aspect;
  uniform float u_focalDist;

  out vec2 v_uv;
  out vec3 v_col;
  out float v_glow;
  out float v_bokeh;

  void main() {
    vec3 rel = a_pos - u_camPos;
    float z = dot(rel, u_camFwd);
    if (z <= 0.25) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float tanH = tan(u_fov * 0.5);
    vec2 center = vec2(dot(rel, u_camRight) / (z * tanH * u_aspect), dot(rel, u_camUp) / (z * tanH));
    float bokeh = clamp(abs(z - u_focalDist) * 0.20, 0.0, 1.0);
    float radNDC = (a_rad / (z * tanH)) * (1.85 + bokeh * 0.85);

    vec2 off = vec2(a_corner.x * radNDC / u_aspect, a_corner.y * radNDC);
    v_uv = a_corner;
    v_col = a_col;
    v_glow = a_glow;
    v_bokeh = bokeh;
    gl_Position = vec4(center + off, 0.0, 1.0);
  }`;

  const ATOM_FS = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  in vec3 v_col;
  in float v_glow;
  in float v_bokeh;
  uniform float u_hdrScale;
  out vec4 outColor;

  void main() {
    float r = length(v_uv);
    if (r > 1.0) discard;
    float sharpR = mix(0.36, 0.54, v_bokeh);
    float sphere = smoothstep(sharpR, sharpR * 0.14, r);
    // Crisp metallic specular highlight inside atom core
    float spec = exp(-pow(length(v_uv - vec2(-0.09, 0.10)) * 9.5, 2.0)) * (1.0 - v_bokeh);
    float halo = exp(-r * 5.2) * (0.34 + 0.26 * v_glow);
    vec3 col = v_col * (sphere * (0.78 + 0.26 * v_glow) + halo * 0.55 * v_glow) + vec3(1.0, 0.98, 0.94) * spec * 0.65 * v_glow;
    outColor = vec4(col * u_hdrScale, clamp(sphere + halo * 0.4, 0.0, 1.0) * 0.55);
  }`;

  /* ---------------- Pass 3A: Bright Extract & Blur ------------------------- */
  const BLOOM_FS = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform sampler2D u_tex;
  uniform vec2 u_texelDir; // (dx, dy) for separable pass
  uniform float u_extract;   // > 0.5 performs threshold extract
  uniform float u_hdrScale;

  void main() {
    if (u_extract > 0.5) {
      vec3 c = texture(u_tex, v_uv).rgb / max(u_hdrScale, 0.01);
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float soft = clamp(lum - 0.55, 0.0, 1.0);
      soft = soft * soft / (soft + 0.45);
      float w = lum > 1e-4 ? max(lum - 0.52, 0.0) / lum : 0.0;
      outColor = vec4(c * (w * 0.72 + soft * 0.28) * u_hdrScale, 1.0);
      return;
    }
    vec3 sum = texture(u_tex, v_uv).rgb * 0.227027;
    sum += texture(u_tex, v_uv + u_texelDir * 1.384615).rgb * 0.316216;
    sum += texture(u_tex, v_uv - u_texelDir * 1.384615).rgb * 0.316216;
    sum += texture(u_tex, v_uv + u_texelDir * 3.230769).rgb * 0.070270;
    sum += texture(u_tex, v_uv - u_texelDir * 3.230769).rgb * 0.070270;
    outColor = vec4(sum, 1.0);
  }`;

  /* ---------------- Pass 3B: ACES Composite + Grain + Dither --------------- */
  const COMPOSITE_FS = `#version 300 es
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
    vec3 col = scene + bloom * 0.38;

    // Filmic ACES tone mapping + rich mineral contrast
    col = aces(col * 1.08);
    col = pow(col, vec3(1.0 / 2.2));

    // Editorial dark vignette
    vec2 vig = v_uv - 0.5;
    col *= 1.0 - dot(vig, vig) * 0.52;

    // Fine mineral film grain + anti-banding dither
    float g = (hash12(gl_FragCoord.xy + fract(u_anim) * 173.0) - 0.5) * 0.018;
    float dither = (hash12(gl_FragCoord.xy * 1.73) - 0.5) / 255.0;
    col = clamp(col + g + dither, 0.0, 1.0) * u_fade;

    outColor = vec4(col, 1.0);
  }`;

  /* ------------------------------------------------------------------------
   * Compiler & FBO Helpers
   * ------------------------------------------------------------------------ */
  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + log);
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  function makeFBO(gl, w, h, useFloat) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const internalFmt = useFloat ? gl.RGBA16F : gl.RGBA8;
    const type = useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, gl.RGBA, type, null);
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

  /* ------------------------------------------------------------------------
   * Renderer Class
   * ------------------------------------------------------------------------ */
  function Renderer(canvas) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      throw new Error('WebGL2 unavailable');
    }
    this.gl = gl;
    this.canvas = canvas;
    this.width = 1280;
    this.height = 720;

    // Test HDR float FBO support with graceful RGBA8 fallback
    const hasFloat = !!gl.getExtension('EXT_color_buffer_float');
    this.useFloat = hasFloat && !!gl.getExtension('OES_texture_float_linear');
    // Also permit EXT_color_buffer_half_float safely if tested complete
    this.hdrScale = this.useFloat ? 1.0 : 0.34;

    this.progScene = linkProgram(gl, QUAD_VS, SCENE_FS);
    this.progBond = linkProgram(gl, BOND_VS, BOND_FS);
    this.progAtom = linkProgram(gl, ATOM_VS, ATOM_FS);
    this.progBloom = linkProgram(gl, QUAD_VS, BLOOM_FS);
    this.progComp = linkProgram(gl, QUAD_VS, COMPOSITE_FS);

    this.uScene = this._getUniforms(this.progScene, [
      'u_res', 'u_time', 'u_anim', 'u_weights[0]', 'u_alphas[0]',
      'u_alphaFlash', 'u_alphaWave', 'u_camPos', 'u_camRight', 'u_camUp',
      'u_camFwd', 'u_fov', 'u_pointer', 'u_crystalYaw', 'u_crystalPitch',
      'u_crystalOpen', 'u_hdrScale', 'u_calm'
    ]);
    this.uBond = this._getUniforms(this.progBond, ['u_camPos', 'u_camRight', 'u_camUp', 'u_camFwd', 'u_fov', 'u_aspect', 'u_hdrScale']);
    this.uAtom = this._getUniforms(this.progAtom, ['u_camPos', 'u_camRight', 'u_camUp', 'u_camFwd', 'u_fov', 'u_aspect', 'u_focalDist', 'u_hdrScale']);
    this.uBloom = this._getUniforms(this.progBloom, ['u_tex', 'u_texelDir', 'u_extract', 'u_hdrScale']);
    this.uComp = this._getUniforms(this.progComp, ['u_scene', 'u_bloom', 'u_hdrScale', 'u_anim', 'u_fade']);

    // Full-screen triangle-strip quad VAO
    this.quadVAO = gl.createVertexArray();
    gl.bindVertexArray(this.quadVAO);
    const qb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Zero-GC CPU staging buffers
    this.atomData = new Float32Array(Lattice.MAX_ATOMS * Lattice.ATOM_STRIDE);
    this.bondData = new Float32Array(Lattice.MAX_BONDS * Lattice.BOND_STRIDE);
    this.alphaFlat = new Float32Array(9);
    this.weights = new Float32Array(6);

    // Instanced Bond VAO
    this.bondVAO = gl.createVertexArray();
    gl.bindVertexArray(this.bondVAO);
    const bc = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bc);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.bondBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bondBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.bondData.byteLength, gl.DYNAMIC_DRAW);
    const bs = Lattice.BOND_STRIDE * 4;
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, bs, 0);  gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, bs, 12); gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, bs, 24); gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, bs, 28); gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 1, gl.FLOAT, false, bs, 40); gl.vertexAttribDivisor(5, 1);

    // Instanced Atom VAO
    this.atomVAO = gl.createVertexArray();
    gl.bindVertexArray(this.atomVAO);
    const ac = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ac);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.atomBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.atomBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.atomData.byteLength, gl.DYNAMIC_DRAW);
    const as = Lattice.ATOM_STRIDE * 4;
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, as, 0);  gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, as, 12); gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, as, 16); gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, as, 28); gl.vertexAttribDivisor(4, 1);

    gl.bindVertexArray(null);

    this.fboScene = null;
    this.fboBloomA = null;
    this.fboBloomB = null;
    this.resize(1280, 720, 1);
  }

  Renderer.prototype._getUniforms = function (prog, names) {
    const out = {};
    for (const n of names) out[n] = this.gl.getUniformLocation(prog, n);
    return out;
  };

  Renderer.prototype._destroyFBOs = function () {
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

    this._destroyFBOs();
    const bw = Math.max(160, Math.round(w * 0.5));
    const bh = Math.max(90, Math.round(h * 0.5));

    let scene = makeFBO(gl, w, h, this.useFloat);
    let bloomA = makeFBO(gl, bw, bh, this.useFloat);
    let bloomB = makeFBO(gl, bw, bh, this.useFloat);
    if (!scene || !bloomA || !bloomB) {
      if (scene) { gl.deleteTexture(scene.tex); gl.deleteFramebuffer(scene.fb); }
      if (bloomA) { gl.deleteTexture(bloomA.tex); gl.deleteFramebuffer(bloomA.fb); }
      if (bloomB) { gl.deleteTexture(bloomB.tex); gl.deleteFramebuffer(bloomB.fb); }
      this.useFloat = false;
      this.hdrScale = 0.34;
      scene = makeFBO(gl, w, h, false);
      bloomA = makeFBO(gl, bw, bh, false);
      bloomB = makeFBO(gl, bw, bh, false);
    }
    this.fboScene = scene;
    this.fboBloomA = bloomA;
    this.fboBloomB = bloomB;
  };

  Renderer.prototype._computeWeights = function (t, exploreMode, exploreMvt, out) {
    out.fill(0);
    if (exploreMode) {
      out[exploreMvt] = 1.0;
      return;
    }
    const smooth = (a, b, x) => {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    const cross = 2.4;
    let sum = 0;
    for (let i = 0; i < 6; i++) {
      const s = i * 30;
      const e = (i + 1) * 30;
      const wIn = i === 0 ? 1 : smooth(s - cross * 0.5, s + cross * 0.5, t);
      const wOut = i === 5 ? 1 : 1 - smooth(e - cross * 0.5, e + cross * 0.5, t);
      out[i] = wIn * wOut;
      sum += out[i];
    }
    if (sum > 1e-4) {
      for (let i = 0; i < 6; i++) out[i] /= sum;
    } else {
      out[0] = 1;
    }
  };

  Renderer.prototype.render = function (opts) {
    const gl = this.gl;
    const t = opts.time || 0;
    const anim = opts.animTime || t;
    const calm = !!opts.calm;
    const exploreMode = !!opts.exploreMode;
    const exploreMvt = opts.exploreMvt || 0;
    const morphOverride = opts.morphOverride !== undefined ? opts.morphOverride : null;
    const pointerX = opts.pointerX || 0;
    const pointerY = opts.pointerY || 0;
    const orbitYaw = opts.orbitYaw || 0;
    const orbitPitch = opts.orbitPitch || 0;
    const zoom = opts.zoom || 1.0;
    const fade = opts.fade !== undefined ? opts.fade : 1.0;

    if (opts.weights) {
      for (let i = 0; i < 6; i++) this.weights[i] = opts.weights[i];
    } else {
      this._computeWeights(t, exploreMode, exploreMvt, this.weights);
    }

    // Build zero-GC geometry arrays
    const info = Lattice.buildFrameGeometry({
      time: t,
      animTime: anim,
      weights: this.weights,
      morphOverride,
      exploreMode,
      exploreMvt,
      calm
    }, this.atomData, this.bondData);

    // Camera basis
    const motion = calm ? 0.16 : 1.0;
    const baseDist = exploreMode ? 4.95 / zoom : (5.25 - 0.35 * this.weights[4] + 0.25 * this.weights[2]) / zoom;
    const yaw = orbitYaw + (exploreMode ? 0 : Math.sin(anim * 0.08 * motion) * 0.14);
    const pitch = Math.max(-1.1, Math.min(1.1, orbitPitch + (exploreMode ? 0 : Math.cos(anim * 0.06 * motion) * 0.07)));

    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const camX = baseDist * cp * sy;
    const camY = baseDist * sp;
    const camZ = baseDist * cp * cy;

    // Forward points to origin (0,0,0)
    const invD = 1.0 / Math.max(0.001, Math.hypot(camX, camY, camZ));
    const fwdX = -camX * invD, fwdY = -camY * invD, fwdZ = -camZ * invD;
    // Right = normalize(cross(fwd, worldUp(0,1,0)))
    let rgtX = -fwdZ, rgtY = 0, rgtZ = fwdX;
    const rl = Math.hypot(rgtX, rgtZ) || 1;
    rgtX /= rl; rgtZ /= rl;
    // Up = cross(right, fwd)
    const upX = rgtY * fwdZ - rgtZ * fwdY;
    const upY = rgtZ * fwdX - rgtX * fwdZ;
    const upZ = rgtX * fwdY - rgtY * fwdX;

    const aspect = this.width / Math.max(1, this.height);
    const fov = 0.72;

    // Pack alpha positions
    for (let i = 0; i < 3; i++) {
      this.alphaFlat[i * 3] = info.alphaInfo.centers[i][0];
      this.alphaFlat[i * 3 + 1] = info.alphaInfo.centers[i][1];
      this.alphaFlat[i * 3 + 2] = info.alphaInfo.centers[i][2];
    }

    const diamondOpen = exploreMode && exploreMvt === 4 && morphOverride !== null
      ? Math.max(0.25, morphOverride)
      : Math.max(0, Math.min(1, this.weights[4] * 1.15));

    // -------- PASS 1: Scene Background + Analytical Diamond Ray-Tracer --------
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboScene.fb);
    gl.viewport(0, 0, this.width, this.height);
    gl.disable(gl.BLEND);
    gl.useProgram(this.progScene);
    gl.uniform2f(this.uScene.u_res, this.width, this.height);
    gl.uniform1f(this.uScene.u_time, t);
    gl.uniform1f(this.uScene.u_anim, anim);
    gl.uniform1fv(this.uScene['u_weights[0]'], this.weights);
    gl.uniform3fv(this.uScene['u_alphas[0]'], this.alphaFlat);
    gl.uniform1f(this.uScene.u_alphaFlash, info.alphaInfo.flash);
    gl.uniform1f(this.uScene.u_alphaWave, info.alphaInfo.wave);
    gl.uniform3f(this.uScene.u_camPos, camX, camY, camZ);
    gl.uniform3f(this.uScene.u_camRight, rgtX, rgtY, rgtZ);
    gl.uniform3f(this.uScene.u_camUp, upX, upY, upZ);
    gl.uniform3f(this.uScene.u_camFwd, fwdX, fwdY, fwdZ);
    gl.uniform1f(this.uScene.u_fov, fov);
    gl.uniform2f(this.uScene.u_pointer, pointerX, pointerY);
    gl.uniform1f(this.uScene.u_crystalYaw, anim * 0.28 * motion + (exploreMode ? 0 : 0.4));
    gl.uniform1f(this.uScene.u_crystalPitch, 0.22 + Math.sin(anim * 0.17 * motion) * 0.14);
    gl.uniform1f(this.uScene.u_crystalOpen, diamondOpen);
    gl.uniform1f(this.uScene.u_hdrScale, this.hdrScale);
    gl.uniform1f(this.uScene.u_calm, calm ? 1.0 : 0.0);

    gl.bindVertexArray(this.quadVAO);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // -------- PASS 2: Instanced 3D Bonds & Atoms --------
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    if (info.bondCount > 0) {
      gl.useProgram(this.progBond);
      gl.uniform3f(this.uBond.u_camPos, camX, camY, camZ);
      gl.uniform3f(this.uBond.u_camRight, rgtX, rgtY, rgtZ);
      gl.uniform3f(this.uBond.u_camUp, upX, upY, upZ);
      gl.uniform3f(this.uBond.u_camFwd, fwdX, fwdY, fwdZ);
      gl.uniform1f(this.uBond.u_fov, fov);
      gl.uniform1f(this.uBond.u_aspect, aspect);
      gl.uniform1f(this.uBond.u_hdrScale, this.hdrScale);

      gl.bindVertexArray(this.bondVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bondBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.bondData.subarray(0, info.bondCount * Lattice.BOND_STRIDE));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, info.bondCount);
    }

    if (info.atomCount > 0) {
      gl.useProgram(this.progAtom);
      gl.uniform3f(this.uAtom.u_camPos, camX, camY, camZ);
      gl.uniform3f(this.uAtom.u_camRight, rgtX, rgtY, rgtZ);
      gl.uniform3f(this.uAtom.u_camUp, upX, upY, upZ);
      gl.uniform3f(this.uAtom.u_camFwd, fwdX, fwdY, fwdZ);
      gl.uniform1f(this.uAtom.u_fov, fov);
      gl.uniform1f(this.uAtom.u_aspect, aspect);
      gl.uniform1f(this.uAtom.u_focalDist, baseDist);
      gl.uniform1f(this.uAtom.u_hdrScale, this.hdrScale);

      gl.bindVertexArray(this.atomVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.atomBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.atomData.subarray(0, info.atomCount * Lattice.ATOM_STRIDE));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, info.atomCount);
    }

    gl.disable(gl.BLEND);

    // -------- PASS 3A: Separable Half-Res Bloom --------
    const bw = this.fboBloomA.w, bh = this.fboBloomA.h;
    gl.useProgram(this.progBloom);
    gl.bindVertexArray(this.quadVAO);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(this.uBloom.u_tex, 0);
    gl.uniform1f(this.uBloom.u_hdrScale, this.hdrScale);

    // Extract bright highlights
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomA.fb);
    gl.viewport(0, 0, bw, bh);
    gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
    gl.uniform1f(this.uBloom.u_extract, 1.0);
    gl.uniform2f(this.uBloom.u_texelDir, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Two separable H+V passes for soft optical halation
    gl.uniform1f(this.uBloom.u_extract, 0.0);
    for (let pass = 0; pass < 2; pass++) {
      const step = pass === 0 ? 1.25 : 2.6;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomB.fb);
      gl.bindTexture(gl.TEXTURE_2D, this.fboBloomA.tex);
      gl.uniform2f(this.uBloom.u_texelDir, step / bw, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBloomA.fb);
      gl.bindTexture(gl.TEXTURE_2D, this.fboBloomB.tex);
      gl.uniform2f(this.uBloom.u_texelDir, 0, step / bh);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // -------- PASS 3B: ACES Composite to Screen --------
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.progComp);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
    gl.uniform1i(this.uComp.u_scene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.fboBloomA.tex);
    gl.uniform1i(this.uComp.u_bloom, 1);
    gl.uniform1f(this.uComp.u_hdrScale, this.hdrScale);
    gl.uniform1f(this.uComp.u_anim, anim);
    gl.uniform1f(this.uComp.u_fade, fade);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    return info;
  };

  Carbon.Renderer = Renderer;
})(window);
