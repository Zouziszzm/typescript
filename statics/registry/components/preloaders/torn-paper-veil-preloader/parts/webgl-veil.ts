export interface VeilShaderParams {
  width: number;
  height: number;
  dpr: number;
  /** Top clip inset in [0..1] fraction of height */
  topInset: number;
  /** Bottom clip inset in [0..1] fraction of height */
  bottomInset: number;
  /** Base paper RGB in [0..1] */
  paperRgb: [number, number, number];
  /** Ink RGB in [0..1] */
  inkRgb: [number, number, number];
  isDark: boolean;
  /** Fusion factor [0..1] (0 = full torn pulp edge, 1 = fused into background) */
  fuse: number;
  /** Tear pulp strip thickness multiplier (default 1.0) */
  stripScale: number;
  /** Tear edge jaggedness multiplier (default 1.0) */
  jagScale: number;
  /** Cast shadow strength (0..0.35) */
  shadow: number;
  /** Deckle rim strength (0..0.3) */
  deckle: number;
  /** Elapsed time in seconds */
  time: number;
}

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r || 0, g || 0, b || 0];
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number.isFinite(r) ? r : 0.12,
    Number.isFinite(g) ? g : 0.12,
    Number.isFinite(b) ? b : 0.12,
  ];
}

/**
 * Generates the 512x512 procedural cotton paper fiber & pulp texture (Yu(512))
 */
function createPaperFiberCanvas(size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random generator so fiber texture is consistent
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft cotton pulp mottling ellipses
  for (let i = 0; i < 260; i++) {
    const c = (225 + (rand() * 26 - 13)) | 0;
    ctx.fillStyle = `rgba(${c},${c - 4},${c - 12},0.10)`;
    ctx.beginPath();
    ctx.ellipse(
      rand() * size,
      rand() * size,
      8 + rand() * 42,
      4 + rand() * 14,
      (rand() - 0.5) * 0.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Horizontal-biased torn paper fiber strands
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 34;
    const c = (196 + rand() * 56) | 0;
    ctx.strokeStyle = `rgba(${c},${c - 5},${c - 14},${0.1 + rand() * 0.22})`;
    ctx.lineWidth = rand() < 0.85 ? 1 : 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 4);
    ctx.stroke();
  }

  // Fine organic pulp flecks
  for (let i = 0; i < 380; i++) {
    const c = (120 + rand() * 60) | 0;
    ctx.fillStyle = `rgba(${c},${c - 8},${c - 18},${0.12 + rand() * 0.2})`;
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1);
  }

  return canvas;
}

const VERT_SRC = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTop;
uniform float uBot;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uHi;
uniform float uStrength;
uniform float uTime;
uniform vec4 uTune;       // x: sheetStep, y: shadow, z: lightTear, w: deckle
uniform float uPitch;
uniform float uFuse;
uniform float uStripScale;
uniform float uJagScale;
uniform sampler2D uFiber;

out vec4 outColor;

#define PI 3.1415926538

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  float v = (vnoise(p) - 0.5) * 0.5;
  p = r * p * 2.03;
  v += (vnoise(p) - 0.5) * 0.25;
  p = r * p * 2.03;
  return v + (vnoise(p) - 0.5) * 0.125;
}

