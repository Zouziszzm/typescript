import { renderCipherFrameToCanvas } from './data';
import type { CipherRollerItem } from './types';

export interface CardRenderState {
  index: number;
  cx: number;
  cy: number;
  width: number;
  height: number;
  zDepth: number;
  tangentX: number;
  tangentY: number;
  uvOffsetX: number;
  uvOffsetY: number;
  hoverAmount: number;
  focusAmount: number;
  brightness: number;
  alpha: number;
  pointerLocalX: number;
  pointerLocalY: number;
}

export interface RollerDrawParams {
  width: number;
  height: number;
  dpr: number;
  velocity: number;
  scrollDistortion: number;
  rgbShift: number;
  cards: CardRenderState[];
}

const VERT_SRC = `#version 300 es
precision highp float;

in vec2 a_uv;

uniform vec2 u_viewport;
uniform vec2 u_center;
uniform vec2 u_size;
uniform vec2 u_tangent;
uniform vec2 u_pointerLocal;
uniform float u_velocity;
uniform float u_scrollDistortion;
uniform float u_hover;
uniform float u_focus;

out vec2 vUv;
out float vShade;

const float PI = 3.14159265359;

void main() {
  vUv = a_uv;

  // Local centered coords in [-0.5, 0.5]
  vec2 local = a_uv - 0.5;
  vec2 pixelOffset = local * u_size;

  // Unit orbital tangent & normal
  vec2 T = normalize(u_tangent + vec2(0.0001, 0.0));
  vec2 N = vec2(-T.y, T.x);

  float alongT = dot(local, T);
  float alongN = dot(local, N);

  // Dampen distortion when focused in center
  float activeWave = 1.0 - u_focus * 0.9;
  float vel = clamp(u_velocity, -3.0, 3.0) * u_scrollDistortion * activeWave;

  // Gentle parabolic edge lag & subtle wave along the orbital path
  float edgeDist = dot(local, local) * 2.0;
  float dome = sin(a_uv.x * PI) * sin(a_uv.y * PI);

  float ripple = sin(alongT * PI * 1.4 + vel * 0.5) * vel * 6.5;
  float dragLag = -vel * edgeDist * 8.5;
  float radialBow = abs(vel) * (dome - 0.35) * 5.0 * sign(alongN + 0.001);

  pixelOffset += T * (dragLag + ripple * 0.4);
  pixelOffset += N * (radialBow + ripple * 0.45);

  // Gentle hover 3D perspective tilt & lift toward local cursor
  float hoverTilt = (local.x * u_pointerLocal.x - local.y * u_pointerLocal.y) * u_hover * 5.0;
  float hoverLift = dome * u_hover * 3.5;

  vec2 finalPixel = u_center + pixelOffset;

  vec2 ndc = vec2(
    (finalPixel.x / max(u_viewport.x, 1.0)) * 2.0 - 1.0,
    1.0 - (finalPixel.y / max(u_viewport.y, 1.0)) * 2.0
  );

  float persp = 1.0 - (hoverTilt - hoverLift) * 0.0008;
  gl_Position = vec4(ndc * persp, 0.0, 1.0);

  vShade = (alongT * vel * 0.045) + (hoverTilt * 0.006) + (dome * u_hover * 0.03);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
in float vShade;

uniform sampler2D u_texture;
uniform vec2 u_uvOffset;
uniform vec2 u_tangent;
uniform float u_zoom;
uniform float u_rgbShift;
uniform float u_brightness;
uniform float u_alpha;
uniform float u_hover;

out vec4 outColor;

vec2 transformUv(vec2 uv, float zoom, vec2 offset) {
  vec2 centered = (uv - 0.5) / max(zoom, 0.01) + 0.5 + offset;
  return clamp(centered, 0.002, 0.998);
}

void main() {
  vec2 flippedUv = vec2(vUv.x, 1.0 - vUv.y);
  float zoom = u_zoom + abs(u_rgbShift) * 0.5;
  vec2 baseUv = transformUv(flippedUv, zoom, u_uvOffset);

  vec2 shiftDir = normalize(u_tangent + vec2(0.0001, 0.0)) * u_rgbShift;
  float r = texture(u_texture, clamp(baseUv + shiftDir, 0.002, 0.998)).r;
  vec4 gba = texture(u_texture, baseUv);
  float b = texture(u_texture, clamp(baseUv - shiftDir, 0.002, 0.998)).b;

  vec3 color = vec3(r, gba.g, b);

  // Subtle surface shading from wave + hover tilt
  color *= 1.0 + vShade;

  // Brightness & depth modulation
  color *= u_brightness;

  outColor = vec4(color, gba.a * u_alpha);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string
): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export class CipherWebGLRollerRenderer {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vs: WebGLShader | null = null;
  private fs: WebGLShader | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private uvBuf: WebGLBuffer | null = null;
  private idxBuf: WebGLBuffer | null = null;
  private indexCount = 0;
  private textures: WebGLTexture[] = [];
  private uniforms: Record<string, WebGLUniformLocation | null> = {};

  init(canvas: HTMLCanvasElement, items: CipherRollerItem[]): boolean {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl || gl.isContextLost()) return false;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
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

    // Build 28x28 subdivided plane geometry
    const segs = 28;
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

    this.indexCount = indices.length;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    this.uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

    const uvLoc = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

    this.idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    gl.bindVertexArray(null);

    const uniformNames = [
      'u_viewport',
      'u_center',
      'u_size',
      'u_tangent',
      'u_pointerLocal',
      'u_velocity',
      'u_scrollDistortion',
      'u_hover',
      'u_focus',
      'u_texture',
      'u_uvOffset',
      'u_zoom',
      'u_rgbShift',
      'u_brightness',
      'u_alpha',
    ];
    for (const name of uniformNames) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }

    this.uploadItems(items);
    return true;
  }

  uploadItems(items: CipherRollerItem[]): void {
    const gl = this.gl;
    if (!gl) return;

    this.textures.forEach((t) => gl.deleteTexture(t));
    this.textures = [];

    items.forEach((item, idx) => {
      const tex = gl.createTexture();
      if (!tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      // Immediately upload our standard Statics geometric editorial Canvas2D texture
      const sourceCanvas = renderCipherFrameToCanvas(item.canvasSpec, null);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sourceCanvas
      );
      this.textures[idx] = tex;

      // If a custom imageUrl (e.g. from /public) is provided without canvasSpec, load it
      if (item.imageUrl && !item.canvasSpec) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (!this.gl || !this.textures[idx]) return;
          const customCanvas = renderCipherFrameToCanvas(undefined, img);
          this.gl.bindTexture(this.gl.TEXTURE_2D, this.textures[idx]);
          this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, 1);
          this.gl.texImage2D(
            this.gl.TEXTURE_2D,
            0,
            this.gl.RGBA,
            this.gl.RGBA,
            this.gl.UNSIGNED_BYTE,
            customCanvas
          );
        };
        img.src = item.imageUrl;
      }
    });
  }

  render(canvas: HTMLCanvasElement, params: RollerDrawParams): void {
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

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA
    );

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uniforms.u_viewport, params.width, params.height);
    gl.uniform1f(this.uniforms.u_velocity, params.velocity);
    gl.uniform1f(this.uniforms.u_scrollDistortion, params.scrollDistortion);
    gl.uniform1i(this.uniforms.u_texture, 0);

    // Base pass: sort cards back-to-front by natural orbital zDepth
    const sorted = [...params.cards].sort((a, b) => a.zDepth - b.zDepth);

    const baseChroma =
      Math.min(0.012, Math.abs(params.velocity) * 0.0022) * params.rgbShift;

    const drawCard = (card: CardRenderState, alphaOverride: number) => {
      const tex = this.textures[card.index];
      if (!tex || alphaOverride <= 0.004) return;

      const zoom =
        1.06 +
        card.hoverAmount * 0.038 +
        Math.abs(params.velocity) * 0.008 * params.scrollDistortion;
      const cardChroma = baseChroma * (1 - card.focusAmount * 0.85);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);

      gl.uniform2f(this.uniforms.u_center, card.cx, card.cy);
      gl.uniform2f(this.uniforms.u_size, card.width, card.height);
      gl.uniform2f(this.uniforms.u_tangent, card.tangentX, card.tangentY);
      gl.uniform2f(
        this.uniforms.u_pointerLocal,
        card.pointerLocalX,
        card.pointerLocalY
      );
      gl.uniform1f(this.uniforms.u_hover, card.hoverAmount);
      gl.uniform1f(this.uniforms.u_focus, card.focusAmount);
      gl.uniform2f(this.uniforms.u_uvOffset, card.uvOffsetX, card.uvOffsetY);
      gl.uniform1f(this.uniforms.u_zoom, zoom);
      gl.uniform1f(this.uniforms.u_rgbShift, cardChroma);
      gl.uniform1f(this.uniforms.u_brightness, card.brightness);
      gl.uniform1f(this.uniforms.u_alpha, alphaOverride);

      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    };

    for (const card of sorted) {
      drawCard(card, card.alpha);
    }

    // Smooth elevation pass: gradually bring hovered/focused cards above overlapping neighbors
    // without a sudden 1-frame z-index swap
    const elevated = params.cards
      .filter((c) => c.hoverAmount > 0.004 || c.focusAmount > 0.004)
      .sort(
        (a, b) =>
          a.hoverAmount + a.focusAmount * 2 - (b.hoverAmount + b.focusAmount * 2)
      );

    for (const card of elevated) {
      const popWeight = Math.min(
        1,
        Math.max(card.hoverAmount, card.focusAmount)
      );
      // Smoothstep curve for the front-layer emergence
      const smoothPopAlpha = popWeight * popWeight * (3 - 2 * popWeight);
      drawCard(card, card.alpha * smoothPopAlpha);
    }

    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    if (!gl) return;

    this.textures.forEach((t) => gl.deleteTexture(t));
    this.textures = [];

    if (this.uvBuf) gl.deleteBuffer(this.uvBuf);
    if (this.idxBuf) gl.deleteBuffer(this.idxBuf);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.program) gl.deleteProgram(this.program);
    if (this.vs) gl.deleteShader(this.vs);
    if (this.fs) gl.deleteShader(this.fs);

    this.gl = null;
  }
}
