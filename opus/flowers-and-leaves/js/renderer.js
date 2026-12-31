/*
 * renderer.js: WebGL2 silk damask renderer with Kajiya-Kay anisotropic shading,
 * far-zoom anti-moiré LOD, glowing warp strings, Jacquard card band, shuttle and light pool.
 */
(function (root) {
  'use strict';

  const Pattern = root.Loom && root.Loom.Pattern;

  const VERT_SRC = `#version 300 es
  out vec2 vUv;
  void main() {
    vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;

  uniform sampler2D uTex;
  uniform vec2 uRes;
  uniform vec3 uCam;        // (cx, cy, pxPerThread)
  uniform ivec2 uSize;      // (144, 276)
  uniform float uRows;      // completed rows
  uniform float uFell;      // smooth fell position
  uniform vec4 uShuttle;    // (x, dir, vis, active)
  uniform float uStrung;    // 0..24
  uniform float uEnergy[24];
  uniform vec3 uLight;      // normalized light vector
  uniform float uTime;      // life clock (seconds)
  uniform float uCard;      // card band alpha
  uniform float uHum;       // weave glow factor
  uniform float uFade;      // global fade
  uniform float uBeam;      // breast beam alpha
  uniform float uCalm;      // 1 if reduced motion
  uniform float uSolo;      // >= 0 for cover solo thread

  out vec4 fragColor;

  const vec3 BG = vec3(0.0022, 0.0026, 0.0085);
  const vec3 GOLD = vec3(0.86, 0.52, 0.14);
  const vec3 SPEC_TINT = vec3(1.0, 0.85, 0.50);
  const vec3 CARD_COL = vec3(0.76, 0.66, 0.50);

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float fetchR(int i, int j) {
    int ci = clamp(i, 0, uSize.x - 1);
    int cj = clamp(j, 0, uSize.y - 1);
    return texelFetch(uTex, ivec2(ci, cj), 0).r;
  }

  vec3 fetchRGB(int i, int j) {
    int ci = clamp(i, 0, uSize.x - 1);
    int cj = clamp(j, 0, uSize.y - 1);
    return texelFetch(uTex, ivec2(ci, cj), 0).rgb;
  }

  float courseEnergy(int g) {
    return uEnergy[clamp(g, 0, 23)];
  }

  // Kajiya-Kay inspired anisotropic silk thread shading
  vec3 shadeFiber(vec3 T, vec3 N, vec3 L, vec3 V, float fiber, float endShade, float specScale) {
    vec3 H = normalize(L + V);
    float th = dot(T, H);
    float st = sqrt(max(0.0, 1.0 - th * th));
    float spec = (pow(st, 34.0) * 1.65 + pow(st, 8.0) * 0.24) * specScale;
    float diff = max(dot(N, L), 0.0) * 0.50 + 0.04;
    float nh = max(dot(N, H), 0.0);
    vec3 c = GOLD * diff * fiber * endShade;
    c += SPEC_TINT * spec * fiber * endShade * (0.55 + 0.45 * nh);
    return c;
  }

  // Analytical 3-sample cylinder mean for warp/weft at far zoom (anti-moiré LOD)
  vec3 shadeFlat(bool isWarp, vec3 L, vec3 V) {
    vec3 acc = vec3(0.0);
    float us[3] = float[3](-0.66, 0.0, 0.66);
    float ws[3] = float[3](0.28, 0.44, 0.28);
    vec3 T = isWarp ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    for (int k = 0; k < 3; k++) {
      float u = us[k];
      float z = sqrt(max(0.0, 1.0 - u * u));
      vec3 N = isWarp ? vec3(u, 0.0, z) : vec3(0.0, u, z);
      acc += shadeFiber(T, N, L, V, 0.96, 0.89, 1.0) * ws[k];
    }
    return acc;
  }

  vec3 shadeWovenCell(int i, int j, vec2 f, vec3 L, vec3 V, float scale, float currentBoost) {
    vec3 tex = fetchRGB(i, j);
    float r = tex.r;
    float b = tex.b;
    bool isWarp = r > 0.5;

    vec3 col;
    float lodT = smoothstep(4.0, 1.8, scale);

    if (lodT < 0.999) {
      float h = hash12(vec2(float(i), float(j)));
      float endShade = 1.0;
      vec3 T, N;
      float fiber;
      float crest = 1.0;

      if (isWarp) {
        float u = clamp((f.x - 0.5) / 0.46, -0.98, 0.98);
        float z = sqrt(max(0.0, 1.0 - u * u));
        N = vec3(u, 0.0, z);
        float prevR = fetchR(i, j - 1);
        float nextR = fetchR(i, j + 1);
        float dipBot = (prevR < 0.5) ? smoothstep(0.0, 0.34, f.y) : 1.0;
        float dipTop = (nextR < 0.5) ? smoothstep(0.0, 0.34, 1.0 - f.y) : 1.0;
        endShade = 0.52 + 0.48 * min(dipBot, dipTop);
        float tilt = 0.0;
        if (prevR < 0.5) tilt += (1.0 - smoothstep(0.0, 0.38, f.y)) * 0.24;
        if (nextR < 0.5) tilt -= (1.0 - smoothstep(0.0, 0.38, 1.0 - f.y)) * 0.24;
        T = normalize(vec3(0.0, 1.0, tilt));
        N = normalize(vec3(u, -tilt * z * 0.6, z));
        fiber = 0.90 + 0.10 * sin(f.y * 40.0 + h * 6.28318);
        // Subtle crevice between adjacent warp threads
        float edge = 1.0 - smoothstep(0.37, 0.50, abs(f.x - 0.5));
        crest = 0.62 + 0.38 * edge;
      } else {
        float u = clamp((f.y - 0.5) / 0.46, -0.98, 0.98);
        float z = sqrt(max(0.0, 1.0 - u * u));
        N = vec3(0.0, u, z);
        float prevR = fetchR(i - 1, j);
        float nextR = fetchR(i + 1, j);
        float dipL = (prevR > 0.5) ? smoothstep(0.0, 0.34, f.x) : 1.0;
        float dipR = (nextR > 0.5) ? smoothstep(0.0, 0.34, 1.0 - f.x) : 1.0;
        endShade = 0.52 + 0.48 * min(dipL, dipR);
        float tilt = 0.0;
        if (prevR > 0.5) tilt += (1.0 - smoothstep(0.0, 0.38, f.x)) * 0.24;
        if (nextR > 0.5) tilt -= (1.0 - smoothstep(0.0, 0.38, 1.0 - f.x)) * 0.24;
        T = normalize(vec3(1.0, 0.0, tilt));
        N = normalize(vec3(-tilt * z * 0.6, u, z));
        fiber = 0.90 + 0.10 * sin(f.x * 40.0 + h * 6.28318);
        float edge = 1.0 - smoothstep(0.37, 0.50, abs(f.y - 0.5));
        crest = 0.62 + 0.38 * edge;
      }

      // Very gentle twist sheen variation along each thread course
      float threadTone = 0.96 + 0.08 * hash12(vec2(float(isWarp ? i : j), isWarp ? 1.7 : 9.3));
      col = shadeFiber(T, N, L, V, fiber * threadTone, endShade * crest, 1.0);
    } else {
      col = vec3(0.0);
    }

    if (lodT > 0.001) {
      vec3 warpFlat = shadeFlat(true, L, V);
      vec3 weftFlat = shadeFlat(false, L, V);
      vec3 flatCol = mix(weftFlat, warpFlat, b);
      col = mix(col, flatCol, lodT);
    }

    // Gentle living warmth pulsing softly from each course's note energy
    int course = i / 6;
    float en = courseEnergy(course);
    col *= (1.0 + 0.06 * en * uHum);
    col *= currentBoost;

    return col;
  }

  vec3 shadeBareWarp(vec2 p, vec3 L, vec3 V, float screenTopY, float fell, bool ignoreFade) {
    int i = int(floor(p.x));
    if (i < 0 || i >= uSize.x) return vec3(0.0);
    int g = i / 6;

    // Stringing visibility
    float strungFloor = floor(uStrung);
    float strungFrac = fract(uStrung);
    if (float(g) > strungFloor + 0.001) return vec3(0.0);
    if (abs(float(g) - strungFloor) < 0.001) {
      if (uStrung < 23.999) {
        float bottomY = mix(screenTopY, 0.0, strungFrac);
        if (p.y < bottomY) return vec3(0.0);
      }
    }

    float en = courseEnergy(g);
    float vibPhase = clamp((p.y - fell) / 50.0, 0.0, 1.0);
    float vibAmp = (uCalm < 0.5)
      ? 0.32 * en * sin(3.14159265 * vibPhase) * sin(6.2831853 * 6.0 * uTime + float(i) * 0.73)
      : 0.0;
    float fx = fract(p.x - vibAmp);
    float dist = abs(fx - 0.5);
    float halfW = 0.29;

    // Soft halo around vibrating bare thread
    float halo = exp(-pow(dist / 0.52, 2.0)) * en * 0.22;
    float fade = ignoreFade ? 1.0 : (1.0 - smoothstep(fell + 18.0, fell + 58.0, p.y));
    if (dist > halfW) {
      return SPEC_TINT * halo * fade;
    }

    float u = clamp((fx - 0.5) / halfW, -0.98, 0.98);
    float z = sqrt(max(0.0, 1.0 - u * u));
    vec3 N = vec3(u, 0.0, z);
    vec3 T = vec3(0.0, 1.0, 0.0);
    float fiber = 0.92 + 0.08 * sin(p.y * 32.0 + float(i) * 1.9);
    vec3 c = shadeFiber(T, N, L, V, fiber, 0.92, 0.95);
    c += SPEC_TINT * (0.28 * en) + SPEC_TINT * halo;
    return c * fade;
  }

  float bareWarpMask(vec2 p, float screenTopY, float fell) {
    int i = int(floor(p.x));
    if (i < 0 || i >= uSize.x) return 0.0;
    int g = i / 6;
    float strungFloor = floor(uStrung);
    float strungFrac = fract(uStrung);
    if (float(g) > strungFloor + 0.001) return 0.0;
    if (abs(float(g) - strungFloor) < 0.001 && uStrung < 23.999) {
      float bottomY = mix(screenTopY, 0.0, strungFrac);
      if (p.y < bottomY) return 0.0;
    }
    float en = courseEnergy(g);
    float vibPhase = clamp((p.y - fell) / 50.0, 0.0, 1.0);
    float vibAmp = (uCalm < 0.5)
      ? 0.32 * en * sin(3.14159265 * vibPhase) * sin(6.2831853 * 6.0 * uTime + float(i) * 0.73)
      : 0.0;
    float fx = fract(p.x - vibAmp);
    float dist = abs(fx - 0.5);
    float aa = max(0.02, 1.0 / max(uCam.z, 1.0));
    float body = 1.0 - smoothstep(0.29 - aa, 0.29 + aa, dist);
    float glow = exp(-pow(dist / 0.52, 2.0)) * en * 0.35;
    float fade = 1.0 - smoothstep(fell + 18.0, fell + 58.0, p.y);
    return clamp(body + glow, 0.0, 1.0) * fade;
  }

  void main() {
    vec2 px = gl_FragCoord.xy;
    vec3 L = normalize(uLight);
    vec3 V = normalize(vec3((0.5 * uRes - px) / uRes.y * 0.30, 1.0));
    vec3 col = BG;

    // ------------------------------------------------------ Cover solo thread
    if (uSolo >= 0.0) {
      float midX = 0.5 * uRes.x;
      float ny = px.y / uRes.y;
      float pxW = max(1.8, uRes.y * 0.0042);
      float vib = (uCalm < 0.5)
        ? sin(3.14159265 * ny) * (uSolo * 7.5 * sin(6.2831853 * 6.5 * uTime) + 0.6 * sin(uTime * 1.4))
        : 0.0;
      float dx = px.x - (midX + vib);
      float adx = abs(dx);

      // Soft indigo aura around the single gold string
      float aura = exp(-pow(adx / (pxW * 9.0), 2.0)) * (0.09 + 0.28 * uSolo);
      float rim = exp(-pow(adx / (pxW * 2.4), 2.0)) * (0.20 + 0.40 * uSolo);
      col += mix(GOLD, SPEC_TINT, 0.55) * aura;
      col += SPEC_TINT * rim;

      if (adx < pxW) {
        float u = clamp(dx / pxW, -0.98, 0.98);
        float z = sqrt(max(0.0, 1.0 - u * u));
        vec3 N = vec3(u, 0.0, z);
        vec3 T = vec3(0.0, 1.0, 0.0);
        float fiber = 0.92 + 0.08 * sin(ny * 190.0);
        vec3 threadCol = shadeFiber(T, N, normalize(vec3(0.75, 0.12, 0.65)), V, fiber, 1.0, 1.15);
        threadCol += SPEC_TINT * (0.22 + 0.5 * uSolo);
        float aa = smoothstep(pxW, pxW - 1.0, adx);
        col = mix(col, threadCol, aa);
      }

      // Vignette + gentle grain
      vec2 vuv = px / uRes - 0.5;
      col *= 1.0 - 0.42 * dot(vuv, vuv) * 1.8;
      float gt = uCalm > 0.5 ? 0.0 : fract(uTime * 13.7);
      col += (hash12(px + gt * 191.0) - 0.5) * 0.016;
      col = 1.0 - exp(-max(col, 0.0) * 1.25);
      col = pow(max(col, 0.0), vec3(1.0 / 2.2)) * uFade;
      fragColor = vec4(col, 1.0);
      return;
    }

    // --------------------------------------------------------- Cloth coords
    float scale = uCam.z;
    vec2 p = (px - 0.5 * uRes) / scale + uCam.xy;
    float screenTopY = (0.5 * uRes.y) / scale + uCam.y;
    int i = int(floor(p.x));
    int j = int(floor(p.y));
    vec2 f = fract(p);

    float fell = uFell;
    int rowsI = int(floor(uRows + 0.001));
    bool inX = (i >= 0 && i < uSize.x);

    // Subtle shadow cast by the hanging banner onto the deep indigo background
    if (p.x >= -3.0 && p.x <= float(uSize.x) + 3.0 && p.y >= -2.0 && p.y <= uRows + 1.0) {
      float dx = max(0.0, max(-p.x, p.x - float(uSize.x)));
      float dy = max(0.0, max(-p.y, p.y - uRows));
      float d = length(vec2(dx, dy));
      col *= 1.0 - 0.55 * exp(-d * 0.5);
    }

    // Bare warp above woven cloth (and behind gaps)
    if (p.y >= 0.0 && inX && p.y >= uRows - 0.1) {
      float wm = bareWarpMask(p, screenTopY, fell);
      if (wm > 0.001) {
        vec3 wc = shadeBareWarp(p, L, V, screenTopY, fell, false);
        col = mix(col, wc, wm);
      }
    }

    // Woven cloth: rows 0 .. rowsI - 1
    if (inX && j >= 0 && j < rowsI) {
      col = shadeWovenCell(i, j, f, L, V, scale, 1.0);
      // Soft top-edge highlight at the fell line when completed
      if (j == rowsI - 1 && uRows < float(uSize.y) && f.y > 0.85) {
        col *= 1.0 + 0.10 * smoothstep(0.85, 1.0, f.y);
      }
    }

    // Current pick row (j == rowsI): woven only where the shuttle has passed, shifted up 0.3
    if (inX && rowsI < uSize.y && uShuttle.w > 0.5) {
      float yOff = p.y - 0.25;
      int jCur = int(floor(yOff));
      if (jCur == rowsI) {
        float sx = uShuttle.x;
        float dir = uShuttle.y;
        bool passed = (dir > 0.0) ? (p.x <= sx) : (p.x >= sx);
        if (passed) {
          vec2 fCur = vec2(f.x, fract(yOff));
          col = shadeWovenCell(i, rowsI, fCur, L, V, scale, 1.18);
        }
      }
    }

    // Thin woven weft trailing behind the shuttle across the fell line
    if (inX && rowsI < uSize.y && uShuttle.w > 0.5) {
      float dy = abs(p.y - (float(rowsI) + 0.65));
      if (dy < 0.18) {
        bool passed = (uShuttle.y > 0.0) ? (p.x <= uShuttle.x) : (p.x >= uShuttle.x);
        if (!passed && abs(p.x - uShuttle.x) < 12.0) {
          float s = 1.0 - smoothstep(0.0, 0.18, dy);
          col = mix(col, GOLD * 0.72 + SPEC_TINT * 0.18, s * 0.35);
        }
      }
    }

    // --------------------------------------------------- Breast-beam rod
    if (uBeam > 0.001 && p.x >= -4.0 && p.x <= 148.0 && p.y >= -1.25 && p.y <= -0.15) {
      float u = clamp((p.y + 0.7) / 0.55, -1.0, 1.0);
      float z = sqrt(max(0.0, 1.0 - u * u));
      vec3 N = vec3(0.0, u, z);
      vec3 wood = vec3(0.065, 0.042, 0.028) * (0.45 + 0.9 * max(dot(N, L), 0.0));
      float rim = pow(max(dot(N, normalize(L + V)), 0.0), 16.0);
      wood += GOLD * rim * 0.55;
      // Brass end caps at x < 0 or x > 144
      if (p.x < 0.0 || p.x > 144.0) {
        wood = mix(wood, GOLD * (0.35 + 0.75 * max(dot(N, L), 0.0)) + SPEC_TINT * rim * 0.6, 0.85);
      }
      float endFade = smoothstep(-4.0, -3.5, p.x) * (1.0 - smoothstep(147.5, 148.0, p.x));
      col = mix(col, wood, uBeam * endFade);
    }

    // --------------------------------------------------- Jacquard card band
    if (uCard > 0.001 && inX) {
      float yRel = p.y - (fell + 1.5);
      if (yRel >= 0.0 && yRel < 12.0) {
        float rowF = floor(yRel);
        int cj = rowsI + 1 + int(rowF);
        if (cj >= 0 && cj < uSize.y) {
          float ry = fract(yRel);
          float rx = f.x;
          float rVal = fetchR(i, cj);
          float holeDist = length(vec2(rx - 0.5, ry - 0.5));
          bool isHole = (rVal > 0.5 && holeDist < 0.28);

          // Card distance fade (strongest near fell, fading gently upward)
          float distAlpha = uCard * (1.0 - smoothstep(6.0, 12.0, yRel));
          float grain = 0.93 + 0.07 * hash12(vec2(floor(p.x * 2.0), rowF * 17.0));
          float diffL = 0.42 + 0.58 * max(L.z * 0.8 + L.y * 0.2, 0.0);
          vec3 cardC = CARD_COL * grain * diffL;

          // Subtle bevel shadow around each card edge & punched hole rim
          if (ry > 0.88) cardC *= 0.38;
          else if (ry < 0.08) cardC *= 1.10;
          if (rVal > 0.5 && holeDist >= 0.28 && holeDist < 0.37) {
            cardC *= 0.58;
          }

          if (isHole) {
            // Show glowing warp thread cleanly through the punched hole
            int g = i / 6;
            float en = courseEnergy(g);
            vec3 inside = mix(BG * 0.7, shadeBareWarp(p, L, V, screenTopY, fell, true) + SPEC_TINT * (0.14 + 0.24 * en), 0.92);
            col = mix(col, inside, distAlpha * 0.95);
          } else {
            col = mix(col, cardC, distAlpha * 0.92);
          }
        }
      }
    }

    // --------------------------------------------------------- Wooden shuttle
    if (uShuttle.z > 0.001) {
      vec2 sp = vec2((p.x - uShuttle.x) / 5.2, (p.y - (uRows + 0.55)) / 0.92);
      float sr = length(sp);
      // Soft golden moving glow behind shuttle
      float sGlow = exp(-sr * sr * 0.65) * 0.22 * uShuttle.z;
      col += GOLD * sGlow;

      if (sr < 1.0) {
        // Pointed boat-shuttle silhouette
        float boat = abs(sp.y) / max(0.05, 1.0 - sp.x * sp.x * 0.82);
        if (boat < 1.0) {
          float z = sqrt(max(0.0, 1.0 - boat * boat));
          vec3 N = normalize(vec3(sp.x * 0.35, sp.y * 0.7, z));
          vec3 wood = vec3(0.11, 0.068, 0.036) * (0.45 + 0.95 * max(dot(N, L), 0.0));
          float glint = pow(max(dot(N, normalize(L + V)), 0.0), 22.0);
          wood += SPEC_TINT * glint * 0.55;
          // Visible gold quill window in center of shuttle
          if (abs(sp.x) < 0.42 && abs(sp.y) < 0.32) {
            wood = mix(wood, GOLD * (0.7 + 0.5 * glint), 0.75);
          }
          // Brass tip ferrules
          if (abs(sp.x) > 0.78) {
            wood = mix(wood, GOLD * (0.55 + 0.6 * glint), 0.8);
          }
          float aa = 1.0 - smoothstep(0.86, 1.0, boat);
          col = mix(col, wood, aa * uShuttle.z);
        }
      }
    }

    // --------------------------------------------------------- Light pool
    vec2 fromC = (px - 0.5 * uRes) / uRes.y;
    float d2 = dot(fromC, fromC);
    vec2 lightBias = normalize(L.xy + vec2(0.0001));
    float dirBias = 0.78 + 0.22 * dot(normalize(fromC + vec2(0.0001)), lightBias) * smoothstep(0.0, 0.35, length(fromC));
    float pool = exp(-d2 / (0.88 * 0.88)) * dirBias;
    // Keep wide view evenly readable while retaining gentle theatrical pool
    col *= mix(0.62, 1.18, pool);

    // Subtle tone map, gamma, vignette, film grain
    col = 1.0 - exp(-max(col, 0.0) * 1.25);
    col = pow(max(col, 0.0), vec3(1.0 / 2.2));

    vec2 vuv = px / uRes - 0.5;
    col *= 1.0 - 0.28 * dot(vuv, vuv) * 1.6;

    float gt = uCalm > 0.5 ? 0.0 : fract(uTime * 11.3);
    col += (hash12(px + gt * 157.0) - 0.5) * 0.022;
    col = clamp(col, 0.0, 1.0) * uFade;

    fragColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(sh) || 'Shader compile error';
      gl.deleteShader(sh);
      throw new Error(msg);
    }
    return sh;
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

      const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
      }
      this.prog = prog;
      this.vao = gl.createVertexArray();

      // Upload pattern texture (RGBA8, NEAREST)
      const pat = Pattern || (root.Loom && root.Loom.Pattern);
      const texData = pat.texture();
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, pat.W, pat.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, texData);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.tex = tex;
      this.W = pat.W;
      this.H = pat.H;

      const names = [
        'uTex', 'uRes', 'uCam', 'uSize', 'uRows', 'uFell', 'uShuttle',
        'uStrung', 'uEnergy', 'uLight', 'uTime', 'uCard', 'uHum', 'uFade',
        'uBeam', 'uCalm', 'uSolo'
      ];
      this.u = {};
      for (const name of names) {
        this.u[name] = gl.getUniformLocation(prog, name);
      }
      this.zeroEnergy = new Float32Array(24);
      this.bw = 1;
      this.bh = 1;
    }

    resize(cssW, cssH, dpr) {
      const s = Math.max(0.5, dpr || 1);
      const bw = Math.max(1, Math.round(cssW * s));
      const bh = Math.max(1, Math.round(cssH * s));
      if (this.canvas.width !== bw || this.canvas.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      this.bw = bw;
      this.bh = bh;
      this.gl.viewport(0, 0, bw, bh);
    }

    render(s) {
      const gl = this.gl;
      const u = this.u;
      const rect = s.rect || [-20, 164, -8, 292];
      const rw = Math.max(1, rect[1] - rect[0]);
      const rh = Math.max(1, rect[3] - rect[2]);
      const pxPerThread = Math.min(this.bw / rw, this.bh / rh);
      const cx = 0.5 * (rect[0] + rect[1]);
      const cy = 0.5 * (rect[2] + rect[3]);
      const sh = s.shuttle || { x: -8, dir: 1, vis: 0, active: false };
      const light = s.light || [0.7, 0.7, 0.5];

      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);

      gl.uniform1i(u.uTex, 0);
      gl.uniform2f(u.uRes, this.bw, this.bh);
      gl.uniform3f(u.uCam, cx, cy, pxPerThread);
      gl.uniform2i(u.uSize, this.W, this.H);
      gl.uniform1f(u.uRows, s.rows != null ? s.rows : this.H);
      gl.uniform1f(u.uFell, s.fell != null ? s.fell : (s.rows != null ? s.rows : this.H));
      gl.uniform4f(u.uShuttle, sh.x, sh.dir, sh.vis, sh.active ? 1.0 : 0.0);
      gl.uniform1f(u.uStrung, s.strung != null ? s.strung : 24);
      gl.uniform1fv(u.uEnergy, s.energy || this.zeroEnergy);
      gl.uniform3f(u.uLight, light[0], light[1], light[2]);
      gl.uniform1f(u.uTime, s.time || 0);
      gl.uniform1f(u.uCard, s.card || 0);
      gl.uniform1f(u.uHum, s.hum != null ? s.hum : 0);
      gl.uniform1f(u.uFade, s.fade != null ? s.fade : 1);
      gl.uniform1f(u.uBeam, s.beam != null ? s.beam : 0);
      gl.uniform1f(u.uCalm, s.calm ? 1.0 : 0.0);
      gl.uniform1f(u.uSolo, s.solo != null ? s.solo : -1.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  root.Loom = root.Loom || {};
  root.Loom.Renderer = Renderer;
  if (typeof module !== 'undefined') module.exports = Renderer;
})(typeof window !== 'undefined' ? window : globalThis);
