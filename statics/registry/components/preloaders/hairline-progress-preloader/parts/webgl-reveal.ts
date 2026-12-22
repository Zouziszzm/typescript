export interface WebGLRevealOptions {
  /** Veil mix toward #fbf9f5 light surface (0..1) */
  veilStrength?: number;
  /** Chromatic aberration multiplier along wavefront (default 3) */
  aberration?: number;
}

export interface WebGLRevealController {
  setReveal: (value: number) => void;
  setUnblur: (value: number) => void;
  setReblur: (value: number) => void;
  resize: () => void;
  destroy: () => void;
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uReveal;
uniform float uUnblur;
uniform float uReblur;
uniform float uVeil;
uniform float uAberration;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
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
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

struct MaskResult {
  float mask;
  float front;
  float dist;
  vec2  p;
  float intensity;
};

MaskResult computeMask(float progress, vec2 aspectVec, vec2 uv, vec2 center, float time) {
  float intensity = sin(clamp(progress, 0.0, 1.0) * PI);
  vec2  p         = (uv - center) * aspectVec;
  float dist      = length(p);
  float angle     = atan(p.y, p.x);

  float c         = 0.1;
  float maxRadius = length(aspectVec * 0.5) + c * 2.0;
  float baseFront = progress * maxRadius - c;

  float wobble    = sin(angle * 6.0 + time * 3.0) * 0.04 * intensity;
  float front     = baseFront + wobble * smoothstep(0.0, 0.2, baseFront);

  float mask      = 1.0 - smoothstep(front - 0.06, front + 0.06, dist);

  return MaskResult(mask, front, dist, p, intensity);
}

struct WaveResult {
  vec2 offset;
  vec2 shift;
};

WaveResult computeWave(MaskResult m, vec2 aspectVec, float distortion, float freq, float time) {
  float band = 1.0 - smoothstep(0.0, 0.36, abs(m.dist - m.front));
  float ripple = sin(m.dist * freq - time * 8.0) * band * (0.06 * distortion);
  float ambientWave = sin(m.dist * 8.0 - time * 2.0) * (0.012 * distortion);

  vec2 dir = (m.p / max(m.dist, 1e-4)) / aspectVec * (m.intensity * smoothstep(0.0, 0.15, m.dist));

  vec2 offset = dir * (ripple + ambientWave);
  vec2 shift  = dir * (band * 0.006);
  return WaveResult(offset, shift);
}

// Soft warm-paper atmospheric field (#fbf9f5 + subtle #d94e28 / #e8e4dc)
vec3 sampleField(vec2 uv, float t) {
  vec2 p = uv - 0.5;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  p.x *= aspect;

  vec3 base = vec3(0.9843, 0.9765, 0.9608); // #fbf9f5
  vec3 stone = vec3(0.910, 0.894, 0.863);   // #e8e4dc
  vec3 warm = vec3(0.851, 0.306, 0.157);    // #d94e28

  float mist = fbm(vec2(p.x * 1.2 + t * 0.03, p.y * 1.4 - t * 0.02));
  float glow = exp(-length(p - vec2(-0.15, 0.1)) * 1.8) * 0.16;

  vec3 col = mix(base, stone, mist * 0.55);
  col = mix(col, warm, glow);
  return col;
}

void main() {
  vec2 aspectVec = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
  vec3 veilColor = vec3(0.9843, 0.9765, 0.9608); // #fbf9f5

  MaskResult bgMask = computeMask(uReveal, aspectVec, vUv, vec2(0.5), uTime);
  WaveResult bgWave = computeWave(bgMask, aspectVec, 0.5, 40.0, uTime);

  MaskResult t = computeMask(uUnblur, aspectVec, vUv, vec2(0.5), uTime);
  MaskResult n = computeMask(uReblur, aspectVec, vUv, vec2(0.5), uTime);

  vec2 r = computeWave(n, aspectVec, 0.4, 15.0, uTime).offset
         - computeWave(t, aspectVec, 0.4, 15.0, uTime).offset;

  vec2 s = bgWave.shift * uAberration;
  vec2 baseUv = vUv + bgWave.offset;

  vec3 c = vec3(
    sampleField(baseUv + r + s, uTime).r,
    sampleField(baseUv + r, uTime).g,
    sampleField(baseUv + r - s, uTime).b
  );

  float o = max(1.0 - t.mask, n.mask);
  float focusAlpha = 1.0 - o;
  c = mix(c, sampleField(baseUv - r, uTime), focusAlpha * 0.35);

  c = mix(c, veilColor, uVeil);
  outColor = vec4(mix(veilColor, c, bgMask.mask), bgMask.mask);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createWebGLReveal(
  canvas: HTMLCanvasElement,
  options: WebGLRevealOptions = {}
): WebGLRevealController | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const uResolution = gl.getUniformLocation(program, 'uResolution');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uReveal = gl.getUniformLocation(program, 'uReveal');
  const uUnblur = gl.getUniformLocation(program, 'uUnblur');
  const uReblur = gl.getUniformLocation(program, 'uReblur');
  const uVeil = gl.getUniformLocation(program, 'uVeil');
  const uAberration = gl.getUniformLocation(program, 'uAberration');

  let revealValue = 0;
  let unblurValue = 0;
  let reblurValue = 0;
  let rafId = 0;
  let destroyed = false;
  const start = performance.now();

  const veilAmt = options.veilStrength ?? 0.35;
  const aberrationAmt = options.aberration ?? 3;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr * 0.5));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr * 0.5));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  resize();

  const render = () => {
    if (destroyed) return;
    const elapsed = (performance.now() - start) * 0.001;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsed);
    gl.uniform1f(uReveal, revealValue);
    gl.uniform1f(uUnblur, unblurValue);
    gl.uniform1f(uReblur, reblurValue);
    gl.uniform1f(uVeil, veilAmt);
    gl.uniform1f(uAberration, aberrationAmt);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = requestAnimationFrame(render);
  };

  rafId = requestAnimationFrame(render);

  return {
    setReveal: (v: number) => {
      revealValue = v;
    },
    setUnblur: (v: number) => {
      unblurValue = v;
    },
    setReblur: (v: number) => {
      reblurValue = v;
    },
    resize,
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
