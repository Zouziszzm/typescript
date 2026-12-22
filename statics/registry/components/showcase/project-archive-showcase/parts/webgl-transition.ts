import { renderFrameToCanvas } from './data';
import type { EditorialCanvasSpec } from './types';

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface WebGLPlaneTask {
  id: string;
  image: HTMLImageElement;
  canvasSpec?: EditorialCanvasSpec;
  aspectRatio?: number;
  from: RectBox;
  to: RectBox;
  targetEl?: HTMLElement;
  exit: boolean;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInQuad(t: number): number {
  return t * t;
}

// 3-segment cubic-bezier ease matching gilhuybrecht.com's WebGL plane flip
const FLIP_SEGMENTS: ReadonlyArray<readonly [number, number, number, number, number, number, number, number]> = [
  [0, 0, 0.094, 0.026, 0.124, 0.127, 0.157, 0.29],
  [0.157, 0.29, 0.197, 0.486, 0.254, 0.8, 0.348, 0.884],
  [0.348, 0.884, 0.42, 0.949, 0.374, 1, 1, 1],
];

function cubicBezier(t: number, p0: number, p1: number, p2: number, p3: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

function gilhuybrechtFlipEase(n: number): number {
  if (n <= 0) return 0;
  if (n >= 1) return 1;
  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of FLIP_SEGMENTS) {
    if (n > x3) continue;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) * 0.5;
      if (cubicBezier(mid, x0, x1, x2, x3) < n) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return cubicBezier((lo + hi) * 0.5, y0, y1, y2, y3);
  }
  return 1;
}