// Recession of a torn limit behind its clip line (device px, >= 0).
float limitRecession(float aU, float env, float travel, float seed, float vh, float t, float jag) {
  float bump = 0.2 * sin(travel * PI);
  float rip = fbm(vec2(aU * 3.5 + t * 0.12, seed + t * 0.3)) * 0.045 * 2.0 * jag;
  float wave = (vnoise(vec2(aU * 1.2 - t * 0.22, seed + 7.0 + t * 0.45)) - 0.5) * 0.09 * 2.0 * jag;
  return max((bump + rip + wave) * env, 0.0) * vh;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float y = uRes.y - px.y; // top-down, matches clip insets
  float vh = max(uRes.y, 1.0);
  float aU = px.x / vh;

  float pT = clamp(1.0 - uTop / vh, 0.0, 1.0);
  float pB = clamp(uBot / vh, 0.0, 1.0);
  float envT = sin(pT * PI);
  float envB = pow(sin(pB * PI), 0.6);

  float stripT = 0.07 * uStripScale * envT * vh;
  float stripB = 0.07 * 1.3 * uStripScale * envB * vh;

  // TOP edge: sheet limit + decorrelated strip limit
  float recSheetT = limitRecession(aU, envT, uTop / vh, 3.7, vh, uTime, uJagScale) + stripT;
  float recStripT = min(
    limitRecession(aU + 1.0, envT, uTop / vh, 11.3, vh, uTime, uJagScale),
    recSheetT - 1.0
  );

  // BOTTOM edge (trails reveals): mirrored
  float botLine = vh - uBot;
  float recSheetB = limitRecession(aU, envB, 1.0 - uBot / vh, 23.1, vh, uTime, uJagScale) * 1.1 + stripB;
  float recStripB = min(
    limitRecession(aU + 1.0, envB, 1.0 - uBot / vh, 31.9, vh, uTime, uJagScale) * 1.1,
    recSheetB - 1.0
  );

  float sT = (y - uTop) - recSheetT;
  float tT = (y - uTop) - recStripT;
  float sB = (botLine - y) - recSheetB;
  float tB = (botLine - y) - recStripB;
  float inSheet = min(sT, sB);
  float inStrip = min(tT, tB);

  if (inStrip < 0.0) {
    // Beyond the tear: floating sheet drops a soft shadow onto the revealed page below
    float sh = exp(-(-inStrip) / (vh * 0.016)) * uTune.y * (1.0 - uFuse);
    outColor = vec4(0.0, 0.0, 0.0, sh);
    return;
  }

  if (inSheet < 0.0) {
    // The fiber strip — exposed torn cotton pulp between the two limits
    float lum = dot(
      texture(uFiber, vec2(aU * 1.4 + uTime * 0.02, (y / vh) * 1.4 - uTime * 0.013)).rgb,
      vec3(0.3333)
    );
    float t = 0.62 + clamp((lum - 0.54) * 1.65, -0.22, 0.38);
    vec3 pulpBright = vec3(0.996, 0.993, 0.985);
    vec3 pulpFiberTone = vec3(0.83, 0.81, 0.77);
    vec3 fib = mix(pulpFiberTone, pulpBright, clamp(t, 0.0, 1.0));

    // Shadowed lower lip where the pulp strip meets the solid sheet
    float lip = smoothstep(-3.5, 0.0, inSheet);
    fib *= mix(1.0, 0.84, lip);

    // Subtle outer edge definition where the torn pulp meets the cast shadow
    float outerEdge = 1.0 - smoothstep(0.0, 2.2, inStrip);
    fib *= mix(1.0, 0.88, outerEdge);

    // Optional boot-exit fusion into ground stock
    fib = mix(fib, uPaper, uFuse);
    outColor = vec4(fib, 1.0);
    return;
  }

  // Solid sheet: viewport-fixed house paper stock + 45 deg halftone screen
  vec2 sp = vec2(aU, y / vh);
  float d = 0.0;
  d += (vnoise(sp * 900.0) - 0.5) * 0.032;
  d += (hash(px * 1.013) - 0.5) * 0.014;
  d += (vnoise(sp * 46.0) - 0.5) * 0.021;
  float H = fbm(sp * 4.6);
  vec2 g = vec2(dFdx(H), dFdy(H)) * vh;
  float tonal = dot(normalize(vec2(0.6, 0.8)), g) * 0.0018;

  // 45-degree rotated halftone dot screen
  float tone = clamp(0.5 + tonal * 9.0, 0.0, 1.0);
  vec2 hp = mat2(0.7071, 0.7071, -0.7071, 0.7071) * px / max(uPitch, 2.0);
  float cellD = length(fract(hp) - 0.5);
  float dotR = mix(0.08, 0.66, tone);
  float ht = smoothstep(dotR + 0.16, dotR - 0.16, cellD);
  float ampH = (0.24 + 0.76 * smoothstep(0.0, 0.14, abs(tone - 0.5))) * 0.62;
  d += mix(tonal, (ht - 0.5) * 0.16, ampH);

  vec3 sheet = mix(uPaper, uInk, uTune.x * (1.0 - uFuse));
  vec3 col = mix(sheet, uInk, clamp(max(d, 0.0) * uStrength, 0.0, 0.3));
  col = mix(col, uHi, clamp(max(-d, 0.0) * uStrength, 0.0, 0.25));

  // Deckle rim — crisp shadow line right where the solid sheet meets the torn pulp strip
  col = mix(col, uInk, (1.0 - smoothstep(0.0, 2.5, inSheet)) * uTune.w * (1.0 - uFuse));
  col += (hash(px * 1.7) - 0.5) / 255.0;

  outColor = vec4(col, 1.0);
}
`;

export class TornPaperVeilRenderer {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vs: WebGLShader | null = null;
  private fs: WebGLShader | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private fiberTex: WebGLTexture | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};

  init(canvas: HTMLCanvasElement): boolean {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
    });
    if (!gl || gl.isContextLost()) return false;

    const compile = (type: number, src: string): WebGLShader | null => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    const program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return false;
    }

    this.gl = gl;
    this.vs = vs;
    this.fs = fs;
    this.program = program;
    this.vao = gl.createVertexArray();

    const names = [
      'uRes',
      'uTop',
      'uBot',
      'uPaper',
      'uInk',
      'uHi',
      'uStrength',
      'uTime',
      'uTune',
      'uPitch',
      'uFuse',
      'uStripScale',
      'uJagScale',
      'uFiber',
    ];
    for (const name of names) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }

    // Upload 512x512 procedural paper fiber texture
    const tex = gl.createTexture();
    if (tex) {
      this.fiberTex = tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        createPaperFiberCanvas(512)
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    }

    return true;
  }

  render(canvas: HTMLCanvasElement, params: VeilShaderParams): void {
    const gl = this.gl;
    if (!gl || !this.program || !this.vao) return;

    const pixelW = Math.max(1, Math.round(params.width * params.dpr));
    const pixelH = Math.max(1, Math.round(params.height * params.dpr));

    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    gl.viewport(0, 0, pixelW, pixelH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    if (this.fiberTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fiberTex);
    }

    const [pr, pg, pb] = params.paperRgb;
    const [ir, ig, ib] = params.inkRgb;
    const hi: [number, number, number] = [
      Math.min(1, Math.max(0, pr + (pr - ir) * 0.5)),
      Math.min(1, Math.max(0, pg + (pg - ig) * 0.5)),
      Math.min(1, Math.max(0, pb + (pb - ib) * 0.5)),
    ];

    const sheetStep = params.isDark ? 0.0 : 0.03;
    const lightTear = params.isDark ? 0.05 : 0.92;
    // Step time at 8fps like Carter's stop-motion paper shimmer (Math.floor(c * 8) / 8)
    const steppedTime = Math.floor(params.time * 8) / 8;

    gl.uniform2f(this.uniforms.uRes, pixelW, pixelH);
    gl.uniform1f(this.uniforms.uTop, params.topInset * pixelH);
    gl.uniform1f(this.uniforms.uBot, params.bottomInset * pixelH);
    gl.uniform3f(this.uniforms.uPaper, pr, pg, pb);
    gl.uniform3f(this.uniforms.uInk, ir, ig, ib);
    gl.uniform3f(this.uniforms.uHi, hi[0], hi[1], hi[2]);
    gl.uniform1f(this.uniforms.uStrength, params.isDark ? 0.68 : 1.0);
    gl.uniform1f(this.uniforms.uTime, steppedTime);
    gl.uniform4f(
      this.uniforms.uTune,
      sheetStep,
      params.shadow,
      lightTear,
      params.deckle
    );
    gl.uniform1f(this.uniforms.uPitch, 6.0);
    gl.uniform1f(this.uniforms.uFuse, params.fuse);
    gl.uniform1f(this.uniforms.uStripScale, params.stripScale);
    gl.uniform1f(this.uniforms.uJagScale, params.jagScale);
    gl.uniform1i(this.uniforms.uFiber, 0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    if (this.fiberTex) gl.deleteTexture(this.fiberTex);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.program) gl.deleteProgram(this.program);
    if (this.vs) gl.deleteShader(this.vs);
    if (this.fs) gl.deleteShader(this.fs);
    this.gl = null;
  }
}
