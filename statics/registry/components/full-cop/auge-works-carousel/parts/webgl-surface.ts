export interface SurfaceSolidDraw {
  /** Rect in CSS pixels relative to canvas top-left: [x, y, width, height] */
  rect: [number, number, number, number];
  /** RGBA color in 0..1 */
  color: [number, number, number, number];
  /** Optional clip rect [x, y, width, height] */
  clip?: [number, number, number, number];
}

export type SurfaceImageSource = HTMLImageElement | HTMLCanvasElement;

export interface SurfacePlaneDraw {
  image: SurfaceImageSource;
  sourceKey: string;
  sourceWidth: number;
  sourceHeight: number;
  /** Clip rect in CSS pixels relative to canvas top-left: [x, y, width, height] */
  clip: [number, number, number, number];
  /** Media plane rect in CSS pixels relative to canvas top-left: [x, y, width, height] */
  plane: [number, number, number, number];
  /** Hover/cover zoom scale (>= 1) */
  zoom: number;
  /** Opacity 0..1 */
  alpha: number;
  /** Optional dark cover overlay opacity 0..1 */
  coverAlpha?: number;
}

export interface SurfaceTextDraw {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  font: string;
  color: string;
  alpha: number;
  align?: 'left' | 'right';
  letterSpacing?: string;
  clip?: [number, number, number, number];
  blendDifference?: boolean;
}

export interface WorksSurfaceFrameParams {
  width: number;
  height: number;
  dpr: number;
  solids: SurfaceSolidDraw[];
  planes: SurfacePlaneDraw[];
  texts: SurfaceTextDraw[];
  textsDirty?: boolean;
  hoverDistortion?: boolean;
  pointerX: number;
  pointerY: number;
  velocityY: number;
  pulseX: number;
  pulseY: number;
  pulseRadius: number;
  pulseAmplitude: number;
}

const PLANE_VERT = `#version 300 es
uniform vec2 uResolution;
uniform vec2 uPlaneOrigin;
uniform vec2 uPlaneSize;
out vec2 vLocal;
out vec2 vPixel;

void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vLocal = corner;
  vPixel = uPlaneOrigin + corner * uPlaneSize;
  gl_Position = vec4(
    vPixel.x / uResolution.x * 2.0 - 1.0,
    1.0 - vPixel.y / uResolution.y * 2.0,
    0.0,
    1.0
  );
}`;

const PLANE_FRAG = `#version 300 es
precision highp float;
in vec2 vLocal;
in vec2 vPixel;
uniform sampler2D uTexture;
uniform vec4 uClip;
uniform vec4 uUv;
uniform float uAlpha;
uniform float uSolidOn;
uniform vec4 uSolidColor;
out vec4 outColor;

void main() {
  if (vPixel.x < uClip.x || vPixel.x > uClip.x + uClip.z) discard;
  if (vPixel.y < uClip.y || vPixel.y > uClip.y + uClip.w) discard;

  if (uSolidOn > 0.5) {
    outColor = vec4(uSolidColor.rgb * uSolidColor.a, uSolidColor.a) * uAlpha;
    return;
  }

  vec2 uv = uUv.xy + vLocal * uUv.zw;
  vec4 texel = texture(uTexture, uv);
  outColor = texel * uAlpha;
}`;

const POST_VERT = `#version 300 es
uniform vec2 uResolution;
out vec2 vScreen;

void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vScreen = vec2(corner.x, 1.0 - corner.y) * uResolution;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const POST_FRAG = `#version 300 es
precision highp float;
in vec2 vScreen;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uRadius;
uniform float uStrength;
uniform float uCurve;
uniform float uCurvePower;
uniform float uCurveEdge;
uniform vec2 uPulse;
uniform float uPulseRadius;
uniform float uPulseWidth;
uniform float uPulseAmplitude;
out vec4 outColor;

vec4 sampleScreen(vec2 point) {
  vec2 uv = vec2(point.x / uResolution.x, 1.0 - point.y / uResolution.y);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTexture, uv);
}

