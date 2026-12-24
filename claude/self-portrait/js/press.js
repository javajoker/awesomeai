/*
 * press.js: prints the film. Three passes, WebGL2, no libraries.
 *
 *   1. papers     gouache-painted sheets, cut and stacked (4x MSAA, height kept in alpha)
 *   2. line       every segment writes its distance to the pen's centre; the nearest one wins.
 *                 The line looks at the paper on both sides of it and picks dark or light ink.
 *   3. composite  paper shadows, ink soaking into tooth, wool, words, grain
 */
(function (root) {
  'use strict';

  const COMMON = `#version 300 es
  precision highp float;
  precision highp sampler2D;
  uniform sampler2D u_noise;
  uniform float u_lod;
  // Texture that belongs to the paper but never blurs or crawls: two octave-spaced
  // copies cross-fade as the camera moves in, so there is always more surface to see.
  vec4 grainAt(vec2 p, float detail) {
    float l = u_lod + detail, b = floor(l), f = l - b;
    vec2 q = p * exp2(b) / 512.0;
    return mix(texture(u_noise, q), texture(u_noise, q * 2.0 + .37), smoothstep(0.0, 1.0, f));
  }`;

  const PAPER_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 a_pos;
  layout(location=1) in vec2 a_rest;
  uniform mat3 u_view, u_model;
  out vec2 v_rest;
  void main() {
    v_rest = a_rest;
    gl_Position = vec4((u_view * u_model * vec3(a_pos, 1.0)).xy, 0.0, 1.0);
  }`;

  const PAPER_FS = COMMON + `
  in vec2 v_rest;
  uniform vec3 u_color;
  uniform float u_height, u_seed;
  out vec4 o;
  void main() {
    float a = u_seed * 2.399 + .35;
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    vec2 p = r * v_rest + u_seed * 71.7;
    float pool  = grainAt(p * .8, -1.2).b - .5;
    // the arm swings: strokes bend, and no two go quite the same way
    vec2 q = p + vec2(0.0, 1.0) * (pool * 26.0 + (grainAt(p.yx * .7 + 9.1, -2.0).b - .5) * 60.0) / exp2(u_lod);
    float broad = grainAt(q * vec2(.42, .95), -.35).g - .5;
    float hairs = grainAt(q * vec2(.55, 1.9), .9).g - .5;
    float tooth = grainAt(v_rest, 1.2).r - .5;
    vec3 c = u_color;
    float lum = dot(c, vec3(.2126, .7152, .0722));
    float k = mix(1.7, .8, lum);                         // dark paint shows its brushwork more
    c *= 1.0 + k * (.105 * broad + .045 * hairs + .085 * pool) + .05 * tooth;
    c += vec3(.014, .003, -.014) * (pool * 1.8 + broad);  // pigment is never one colour
    o = vec4(clamp(c, 0.0, 1.0), u_height);
  }`;

  const LINE_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 a_p0;
  layout(location=1) in vec2 a_p1;
  layout(location=2) in vec4 a_m0;   // fine, bold, s, quiet
  layout(location=3) in vec4 a_m1;
  uniform mat3 u_px;                 // portrait -> device pixels
  uniform vec2 u_res;
  uniform float u_fine, u_bold, u_far, u_boil, u_tick, u_last, u_lastU, u_first, u_life;
  uniform vec2 u_rain;
  flat out vec4 v_seg; flat out vec4 v_r; flat out vec4 v_s;
  out vec2 v_at;
  float h(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  float wob(float x) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h(i), h(i + 1.0), f) - .5; }
  void main() {
    vec2 a = (u_px * vec3(a_p0, 1.0)).xy, b = (u_px * vec3(a_p1, 1.0)).xy;
    float id = float(gl_InstanceID);
    if (id >= u_last) b = mix(a, b, u_lastU);
    // the hand is alive: redrawn a few times a second, a hair off each time
    float q0 = a_m0.z * .16, q1 = a_m1.z * .16;
    a += u_boil * vec2(wob(q0 + u_tick * 17.0), wob(q0 + 311.0 + u_tick * 23.0));
    b += u_boil * vec2(wob(q1 + u_tick * 17.0), wob(q1 + 311.0 + u_tick * 23.0));
    float ra = .5 * mix(a_m0.x * u_fine, a_m0.y * u_bold, u_far);
    float rb = .5 * mix(a_m1.x * u_fine, a_m1.y * u_bold, u_far);
    if (a_m0.z > u_rain.x && a_m0.z < u_rain.y) {       // no other lines allowed, so the drops run down this one
      float col = floor(a_p0.x / 11.0), q = fract((a_p0.y - u_life * (230.0 + 90.0 * h(col))) / (170.0 + 60.0 * h(col + 5.0)) + h(col + 9.0));
      float drop = smoothstep(.80, .97, q) * smoothstep(1.0, .97, q);
      ra *= 1.0 + 1.5 * drop; rb *= 1.0 + 1.5 * drop;
    }
    vec2 d = b - a; float len = length(d);
    vec2 t = len > 1e-4 ? d / len : vec2(1.0, 0.0), n = vec2(-t.y, t.x);
    float pad = max(ra, rb) + 3.0;
    vec2 c = vec2(gl_VertexID & 1, (gl_VertexID >> 1) & 1);
    vec2 p = mix(a - t * pad, b + t * pad, c.x) + n * pad * (c.y * 2.0 - 1.0);
    v_at = p; v_seg = vec4(a, b); v_r = vec4(ra, rb, a_m0.w, a_m1.w); v_s = vec4(a_m0.z, a_m1.z, 0.0, 0.0);
    gl_Position = vec4(p / u_res * 2.0 - 1.0, 0.0, 1.0);
    if (id < u_first) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;

  const LINE_FS = `#version 300 es
  precision highp float;
  flat in vec4 v_seg; flat in vec4 v_r; flat in vec4 v_s;
  in vec2 v_at;
  uniform sampler2D u_paper;
  uniform vec2 u_res;
  uniform float u_tipS, u_woolS, u_far;
  layout(location=0) out vec4 o0;   // distance inside, across, along, wet
  layout(location=1) out vec4 o1;   // tone, quiet, wool, -
  float lum(vec2 p) { return dot(textureLod(u_paper, p / u_res, 2.0).rgb, vec3(.2126, .7152, .0722)); }
  void main() {
    vec2 a = v_seg.xy, ab = v_seg.zw - a, ap = v_at - a;
    float L = dot(ab, ab), u = L > 1e-6 ? clamp(dot(ap, ab) / L, 0.0, 1.0) : 0.0;
    vec2 c = a + ab * u, off = v_at - c;
    float r = mix(v_r.x, v_r.y, u), d = length(off), sd = r - d;
    if (sd < -3.0) discard;
    gl_FragDepth = clamp(.5 - sd * .004, 0.0, 1.0);
    vec2 t = L > 1e-6 ? ab / sqrt(L) : vec2(1.0, 0.0), n = vec2(-t.y, t.x);
    float side = max(3.0, r * 3.0);
    // light ink only when it is dark on both sides
    float m = max(lum(c), max(lum(c + n * side), lum(c - n * side)));
    float s = mix(v_s.x, v_s.y, u);
    o0 = vec4(sd, dot(off, n) / max(r, .001), mod(s, 64.0), exp(-max(0.0, u_tipS - s) * .06));
    o1 = vec4(1.0 - smoothstep(.325, .348, m), mix(1.0, mix(v_r.z, v_r.w, u), u_far), step(u_woolS, s), 1.0);
  }`;

  const QUAD_VS = `#version 300 es
  void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  const FINAL_FS = COMMON + `
  uniform sampler2D u_paper, u_ink0, u_ink1, u_words;
  uniform vec2 u_res, u_light;
  uniform vec4 u_wordsAt;           // where the words are, from the top left, in screens
  uniform mat3 u_world;             // device pixels -> portrait
  uniform float u_px, u_shadow, u_time, u_far, u_wordsOn, u_wet, u_dim;
  out vec4 o;
  const vec3 LUM = vec3(.2126, .7152, .0722);
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main() {
    vec2 fc = gl_FragCoord.xy, uv = fc / u_res;
    vec2 wp = (u_world * vec3(fc, 1.0)).xy;
    vec4 P = texture(u_paper, uv);
    vec3 col = P.rgb;

    // sheets lie on sheets: whatever is higher towards the light throws a soft shadow here
    float sh = 0.0, wsum = 0.0;
    for (int i = 0; i < 14; i++) {
      float d = (float(i) + .8) / 14.0;
      vec2 q = uv + u_light * d * u_shadow / u_res;
      float w = 1.0 - d * .82; wsum += w;
      sh += w * step(P.a + .0015, texture(u_paper, q).a);
    }
    sh /= wsum;
    col *= 1.0 - sh * mix(.34, .26, dot(col, LUM));
    // and its cut edge catches a little of that light
    float lip = step(texture(u_paper, uv + u_light * 1.1 * u_px / u_res).a + .0015, P.a);
    col += lip * .045;

    // ink
    vec4 I = texture(u_ink0, uv), J = texture(u_ink1, uv);
    vec4 g = grainAt(wp, 1.0);
    float tooth = g.r - .5, fibre = g.g - .5;
    float edge = I.x + (tooth * 1.1 + fibre * 1.2) * u_px * mix(1.0, .45, u_far);
    float cov = smoothstep(-.75, .75, edge / max(1.0, u_px * .8));
    float tone = J.r, wool = J.b * (1.0 - u_far);
    vec3 dark = vec3(.082, .071, .110), light = vec3(.984, .957, .902);
    vec3 ink = mix(dark, light, tone);
    // ink dries darker at its rim and thinner in its middle
    float rim = smoothstep(0.0, 3.2 * u_px, I.x);
    ink += (1.0 - tone) * vec3(.030, .026, .040) * rim * (.6 + 1.2 * (tooth + .5));
    ink -= tone * vec3(.05, .055, .075) * (1.0 - rim);
    float soak = 1.0 - (.10 + .16 * smoothstep(.12, .42, tooth)) * (1.0 - .5 * tone);
    // from the ball of wool on, the line is a thread with a twist in it
    float across = clamp(I.y, -1.0, 1.0);
    float ply = sin(I.z * 5.4 + across * 2.1) * .5 + .5;
    float body = sqrt(max(0.0, 1.0 - across * across));
    vec3 yarn = ink * (.62 + .46 * body) * (.86 + .2 * ply);
    yarn += (1.0 - tone) * vec3(.10, .09, .12) * body * ply;
    ink = mix(ink, yarn, wool);
    soak = mix(soak, 1.0, wool);
    // still wet near the tip
    float wet = I.w * u_wet * (1.0 - wool);
    ink += wet * smoothstep(.25, .75, -across * .8 + .25) * smoothstep(0.0, 2.0, I.x) * .22 * (1.0 - tone);
    soak = mix(soak, 1.0, wet);
    float a = cov * soak * J.g;
    // a line resting on paper this close up has the faintest shadow under it
    float under = smoothstep(-2.6 * u_px, 0.0, texture(u_ink0, uv + u_light * 2.4 * u_px / u_res).x) * (1.0 - cov);
    col *= 1.0 - under * (.05 + .16 * wool) * (1.0 - u_far) * J.a;
    col = mix(col, ink, a);

    // words: set in the same ink, choosing their tone by the paper they land on
    if (u_wordsOn > 0.0) {
      vec2 wq = (vec2(uv.x, 1.0 - uv.y) - u_wordsAt.xy) / u_wordsAt.zw;
      vec4 W = all(greaterThan(wq, vec2(0.0))) && all(lessThan(wq, vec2(1.0))) ? texture(u_words, wq) : vec4(0.0);
      float t = 1.0 - smoothstep(.36, .42, dot(textureLod(u_paper, uv, 4.0).rgb, LUM));
      vec3 wc = mix(dark, light, t);
      col = mix(col, P.rgb * (1.0 - sh * .3), smoothstep(.03, .42, W.g) * .9);   // the drawing steps back
      col = mix(col, wc, W.r * (.93 + .1 * tooth));
    }

    // one lamp, up and to the left
    vec2 c = uv - vec2(.40, .60);
    col *= 1.035 - .20 * dot(c, c);
    col += (hash(fc + fract(u_time) * 61.0) - .5) * .014;
    col = mix(col, vec3(.953, .937, .902), u_dim);
    o = vec4(col, 1.0);
  }`;

  function noiseTile() {
    // 512px tileable noise. r: paper tooth, g: long brush fibres, b: slow pooling, a: white
    const N = 512, out = new Uint8Array(N * N * 4);
    let seed = 20260;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const layer = (gx, gy) => {
      const g = new Float32Array(gx * gy); for (let i = 0; i < g.length; i++) g[i] = rnd();
      return (x, y) => {
        const fx = (x / N) * gx, fy = (y / N) * gy, ix = Math.floor(fx), iy = Math.floor(fy);
        let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const G = (a, b) => g[((b % gy) + gy) % gy * gx + ((a % gx) + gx) % gx];
        return (G(ix, iy) * (1 - u) + G(ix + 1, iy) * u) * (1 - v) + (G(ix, iy + 1) * (1 - u) + G(ix + 1, iy + 1) * u) * v;
      };
    };
    const mixin = (specs) => { const L = specs.map((s) => [layer(s[0], s[1]), s[2]]); const T = specs.reduce((a, s) => a + s[2], 0); return (x, y) => L.reduce((a, l) => a + l[0](x, y) * l[1], 0) / T; };
    const tooth = mixin([[256, 256, 1], [128, 128, 1], [64, 64, .5]]);
    const brush = mixin([[5, 34, 1], [9, 72, .9], [16, 150, .55], [28, 256, .3]]);
    const pool = mixin([[8, 8, 1], [16, 16, .7], [32, 32, .4]]);
    const spread = (v, k) => Math.max(0, Math.min(255, Math.round((.5 + (v - .5) * k) * 255)));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      out[i] = spread(tooth(x, y), 1.7); out[i + 1] = spread(brush(x, y), 1.9); out[i + 2] = spread(pool(x, y), 1.8); out[i + 3] = Math.floor(rnd() * 256);
    }
    return out;
  }

  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  class Press {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('WebGL2 is not available');
      if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This GPU cannot draw to float buffers');
      gl.getExtension('OES_texture_float_linear');
      this.paperProg = this._program(PAPER_VS, PAPER_FS);
      this.lineProg = this._program(LINE_VS, LINE_FS);
      this.finalProg = this._program(QUAD_VS, FINAL_FS);
      this.noise = this._texture(gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseTile());
      gl.generateMipmap(gl.TEXTURE_2D);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      this.words = this._texture(gl.CLAMP_TO_EDGE, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      this.empty = gl.createVertexArray();
      this.W = this.H = 0;
    }

    _program(vs, fs) {
      const gl = this.gl, p = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    }

    _texture(wrap, min) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }

    load(line, papers) {
      const gl = this.gl, n = line.n;
      this.line = line; this.papers = papers;
      const meta = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { meta[i * 4] = line.fine[i]; meta[i * 4 + 1] = line.bold[i]; meta[i * 4 + 2] = line.s[i]; meta[i * 4 + 3] = line.quiet[i]; }
      this.lineVAO = gl.createVertexArray(); gl.bindVertexArray(this.lineVAO);
      this.posBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, n * 8, gl.DYNAMIC_DRAW);
      for (const l of [0, 1]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 8, l * 8); gl.vertexAttribDivisor(l, 1); }
      const mb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, meta, gl.STATIC_DRAW);
      for (const l of [0, 1]) { gl.enableVertexAttribArray(2 + l); gl.vertexAttribPointer(2 + l, 4, gl.FLOAT, false, 16, l * 16); gl.vertexAttribDivisor(2 + l, 1); }

      let verts = 0, tris = 0;
      for (const p of papers) { p.v0 = verts; p.t0 = tris; verts += p.rest.length / 2; tris += p.tri.length; }
      const rest = new Float32Array(verts * 2), idx = new Uint16Array(tris);
      for (const p of papers) { rest.set(p.rest, p.v0 * 2); for (let i = 0; i < p.tri.length; i++) idx[p.t0 + i] = p.tri[i] + p.v0; p.color3 = hex(p.color); }
      this.paperPos = rest.slice();
      this.paperVAO = gl.createVertexArray(); gl.bindVertexArray(this.paperVAO);
      this.paperBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.paperBuf); gl.bufferData(gl.ARRAY_BUFFER, this.paperPos, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    }

    resize(W, H) {
      W = Math.max(2, Math.round(W)); H = Math.max(2, Math.round(H));
      if (W === this.W && H === this.H) return;
      const gl = this.gl; this.W = W; this.H = H;
      this.canvas.width = W; this.canvas.height = H;
      for (const k of ['paperTex', 'ink0', 'ink1']) if (this[k]) gl.deleteTexture(this[k]);
      for (const k of ['msaaRB', 'depthRB']) if (this[k]) gl.deleteRenderbuffer(this[k]);
      for (const k of ['msaaFB', 'paperFB', 'inkFB']) if (this[k]) gl.deleteFramebuffer(this[k]);
      this.levels = Math.floor(Math.log2(Math.max(W, H))) + 1;
      this.paperTex = this._texture(gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D, this.levels, gl.RGBA8, W, H);
      this.msaaRB = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.msaaRB);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, W, H);
      this.msaaFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaaFB);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.msaaRB);
      this.paperFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.paperFB);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.paperTex, 0);
      this.ink0 = this._texture(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, W, H);
      this.ink1 = this._texture(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
      this.depthRB = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthRB);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
      this.inkFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.inkFB);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.ink0, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.ink1, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depthRB);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    setWords(canvas) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.words);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    }

    /**
     * f = { cam:{x,y,zoom,turn}, scale, pos:Float32Array, first, last, lastU, tipS,
     *       sheets:[{paper, on, m:[a,b,c,d,e,f]}], fine, bold, far, boil, tick, time, wet, words, dim }
     */
    draw(f) {
      const gl = this.gl, W = this.W, H = this.H, z = f.cam.zoom * f.scale;
      const c = Math.cos(f.cam.turn), s = Math.sin(f.cam.turn);
      // portrait -> device pixels (y up, as GL likes it)
      const A = c * z, B = s * z;
      const px = [A, B, 0, B, -A, 0, W / 2 - A * f.cam.x - B * f.cam.y, H / 2 - B * f.cam.x + A * f.cam.y, 1];
      const view = [px[0] * 2 / W, px[1] * 2 / H, 0, px[3] * 2 / W, px[4] * 2 / H, 0, px[6] * 2 / W - 1, px[7] * 2 / H - 1, 1];
      const iz = 1 / z;
      const inv = [c * iz, s * iz, 0, s * iz, -c * iz, 0, 0, 0, 1];
      inv[6] = f.cam.x - (inv[0] * W / 2 + inv[3] * H / 2); inv[7] = f.cam.y - (inv[1] * W / 2 + inv[4] * H / 2);
      const u1 = f.scale, lod = Math.log2(Math.max(.05, f.cam.zoom)) ;

      // 1. papers
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaaFB);
      gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.clearColor(...(f.ground || [.945, .930, .898]), 0); gl.clear(gl.COLOR_BUFFER_BIT);
      let P = this.paperProg; gl.useProgram(P.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.noise);
      gl.uniform1i(P.u.u_noise, 0); gl.uniform1f(P.u.u_lod, lod); gl.uniformMatrix3fv(P.u.u_view, false, view);
      gl.bindVertexArray(this.paperVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.paperBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.paperPos);
      for (const q of f.sheets) {
        const p = q.paper, m = q.m;
        gl.uniformMatrix3fv(P.u.u_model, false, m ? [m[0], m[1], 0, m[2], m[3], 0, m[4], m[5], 1] : [1, 0, 0, 0, 1, 0, 0, 0, 1]);
        gl.uniform3fv(P.u.u_color, q.color || p.color3); gl.uniform1f(P.u.u_height, (p.z + 1) / 255); gl.uniform1f(P.u.u_seed, p.z + 1);
        gl.drawElements(gl.TRIANGLES, p.tri.length, gl.UNSIGNED_SHORT, p.t0 * 2);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.msaaFB); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.paperFB);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindTexture(gl.TEXTURE_2D, this.paperTex);
      gl.generateMipmap(gl.TEXTURE_2D);

      // 2. the line
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.inkFB);
      gl.clearBufferfv(gl.COLOR, 0, [-100, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
      if (f.last >= f.first) {
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true);
        P = this.lineProg; gl.useProgram(P.p);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.pos);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.paperTex);
        gl.uniform1i(P.u.u_paper, 0); gl.uniformMatrix3fv(P.u.u_px, false, px); gl.uniform2f(P.u.u_res, W, H);
        gl.uniform1f(P.u.u_fine, f.fine * u1); gl.uniform1f(P.u.u_bold, f.bold * u1); gl.uniform1f(P.u.u_far, f.far);
        gl.uniform1f(P.u.u_boil, f.boil * u1); gl.uniform1f(P.u.u_tick, f.tick);
        gl.uniform1f(P.u.u_first, f.first); gl.uniform1f(P.u.u_last, f.last); gl.uniform1f(P.u.u_lastU, f.lastU);
        gl.uniform1f(P.u.u_tipS, f.tipS); gl.uniform1f(P.u.u_woolS, f.woolS); gl.uniform1f(P.u.u_life, f.life || 0); gl.uniform2fv(P.u.u_rain, f.rainS || [0, 0]);
        gl.bindVertexArray(this.lineVAO);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(this.line.n - 1, f.last + 1));
        gl.disable(gl.DEPTH_TEST);
      }

      // 3. together
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      P = this.finalProg; gl.useProgram(P.p); gl.bindVertexArray(this.empty);
      [[this.paperTex, 'u_paper'], [this.ink0, 'u_ink0'], [this.ink1, 'u_ink1'], [this.words, 'u_words'], [this.noise, 'u_noise']].forEach(([t, n], i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[n], i);
      });
      gl.uniform2f(P.u.u_res, W, H); gl.uniform2f(P.u.u_light, -.62, .78); gl.uniformMatrix3fv(P.u.u_world, false, inv);
      gl.uniform1f(P.u.u_px, Math.max(.6, u1)); gl.uniform1f(P.u.u_shadow, (3.2 + 2.6 * Math.max(0, lod)) * u1);
      gl.uniform1f(P.u.u_time, f.time); gl.uniform1f(P.u.u_far, f.far); gl.uniform1f(P.u.u_lod, lod);
      gl.uniform1f(P.u.u_wordsOn, f.words ? 1 : 0); gl.uniform4fv(P.u.u_wordsAt, f.words || [0, 0, 1, 1]); gl.uniform1f(P.u.u_wet, f.wet); gl.uniform1f(P.u.u_dim, f.dim || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }
  }

  root.Press = Press;
})(window);
