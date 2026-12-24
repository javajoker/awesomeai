(function (global) {
  'use strict';

  /**
   * Real-time WebGL2 Fragment Shader Cinema Engine for "Solstice of Light".
   * Seamlessly blends 5 continuous visual worlds on the GPU at 60 FPS:
   *  Act I   — Liquid Obsidian & Molten Gold Caustics (Domain-Warped FBM)
   *  Act II  — Aurora Silk & Bioluminescent Pearl Currents
   *  Act III — Raymarched Crystal Cathedral (SDF Twisted Prism + Iridescent Fresnel + Volumetric Rays)
   *  Act IV  — Twilight Mirror Ocean & Solstice Horizon Sun
   *  Act V   — Warm Starlight Stillness & Breathing Halo
   */
  const VERT_SRC = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outColor;

  uniform vec2 u_res;
  uniform float u_time;     // film timeline 0..140
  uniform float u_anim;     // smooth continuous motion clock
  uniform vec2 u_mouse;     // normalized pointer 0..1 for subtle light ripple
  uniform float u_touch;    // subtle interaction strength 0..1

  const float PI = 3.14159265359;

  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = rot(0.55);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = m * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Iridescent thin-film spectral palette (warm champagne gold, pearl rose, twilight cerulean)
  vec3 iridescence(float t) {
    vec3 a = vec3(0.55, 0.48, 0.56);
    vec3 b = vec3(0.42, 0.34, 0.40);
    vec3 c = vec3(1.0, 0.92, 0.85);
    vec3 d = vec3(0.05, 0.22, 0.46);
    return a + b * cos(6.28318 * (c * t + d));
  }

  // ---------------- ACT I: Liquid Obsidian & Gold Caustics ----------------
  vec3 renderAct1(vec2 p, float t, float prog) {
    vec2 q = vec2(fbm(p * 1.45 + vec2(0.0, t * 0.14)), fbm(p * 1.45 + vec2(5.2, -t * 0.11)));
    vec2 r = vec2(fbm(p * 1.6 + 2.8 * q + vec2(1.7, t * 0.10)), fbm(p * 1.6 + 2.8 * q + vec2(8.3, -t * 0.09)));
    float f = fbm(p * 1.35 + 2.2 * r);

    // Caustic bright filaments where gradient pinches
    float caustic = pow(clamp(1.0 - abs(f - 0.52) * 5.2, 0.0, 1.0), 2.6);
    float coreDist = length(p);
    float awakening = smoothstep(0.0, 0.45, prog);
    float lantern = exp(-coreDist * (2.6 - 0.8 * awakening)) * (0.55 + 0.55 * awakening);

    vec3 deepInk = vec3(0.025, 0.032, 0.068);
    vec3 indigoMist = vec3(0.08, 0.11, 0.22);
    vec3 warmGold = vec3(0.98, 0.82, 0.48);
    vec3 roseGlow = vec3(0.92, 0.62, 0.66);

    vec3 col = mix(deepInk, indigoMist, smoothstep(0.18, 0.82, f));
    col += warmGold * caustic * (0.42 + 0.45 * awakening) * smoothstep(1.3, 0.15, coreDist);
    col += mix(warmGold, roseGlow, q.x) * lantern * 0.72;
    return col;
  }

  // ---------------- ACT II: Aurora Silk & Bioluminescent Drift ----------------
  vec3 renderAct2(vec2 p, float t) {
    vec3 col = vec3(0.02, 0.035, 0.07);
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      vec2 sp = p;
      sp.x += 0.25 * sin(sp.y * 2.1 + t * (0.35 + fi * 0.08) + fi * 1.4);
      float w = fbm(sp * vec2(1.6, 2.3) + vec2(t * 0.18, -t * 0.12 + fi * 2.1));
      float ribbon = exp(-abs(sp.y + (w - 0.5) * 1.15 - (fi - 1.5) * 0.24) * 7.5);
      vec3 tint = mix(vec3(0.28, 0.78, 0.82), vec3(0.94, 0.68, 0.76), fi / 3.0);
      tint = mix(tint, vec3(0.98, 0.86, 0.55), smoothstep(0.55, 0.9, w));
      col += tint * ribbon * (0.46 + 0.22 * sin(t * 0.6 + fi));
    }
    return col;
  }

  // ---------------- ACT III: Raymarched Crystal Cathedral ----------------
  float sdCrystal(vec3 pos, float t) {
    pos.xz *= rot(t * 0.28);
    pos.xy *= rot(t * 0.19);

    // Sculpted twisted torus + central faceted octahedron pearl
    vec3 q = pos;
    float twist = 0.65 * sin(t * 0.35);
    q.xz *= rot(q.y * twist);
    vec2 tor = vec2(length(q.xz) - 0.68, q.y);
    float dTorus = length(tor) - 0.17 - 0.035 * sin(atan(q.z, q.x) * 6.0 + t * 1.4);

    // Central faceted octahedron
    vec3 a = abs(pos);
    float dOct = (a.x + a.y + a.z - 0.42) * 0.57735;

    // Smooth union
    float k = 0.18;
    float h = clamp(0.5 + 0.5 * (dOct - dTorus) / k, 0.0, 1.0);
    return mix(dOct, dTorus, h) - k * h * (1.0 - h);
  }

  vec3 calcNormal(vec3 p, float t) {
    vec2 e = vec2(0.0025, -0.0025);
    return normalize(
      e.xyy * sdCrystal(p + e.xyy, t) +
      e.yyx * sdCrystal(p + e.yyx, t) +
      e.yxy * sdCrystal(p + e.yxy, t) +
      e.xxx * sdCrystal(p + e.xxx, t)
    );
  }

  vec3 renderAct3(vec2 p, float t) {
    vec3 ro = vec3(0.0, 0.0, 2.55);
    vec3 rd = normalize(vec3(p, -1.65));

    // Soft cathedral twilight halo backdrop + volumetric god-rays
    float ang = atan(p.y, p.x);
    float rays = pow(0.5 + 0.5 * sin(ang * 7.0 + t * 0.32), 3.0) * exp(-length(p) * 1.45);
    vec3 col = mix(vec3(0.025, 0.032, 0.075), vec3(0.11, 0.08, 0.17), smoothstep(1.1, 0.0, length(p)));
    col += vec3(0.96, 0.80, 0.50) * rays * 0.32;

    float dO = 0.0;
    float glow = 0.0;
    bool hit = false;
    vec3 hitPos = vec3(0.0);

    for (int i = 0; i < 64; i++) {
      vec3 pos = ro + rd * dO;
      float d = sdCrystal(pos, t);
      glow += exp(-abs(d) * 9.0) * 0.024;
      if (d < 0.002) {
        hit = true;
        hitPos = pos;
        break;
      }
      if (dO > 5.2) break;
      dO += d * 0.85;
    }

    if (hit) {
      vec3 n = calcNormal(hitPos, t);
      vec3 viewDir = -rd;
      float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.2);
      vec3 light1 = normalize(vec3(0.7, 0.8, 0.6));
      vec3 light2 = normalize(vec3(-0.8, -0.4, 0.5));
      float diff1 = max(dot(n, light1), 0.0);
      float diff2 = max(dot(n, light2), 0.0);
      float spec = pow(max(dot(reflect(-light1, n), viewDir), 0.0), 36.0);

      vec3 glassTint = iridescence(dot(n, viewDir) * 0.85 + t * 0.08 + length(hitPos) * 0.3);
      vec3 surf = vec3(0.09, 0.11, 0.20) * (0.4 + 0.6 * diff1)
                + glassTint * (0.55 * fresnel + 0.32 * diff2)
                + vec3(1.0, 0.92, 0.74) * spec * 1.15;
      col = mix(col, surf, 0.92);
    }

    col += mix(vec3(0.96, 0.78, 0.48), vec3(0.55, 0.78, 0.98), 0.45 + 0.45 * sin(t * 0.4)) * glow;
    return col;
  }

  // ---------------- ACT IV: Twilight Mirror Ocean & Solstice Sun ----------------
  vec3 renderAct4(vec2 p, float t, float prog) {
    float horizon = -0.06;
    float sunY = mix(0.24, 0.04, smoothstep(0.0, 1.0, prog));
    vec2 sunPos = vec2(0.0, horizon + sunY);

    // Sky gradient: deep twilight velvet -> muted rose -> molten champagne horizon
    float skyH = clamp((p.y - horizon) * 1.45, 0.0, 1.0);
    vec3 zenith = vec3(0.04, 0.055, 0.13);
    vec3 midSky = vec3(0.22, 0.13, 0.24);
    vec3 lowSky = vec3(0.95, 0.64, 0.45);
    vec3 sky = mix(lowSky, midSky, smoothstep(0.0, 0.42, skyH));
    sky = mix(sky, zenith, smoothstep(0.32, 1.0, skyH));

    // Soft glowing solstice sun & atmospheric scatter
    float dSun = length(p - sunPos);
    float sunDisc = smoothstep(0.145, 0.132, dSun);
    float sunHalo = exp(-dSun * 3.8) * 0.85 + exp(-dSun * 1.4) * 0.28;
    vec3 sunCol = vec3(1.0, 0.93, 0.76);
    sky += sunCol * sunHalo + vec3(1.0, 0.98, 0.92) * sunDisc * 1.15;

    // Subtle wispy twilight clouds
    if (p.y >= horizon) {
      float cl = fbm(vec2(p.x * 2.2 + t * 0.05, p.y * 5.5)) * smoothstep(0.02, 0.35, p.y - horizon);
      sky += vec3(0.98, 0.76, 0.62) * smoothstep(0.52, 0.82, cl) * 0.22;
      return sky;
    }

    // Mirror-calm twilight sea with molten gold glitter reflection
    float depth = max(0.008, horizon - p.y);
    vec2 waterUV = vec2(p.x / (depth * 1.65 + 0.12), 0.35 / depth + t * 0.45);
    float wave = fbm(waterUV * vec2(1.4, 1.8));
    float ripple = (wave - 0.5) * 0.14 * smoothstep(0.0, 0.35, depth);

    vec3 seaBase = mix(vec3(0.14, 0.10, 0.18), vec3(0.02, 0.035, 0.08), smoothstep(0.0, 0.55, depth));
    // Shimmering molten sun path across waves
    float pathWidth = 0.06 + depth * 0.55;
    float glitter = exp(-abs(p.x + ripple) / pathWidth) * pow(clamp(wave * 1.35, 0.0, 1.0), 2.2);
    vec3 col = seaBase + vec3(1.0, 0.82, 0.52) * glitter * (0.95 - depth * 0.55);
    col += lowSky * exp(-depth * 7.5) * 0.45;
    return col;
  }

  // ---------------- ACT V: Starlight Stillness & Breathing Halo ----------------
  vec3 renderAct5(vec2 p, float t, float prog) {
    float r = length(p);
    float breath = 0.34 + 0.025 * sin(t * 1.1);
    float ring = exp(-abs(r - breath) * 26.0);
    float innerHalo = exp(-r * 2.6) * 0.28;
    float mist = fbm(p * 1.8 + vec2(t * 0.06, -t * 0.04));

    vec3 col = mix(vec3(0.02, 0.024, 0.055), vec3(0.065, 0.055, 0.11), mist);
    col += vec3(0.98, 0.84, 0.56) * (ring * 0.95 + innerHalo);
    col += vec3(0.92, 0.68, 0.72) * exp(-abs(r - breath * 1.25) * 14.0) * 0.25;
    // Gentle peaceful dim at very end
    col *= 1.0 - 0.25 * smoothstep(0.82, 1.0, prog);
    return col;
  }

  void main() {
    vec2 uv = v_uv;
    vec2 p = (uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);

    // Subtle interactive light ripple when cursor gently moves across the canvas
    vec2 mp = (u_mouse - 0.5) * vec2(u_res.x / u_res.y, 1.0);
    float md = length(p - mp);
    p += normalize(p - mp + 1e-4) * exp(-md * 5.5) * sin(md * 18.0 - u_anim * 3.5) * 0.014 * u_touch;

    // Continuous 5-act cross-dissolve weights over 140s
    float t = u_time;
    float w1 = 1.0 - smoothstep(23.5, 28.5, t);
    float w2 = smoothstep(23.5, 28.5, t) * (1.0 - smoothstep(51.5, 56.5, t));
    float w3 = smoothstep(51.5, 56.5, t) * (1.0 - smoothstep(81.5, 86.5, t));
    float w4 = smoothstep(81.5, 86.5, t) * (1.0 - smoothstep(109.5, 114.5, t));
    float w5 = smoothstep(109.5, 114.5, t);

    vec3 col = vec3(0.0);
    if (w1 > 0.001) col += w1 * renderAct1(p, u_anim, clamp(t / 26.0, 0.0, 1.0));
    if (w2 > 0.001) col += w2 * renderAct2(p, u_anim);
    if (w3 > 0.001) col += w3 * renderAct3(p, u_anim);
    if (w4 > 0.001) col += w4 * renderAct4(p, u_anim, clamp((t - 84.0) / 28.0, 0.0, 1.0));
    if (w5 > 0.001) col += w5 * renderAct5(p, u_anim, clamp((t - 112.0) / 28.0, 0.0, 1.0));

    // Soft cursor pearl-gold warmth
    col += vec3(0.98, 0.85, 0.60) * exp(-md * 6.5) * 0.14 * u_touch;

    // Filmic tone-mapping (ACES-like curve) + gentle cinema vignette + ultra-fine film grain
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 0.62;
    col *= clamp(vig, 0.42, 1.0);
    float grain = (hash(uv * u_res + fract(u_anim) * 100.0) - 0.5) * 0.018;
    col = clamp(col + grain, 0.0, 1.0);

    outColor = vec4(col, 1.0);
  }`;

  class SolsticeShaderEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.program = null;
      this.ok = false;
      this._init();
    }

    _compile(gl, type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('Shader compile warning:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    _init() {
      try {
        const gl = this.canvas.getContext('webgl2', {
          alpha: false,
          antialias: false,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance'
        });
        if (!gl) return;
        const vs = this._compile(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = this._compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return;

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          console.warn('Program link warning:', gl.getProgramInfoLog(prog));
          return;
        }

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        const posLoc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        this.gl = gl;
        this.program = prog;
        this.uRes = gl.getUniformLocation(prog, 'u_res');
        this.uTime = gl.getUniformLocation(prog, 'u_time');
        this.uAnim = gl.getUniformLocation(prog, 'u_anim');
        this.uMouse = gl.getUniformLocation(prog, 'u_mouse');
        this.uTouch = gl.getUniformLocation(prog, 'u_touch');
        this.ok = true;
      } catch (e) {
        console.warn('WebGL2 unavailable, falling back to 2D:', e);
      }
    }

    resize(w, h) {
      // Render GPU shader at crisp balanced pixel ratio (capped at 1.25 for silky 60fps on 4K displays)
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      const tw = Math.max(480, Math.round(w * scale));
      const th = Math.max(270, Math.round(h * scale));
      if (this.canvas.width !== tw || this.canvas.height !== th) {
        this.canvas.width = tw;
        this.canvas.height = th;
      }
    }

    render(time, animClock, mouseX, mouseY, touchStrength) {
      if (!this.ok || !this.gl) return false;
      const gl = this.gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(this.program);
      gl.uniform2f(this.uRes, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.uTime, time);
      gl.uniform1f(this.uAnim, animClock);
      gl.uniform2f(this.uMouse, mouseX, 1.0 - mouseY);
      gl.uniform1f(this.uTouch, touchStrength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    }
  }

  global.SolsticeShaderEngine = SolsticeShaderEngine;
})(window);