void main() {
  vec2 delta = vScreen - uPointer;
  float dist = length(delta) / max(uRadius, 1.0);
  float spot = exp(-dist * dist * 2.0);

  float band = max(uCurveEdge, 0.001);
  float bowY = 0.0;
  if (uCurve != 0.0) {
    float across = max(sin(3.14159265 * vScreen.x / max(uResolution.x, 1.0)), 0.0);
    float edge =
      smoothstep(0.0, band, vScreen.y) *
      smoothstep(0.0, band, uResolution.y - vScreen.y);
    bowY = uCurve * pow(across, uCurvePower) * edge;
  }

  vec2 ring = vec2(0.0);
  if (uPulseAmplitude != 0.0) {
    vec2 pulseDelta = vScreen - uPulse;
    float pulseDist = length(pulseDelta);
    float thickness = max(uPulseWidth * max(uPulseRadius, 1.0), 1.0);
    float falloff = (pulseDist - uPulseRadius) / thickness;
    float wave = exp(-falloff * falloff * 2.0);
    vec2 dir = pulseDist > 0.001 ? pulseDelta / pulseDist : vec2(0.0);
    ring = dir * (wave * uPulseAmplitude);
  }

  vec2 samplePoint = vScreen - delta * (uStrength * spot) - vec2(0.0, bowY) - ring;
  outColor = sampleScreen(samplePoint);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  if (!program) throw new Error('Failed to create program');
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${info}`);
  }
  return program;
}

function computeCoverUv(
  imgW: number,
  imgH: number,
  planeW: number,
  planeH: number,
  zoom: number
): [number, number, number, number] {
  if (imgW <= 0 || imgH <= 0 || planeW <= 0 || planeH <= 0) {
    return [0, 0, 1, 1];
  }
  const imgAspect = imgW / imgH;
  const planeAspect = planeW / planeH;

  let uSpan = 1;
  let vSpan = 1;
  if (planeAspect > imgAspect) {
    vSpan = imgAspect / planeAspect;
  } else {
    uSpan = planeAspect / imgAspect;
  }

  const invZoom = 1 / Math.max(zoom, 1);
  uSpan *= invZoom;
  vSpan *= invZoom;

  const u0 = (1 - uSpan) * 0.5;
  const v0 = (1 - vSpan) * 0.5;
  return [u0, v0, uSpan, vSpan];
}

export class AugeWorksWebglSurface {
  private gl: WebGL2RenderingContext | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private planeProgram: WebGLProgram | null = null;
  private postProgram: WebGLProgram | null = null;
  private fbo: WebGLFramebuffer | null = null;
  private fboTex: WebGLTexture | null = null;
  private fboWidth = 0;
  private fboHeight = 0;
  private textures = new Map<string, WebGLTexture>();
  private textCanvas: HTMLCanvasElement | null = null;
  private textCtx: CanvasRenderingContext2D | null = null;
  private textTex: WebGLTexture | null = null;
  private hasTextTexture = false;
  private planeLocs: Record<string, WebGLUniformLocation | null> = {};
  private postLocs: Record<string, WebGLUniformLocation | null> = {};

  init(canvas: HTMLCanvasElement): boolean {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return false;

    try {
      this.planeProgram = linkProgram(gl, PLANE_VERT, PLANE_FRAG);
      this.postProgram = linkProgram(gl, POST_VERT, POST_FRAG);
    } catch {
      return false;
    }

    this.gl = gl;
    this.vao = gl.createVertexArray();
    this.fbo = gl.createFramebuffer();
    this.fboTex = gl.createTexture();
    this.textTex = gl.createTexture();
    this.textCanvas = document.createElement('canvas');
    this.textCtx = this.textCanvas.getContext('2d');

    this.planeLocs = {
      uResolution: gl.getUniformLocation(this.planeProgram, 'uResolution'),
      uPlaneOrigin: gl.getUniformLocation(this.planeProgram, 'uPlaneOrigin'),
      uPlaneSize: gl.getUniformLocation(this.planeProgram, 'uPlaneSize'),
      uTexture: gl.getUniformLocation(this.planeProgram, 'uTexture'),
      uClip: gl.getUniformLocation(this.planeProgram, 'uClip'),
      uUv: gl.getUniformLocation(this.planeProgram, 'uUv'),
      uAlpha: gl.getUniformLocation(this.planeProgram, 'uAlpha'),
      uSolidOn: gl.getUniformLocation(this.planeProgram, 'uSolidOn'),
      uSolidColor: gl.getUniformLocation(this.planeProgram, 'uSolidColor'),
    };

    this.postLocs = {
      uResolution: gl.getUniformLocation(this.postProgram, 'uResolution'),
      uTexture: gl.getUniformLocation(this.postProgram, 'uTexture'),
      uPointer: gl.getUniformLocation(this.postProgram, 'uPointer'),
      uRadius: gl.getUniformLocation(this.postProgram, 'uRadius'),
      uStrength: gl.getUniformLocation(this.postProgram, 'uStrength'),
      uCurve: gl.getUniformLocation(this.postProgram, 'uCurve'),
      uCurvePower: gl.getUniformLocation(this.postProgram, 'uCurvePower'),
      uCurveEdge: gl.getUniformLocation(this.postProgram, 'uCurveEdge'),
      uPulse: gl.getUniformLocation(this.postProgram, 'uPulse'),
      uPulseRadius: gl.getUniformLocation(this.postProgram, 'uPulseRadius'),
      uPulseWidth: gl.getUniformLocation(this.postProgram, 'uPulseWidth'),
      uPulseAmplitude: gl.getUniformLocation(this.postProgram, 'uPulseAmplitude'),
    };

    return true;
  }

  private ensureFboSize(pixelWidth: number, pixelHeight: number) {
    const gl = this.gl;
    if (!gl || !this.fbo || !this.fboTex) return;
    if (this.fboWidth === pixelWidth && this.fboHeight === pixelHeight) return;

    this.fboWidth = pixelWidth;
    this.fboHeight = pixelHeight;

    gl.bindTexture(gl.TEXTURE_2D, this.fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, pixelWidth, pixelHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private getOrUploadTexture(source: SurfaceImageSource, key: string): WebGLTexture | null {
    const gl = this.gl;
    if (!gl) return null;
    if (source instanceof HTMLImageElement && (!source.complete || source.naturalWidth === 0)) {
      return null;
    }
    if (source instanceof HTMLCanvasElement && (source.width === 0 || source.height === 0)) {
      return null;
    }

    const cached = this.textures.get(key);
    if (cached) return cached;

    const tex = gl.createTexture();
    if (!tex) return null;

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.textures.set(key, tex);
    return tex;
  }

  private drawSolid(solid: SurfaceSolidDraw, width: number, height: number) {
    const gl = this.gl;
    if (!gl) return;
    const [rx, ry, rw, rh] = solid.rect;
    const [cx, cy, cw, ch] = solid.clip ?? [0, 0, width, height];
    gl.uniform1f(this.planeLocs.uSolidOn, 1);
    gl.uniform4f(this.planeLocs.uSolidColor, solid.color[0], solid.color[1], solid.color[2], solid.color[3]);
    gl.uniform2f(this.planeLocs.uPlaneOrigin, rx, ry);
    gl.uniform2f(this.planeLocs.uPlaneSize, rw, rh);
    gl.uniform4f(this.planeLocs.uClip, cx, cy, cw, ch);
    gl.uniform1f(this.planeLocs.uAlpha, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  render(canvas: HTMLCanvasElement, params: WorksSurfaceFrameParams) {
    const gl = this.gl;
    if (!gl || !this.planeProgram || !this.postProgram || !this.vao || !this.fbo || !this.fboTex) {
      return;
    }

    const { width, height, dpr } = params;
    if (width <= 0 || height <= 0) return;

    const pixelW = Math.max(1, Math.round(width * dpr));
    const pixelH = Math.max(1, Math.round(height * dpr));

    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    this.ensureFboSize(pixelW, pixelH);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.viewport(0, 0, pixelW, pixelH);
    gl.clearColor(0.96, 0.949, 0.922, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this.planeProgram);
    gl.bindVertexArray(this.vao);
    gl.uniform2f(this.planeLocs.uResolution, width, height);
    gl.uniform1i(this.planeLocs.uTexture, 0);

    // 1. Curtain background solids
    for (const solid of params.solids) {
      this.drawSolid(solid, width, height);
    }

    // 2. Media planes (thumbnails + center hero reveal slots)
    for (const item of params.planes) {
      if (item.alpha <= 0.001) continue;
      const tex = this.getOrUploadTexture(item.image, item.sourceKey);
      if (!tex) continue;

      const [cx, cy, cw, ch] = item.clip;
      const [px, py, pw, ph] = item.plane;
      if (cy + ch < -40 || cy > height + 40 || cw <= 0 || ch <= 0) continue;

      const uv = computeCoverUv(
        item.sourceWidth,
        item.sourceHeight,
        pw,
        ph,
        item.zoom
      );

      gl.uniform1f(this.planeLocs.uSolidOn, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform2f(this.planeLocs.uPlaneOrigin, px, py);
      gl.uniform2f(this.planeLocs.uPlaneSize, pw, ph);
      gl.uniform4f(this.planeLocs.uClip, cx, cy, cw, ch);
      gl.uniform4f(this.planeLocs.uUv, uv[0], uv[1], uv[2], uv[3]);
      gl.uniform1f(this.planeLocs.uAlpha, item.alpha);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (item.coverAlpha && item.coverAlpha > 0.001) {
        this.drawSolid(
          {
            rect: [cx, cy, cw, ch],
            color: [0, 0, 0, item.coverAlpha],
            clip: [cx, cy, cw, ch],
          },
          width,
          height
        );
      }
    }

    // 3. Difference-blended typography layer in FBO
    if (this.textCanvas && this.textCtx && this.textTex && (params.texts.length > 0 || this.hasTextTexture)) {
      const resized = this.textCanvas.width !== pixelW || this.textCanvas.height !== pixelH;
      if (resized) {
        this.textCanvas.width = pixelW;
        this.textCanvas.height = pixelH;
      }

      const needsUpload = !this.hasTextTexture || resized || params.textsDirty !== false;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textTex);

      if (needsUpload) {
        const ctx = this.textCtx;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.textBaseline = 'middle';

        for (const t of params.texts) {
          if (!t.text || t.alpha <= 0.01) continue;
          if (t.y + t.height < -60 || t.y > height + 60) continue;
          ctx.save();
          if (t.clip) {
            ctx.beginPath();
            ctx.rect(t.clip[0], t.clip[1], t.clip[2], t.clip[3]);
            ctx.clip();
          }
          ctx.globalAlpha = t.alpha;
          ctx.font = t.font;
          ctx.fillStyle = t.color;
          ctx.textAlign = t.align ?? 'left';
          if ('letterSpacing' in ctx && t.letterSpacing && t.letterSpacing !== 'normal') {
            (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = t.letterSpacing;
          }
          const drawX = t.align === 'right' ? t.x + t.width : t.x;
          ctx.fillText(t.text, drawX, t.y + t.height * 0.52);
          ctx.restore();
        }

        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.textCanvas);
        if (!this.hasTextTexture) {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          this.hasTextTexture = true;
        }
      }

      // Hardware difference blend: out = src * (1 - dst) + dst * (1 - srcAlpha)
      gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(this.planeLocs.uSolidOn, 0);
      gl.uniform2f(this.planeLocs.uPlaneOrigin, 0, 0);
      gl.uniform2f(this.planeLocs.uPlaneSize, width, height);
      gl.uniform4f(this.planeLocs.uClip, 0, 0, width, height);
      gl.uniform4f(this.planeLocs.uUv, 0, 0, 1, 1);
      gl.uniform1f(this.planeLocs.uAlpha, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    // 4. Full-screen post-processing pass: vertical bow + pointer lens + click pulse
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, pixelW, pixelH);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.postProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fboTex);

    const curveY = Math.max(-44, Math.min(44, -params.velocityY * 0.024));

    gl.uniform2f(this.postLocs.uResolution, width, height);
    gl.uniform1i(this.postLocs.uTexture, 0);
    gl.uniform2f(this.postLocs.uPointer, params.pointerX, params.pointerY);
    gl.uniform1f(this.postLocs.uRadius, 220);
    gl.uniform1f(this.postLocs.uStrength, params.hoverDistortion === false ? 0 : 0.065);
    gl.uniform1f(this.postLocs.uCurve, curveY);
    gl.uniform1f(this.postLocs.uCurvePower, 1.5);
    gl.uniform1f(this.postLocs.uCurveEdge, Math.max(40, height * 0.08));
    gl.uniform2f(this.postLocs.uPulse, params.pulseX, params.pulseY);
    gl.uniform1f(this.postLocs.uPulseRadius, params.pulseRadius);
    gl.uniform1f(this.postLocs.uPulseWidth, 0.22);
    gl.uniform1f(this.postLocs.uPulseAmplitude, params.pulseAmplitude);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  dispose() {
    const gl = this.gl;
    if (!gl) return;

    for (const tex of this.textures.values()) {
      gl.deleteTexture(tex);
    }
    this.textures.clear();

    if (this.textTex) gl.deleteTexture(this.textTex);
    if (this.fboTex) gl.deleteTexture(this.fboTex);
    if (this.fbo) gl.deleteFramebuffer(this.fbo);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.planeProgram) gl.deleteProgram(this.planeProgram);
    if (this.postProgram) gl.deleteProgram(this.postProgram);

    this.gl = null;
  }
}