const VERT_SRC = `#version 300 es
precision highp float;

in vec2 a_uv;

uniform float u_progress;
uniform float u_exit;
uniform vec2 u_pinch;
uniform float u_pinchFall;
uniform float u_pinchPull;
uniform float u_pinchBow;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_viewport;

out vec2 vUv;
out float vShape;
out float vParab;

const float PI = 3.14159265;

void main() {
  vUv = a_uv;

  vec2 dir = vec2(
    (u_to.x + u_to.z * 0.5) - (u_from.x + u_from.z * 0.5),
    -((u_to.y + u_to.w * 0.5) - (u_from.y + u_from.w * 0.5))
  );

  float sx0 = step(0.0, dir.x);
  float sy0 = step(0.0, dir.y);
  float ax = mix(1.0 - a_uv.x, a_uv.x, sx0);
  float ay = mix(1.0 - a_uv.y, a_uv.y, sy0);
  float activation = 1.0 - sqrt(ax * ax * 0.6 + ay * ay * 0.4);

  vec2 uvScreen = vec2(a_uv.x, 1.0 - a_uv.y);
  vec2 fromPixel = u_from.xy + uvScreen * u_from.zw;
  vec2 toPixel = u_to.xy + uvScreen * u_to.zw;

  float lead = 1.0 - activation;
  float stagger = 0.225;

  if (u_exit > 0.5) {
    lead = 1.0 - clamp(distance(fromPixel, u_pinch) / max(u_pinchFall, 1.0), 0.0, 1.0);
    stagger = 0.0;
  }

  float vertexProgress = clamp(u_progress / max(1.0 - lead * stagger, 0.001), 0.0, 1.0);
  vertexProgress = 1.0 - (1.0 - vertexProgress) * (1.0 - vertexProgress);

  vec2 pixel = mix(fromPixel, toPixel, vertexProgress);

  if (u_exit > 0.5) {
    pixel.y += (u_pinch.y - fromPixel.y) * vertexProgress * u_pinchPull;
  }

  float parab = u_progress * (1.0 - u_progress) * 4.0;
  float dome = sin(a_uv.x * PI) * sin(a_uv.y * PI);
  float shape = dome * 0.5 + lead * 0.5;
  float lift = parab * shape * 8.0;

  if (u_exit > 0.5) {
    shape = lead;
    lift = parab * (lead - 0.5) * u_pinchBow;
  }

  vShape = shape;
  vParab = parab;

  vec2 ndc = vec2(
    (pixel.x / u_viewport.x) * 2.0 - 1.0,
    1.0 - (pixel.y / u_viewport.y) * 2.0
  );
  float persp = 1.0 + lift * 0.002;
  gl_Position = vec4(ndc * persp, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_texture;
uniform float u_alpha;

in vec2 vUv;
in float vShape;
in float vParab;

out vec4 outColor;

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec4 tex = texture(u_texture, uv);
  vec3 col = tex.rgb;
  float shade = vParab * (vShape - 0.5) * 2.0;
  col *= 1.0 + shade * 0.22;
  outColor = vec4(col, tex.a * u_alpha);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function runWebGLTransition(
  canvas: HTMLCanvasElement,
  tasks: WebGLPlaneTask[],
  onComplete: () => void
): () => void {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
  });
  if (!gl || tasks.length === 0) {
    onComplete();
    return () => {};
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    onComplete();
    return () => {};
  }

  const program = gl.createProgram();
  if (!program) {
    onComplete();
    return () => {};
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    onComplete();
    return () => {};
  }

  // Subdivided 24x24 grid geometry
  const segs = 24;
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segs; iy++) {
    const v = iy / segs;
    for (let ix = 0; ix <= segs; ix++) {
      const u = ix / segs;
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < segs; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * (segs + 1) + ix;
      const b = a + 1;
      const c = a + (segs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
  const uvLoc = gl.getAttribLocation(program, 'a_uv');
  gl.enableVertexAttribArray(uvLoc);
  gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  const canvasRect = canvas.getBoundingClientRect();
  const cw = canvasRect.width || window.innerWidth;
  const ch = canvasRect.height || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  // Upload each texture from an HTMLCanvasElement (bypasses Safari's SVG-to-WebGL texImage2D bug)
  const textures = tasks.map((task) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const ratio =
      task.aspectRatio ||
      (task.from.height > 0 ? task.from.width / task.from.height : 1);
    const sourceCanvas = renderFrameToCanvas(task.canvasSpec, task.image, ratio);

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      sourceCanvas
    );
    return tex;
  });

  const uProgress = gl.getUniformLocation(program, 'u_progress');
  const uExit = gl.getUniformLocation(program, 'u_exit');
  const uPinch = gl.getUniformLocation(program, 'u_pinch');
  const uPinchFall = gl.getUniformLocation(program, 'u_pinchFall');
  const uPinchPull = gl.getUniformLocation(program, 'u_pinchPull');
  const uPinchBow = gl.getUniformLocation(program, 'u_pinchBow');
  const uFrom = gl.getUniformLocation(program, 'u_from');
  const uTo = gl.getUniformLocation(program, 'u_to');
  const uViewport = gl.getUniformLocation(program, 'u_viewport');
  const uAlpha = gl.getUniformLocation(program, 'u_alpha');
  const uTex = gl.getUniformLocation(program, 'u_texture');

  const morphDurationMs = 1150;
  const exitDurationMs = 700;
  let startTime: number | null = null;

  let rafId = 0;
  let handoffRafId = 0;
  let disposed = false;

  const drawFrame = (elapsedMs: number) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.uniform2f(uViewport, cw, ch);
    gl.uniform2f(uPinch, cw, ch * 0.5);
    gl.uniform1f(uPinchFall, Math.hypot(cw, ch));
    gl.uniform1f(uPinchPull, 0.45);
    gl.uniform1f(uPinchBow, 18.0);
    gl.uniform1i(uTex, 0);

    const ordered = tasks
      .map((task, idx) => ({ task, idx }))
      .sort((a, b) => Number(b.task.exit) - Number(a.task.exit));

    for (const { task, idx } of ordered) {
      let progress: number;
      let alpha = 1;

      if (task.exit) {
        const raw = Math.min(Math.max(elapsedMs / exitDurationMs, 0), 1);
        progress = easeInOutCubic(raw);
        if (raw > 0.55) {
          const fadeRaw = Math.min((raw - 0.55) / 0.45, 1);
          alpha = 1 - easeInQuad(fadeRaw);
        }
      } else {
        const raw = Math.min(Math.max(elapsedMs / morphDurationMs, 0), 1);
        progress = gilhuybrechtFlipEase(raw);
      }

      if (alpha <= 0.01) continue;

      const liveTo =
        !task.exit && task.targetEl
          ? task.targetEl.getBoundingClientRect()
          : task.to;

      const fx = task.from.left - canvasRect.left;
      const fy = task.from.top - canvasRect.top;
      const tx = liveTo.left - canvasRect.left;
      const ty = liveTo.top - canvasRect.top;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[idx]);
      gl.uniform1f(uProgress, progress);
      gl.uniform1f(uExit, task.exit ? 1.0 : 0.0);
      gl.uniform4f(uFrom, fx, fy, task.from.width, task.from.height);
      gl.uniform4f(
        uTo,
        tx,
        ty,
        liveTo.width || task.to.width,
        liveTo.height || task.to.height
      );
      gl.uniform1f(uAlpha, alpha);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }
  };

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    cancelAnimationFrame(handoffRafId);
    textures.forEach((t) => gl.deleteTexture(t));
    gl.deleteBuffer(uvBuf);
    gl.deleteBuffer(idxBuf);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  const tick = (now: number) => {
    if (disposed) return;
    if (startTime === null) startTime = now;
    const elapsed = Math.max(0, now - startTime);
    drawFrame(elapsed);

    if (elapsed >= morphDurationMs) {
      onComplete();
      handoffRafId = requestAnimationFrame(() => {
        cleanup();
      });
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  drawFrame(0);
  rafId = requestAnimationFrame(tick);

  return cleanup;
}
