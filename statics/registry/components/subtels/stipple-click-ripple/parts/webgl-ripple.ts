const VERTEX_SHADER_SOURCE = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const TRAIL_SIM_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform vec2 uSplat;
uniform vec2 uDir;
uniform vec2 uShift;
uniform float uForce;
uniform float uRadius;
uniform float uAspect;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 puv = uv - uShift;
  float c = texture(uPrev, puv).r;
  float n = texture(uPrev, puv + vec2(uTexel.x, 0.0)).r
          + texture(uPrev, puv - vec2(uTexel.x, 0.0)).r
          + texture(uPrev, puv + vec2(0.0, uTexel.y)).r
          + texture(uPrev, puv - vec2(0.0, uTexel.y)).r;
  float v = mix(c, n * 0.25, 0.6) * 0.94;
  vec2 d = (uv - uSplat) * vec2(uAspect, 1.0);
  d -= uDir * dot(d, uDir) * 0.65;
  float r = uRadius * (1.0 + uForce * 1.5);
  v += uForce * exp(-dot(d, d) / (r * r));
  outColor = vec4(min(v, 1.0), 0.0, 0.0, 1.0);
}
`;

const MAIN_RIPPLE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uScroll;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uHi;
uniform float uStrength;
uniform sampler2D uTrail;
uniform vec2 uTrailTexel;
uniform vec2 uMouse;
uniform vec4 uA; // tooth, felt, crumple, streak1
uniform vec4 uB; // streak2, stain, creaseMul, edgeMul
uniform vec4 uC; // warp, emboss, sheen, drift
uniform vec4 uD; // halftone, pitch(px), fleck, trail->tone
uniform vec4 uE; // wakeDots, wakeScale, pulseAmp, pulseTime(8Hz)
uniform vec2 uRingShape; // x = frontWidth (default 0.05), y = tailLength (default 0.28)
uniform float uAlive;
uniform float uPointerWake;
uniform vec4 uR0;
uniform vec4 uR1;
uniform vec4 uR2;
uniform vec4 uR3;
uniform vec4 uR4;
uniform vec4 uR5;

out vec4 outColor;

float ringE(vec4 rr, vec2 p, float asp, float frontW, float tailLen) {
  if (rr.w < 0.001) return 0.0;
  vec2 dd = (p - rr.xy) * vec2(asp, 1.0);
  float r = length(dd);
  float e = (r - rr.z) / max(0.008, frontW);
  float front = exp(-e * e);
  float behind = rr.z - r;
  float tail = smoothstep(max(0.01, tailLen), 0.0, behind) * step(0.0, behind) * 0.14;
  return (front + tail) * rr.w;
}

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

float fbm2(vec2 p) {
  return vnoise(p) * 0.5 + vnoise(mat2(0.8, 0.6, -0.6, 0.8) * p * 2.03) * 0.25 + 0.125;
}

float fbm3(vec2 p) {
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  float v = vnoise(p) * 0.5;
  p = r * p * 2.03;
  v += vnoise(p) * 0.25;
  p = r * p * 2.03;
  return v + vnoise(p) * 0.125 + 0.0625;
}

float creaseInk(float t) {
  return exp(-abs(t) / 1.4) * 0.085 + exp(-max(t, 0.0) / 26.0) * 0.03;
}

float creaseHi(float t) {
  return exp(-max(-t, 0.0) / 7.0) * 0.05;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 vp = px / uRes;
  float asp = uRes.x / uRes.y;

  float T = 0.0;
  vec2 tg = vec2(0.0);
  if (uAlive > 0.5 && uPointerWake > 0.5) {
    T = texture(uTrail, vp).r;
    tg = vec2(
      texture(uTrail, vp + vec2(uTrailTexel.x, 0.0)).r - T,
      texture(uTrail, vp + vec2(0.0, uTrailTexel.y)).r - T
    );
  }

  vec2 sp = vec2(vp.x * asp, vp.y + uScroll / uRes.y);
  sp += (uMouse - 0.5) * vec2(asp, 1.0) * uC.w;
  sp += tg * uC.x;

  if (uE.z > 0.0001) {
    sp += (vec2(vnoise(sp * 2.3 + uE.w), vnoise(sp * 2.3 + uE.w + 7.0)) - 0.5) * uE.z;
  }

  float d = 0.0;
  float tonal = 0.0;
  float hi = 0.0;

  // Fine paper fiber tooth & felt mottle
  d += (fbm2(sp * 900.0) - 0.5) * uA.x;
  d += (hash(px * 1.013) - 0.5) * 0.018 * clamp(uA.x * 16.0, 0.0, 1.0);
  d += (fbm3(sp * 46.0) - 0.5) * uA.y;

  // Softly crumpled height field under raking light
  float H = fbm3(sp * 4.6);
  vec2 g = vec2(dFdx(H), dFdy(H)) * uRes.y;
  vec2 L = normalize(vec2(0.6, 0.8));
  tonal += dot(L, g) * uA.z;

  // Pointer wake emboss
  tonal += dot(L, tg) * uC.y;
  tonal += T * uD.w * 0.14;
  hi += T * uC.z;
  d += (hash(px * 2.31) - 0.5) * T * uD.w * 0.25;

  // 45-degree rotated stipple lattice for click rings + pointer wake
  if (uAlive > 0.5) {
    float wpitch = max(2.0, uD.y * uE.y);
    mat2 R45 = mat2(0.7071, 0.7071, -0.7071, 0.7071);
    vec2 wp = (R45 * (sp * uRes.y)) / wpitch;
    vec2 cid = floor(wp);
    vec2 cc = fract(wp) - 0.5;
    vec2 dl = (((cid + 0.5) * wpitch) * R45) / uRes.y - sp;
    dl.x /= asp;
    vec2 cvp = clamp(vp + dl, 0.0, 1.0);

    float Tc = uPointerWake > 0.5 ? texture(uTrail, cvp).r : 0.0;
    float fw = uRingShape.x;
    float tl = uRingShape.y;
    Tc += ringE(uR0, cvp, asp, fw, tl)
        + ringE(uR1, cvp, asp, fw, tl)
        + ringE(uR2, cvp, asp, fw, tl)
        + ringE(uR3, cvp, asp, fw, tl)
        + ringE(uR4, cvp, asp, fw, tl)
        + ringE(uR5, cvp, asp, fw, tl);

    float on = step(hash(cid + 0.7) * 0.85 + 0.06, Tc);
    d += on * smoothstep(0.36, 0.27, length(cc)) * uE.x;
  }

  // Subtle flecks
  vec2 fpx = floor(sp * uRes.y * 0.5);
  float f1 = hash(fpx + 3.7);
  float f2 = hash(fpx + 9.1);
  d += step(0.9985, f1) * uD.z * 0.5;
  hi += step(0.9993, f2) * uD.z;

  // Optional subtle pressure streaks & fold lines scaled by uB.z
  if (uB.z > 0.001) {
    float r1 = 1.0 - abs(2.0 * vnoise(vec2(sp.x * 1.3, sp.y * 15.0)) - 1.0);
    mat2 R = mat2(0.966, 0.259, -0.259, 0.966);
    vec2 rp = R * sp;
    float r2 = 1.0 - abs(2.0 * vnoise(vec2(rp.x * 17.0, rp.y * 1.5)) - 1.0);
    d += smoothstep(0.963, 1.0, r1) * uA.w;
    d += smoothstep(0.963, 1.0, r2) * uB.x;

    float fy = sp.y - (0.34 + 0.012 * sin(sp.x * 2.1) + 0.014 * (vnoise(vec2(sp.x * 3.0, 7.3)) - 0.5));
    float fy2 = sp.y - (0.71 + 0.010 * sin(sp.x * 1.7 + 2.0) + 0.014 * (vnoise(vec2(sp.x * 2.8, 12.9)) - 0.5));
    d += creaseInk(fy * uRes.y) * uB.z;
    hi += creaseHi(fy * uRes.y) * uB.z;
    d += creaseInk(fy2 * uRes.y) * 0.85 * uB.z;
    hi += creaseHi(fy2 * uRes.y) * 0.85 * uB.z;
  }

  // The Print Pass (45-degree halftone screen)
  float tone = clamp(0.5 + tonal * 9.0, 0.0, 1.0);
  vec2 hp = mat2(0.7071, 0.7071, -0.7071, 0.7071) * (sp * uRes.y) / max(2.0, uD.y);
  float cellD = length(fract(hp) - 0.5);
  float dotR = mix(0.08, 0.66, tone);
  float ht = smoothstep(dotR + 0.16, dotR - 0.16, cellD);
  float amp = (0.18 + 0.82 * smoothstep(0.0, 0.14, abs(tone - 0.5))) * uD.x;
  d += mix(tonal, (ht - 0.5) * 0.16, amp);

  float maxInk = max(0.38, uE.x * 0.95);
  float inkAmt = clamp(max(d, 0.0) * uStrength, 0.0, maxInk);
  float hiAmt = clamp((max(-d, 0.0) + hi) * uStrength, 0.0, 0.3);
  vec3 col = mix(uPaper, uInk, inkAmt);
  col = mix(col, uHi, hiAmt);
  col += (hash(px * 1.7) - 0.5) / 255.0;

  outColor = vec4(col, 1.0);
}
`;

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return [
    Number.isFinite(r) ? r : 0.984,
    Number.isFinite(g) ? g : 0.976,
    Number.isFinite(b) ? b : 0.961,
  ];
}

export interface RippleRingInstance {
  x: number;
  y: number;
  t0: number;
  rMax: number;
  die?: number;
}

export interface StippleRippleRenderParams {
  width: number;
  height: number;
  dpr: number;
  scrollY: number;
  paperRgb: [number, number, number];
  inkRgb: [number, number, number];
  isDark: boolean;
  ringLifeMs: number;
  frontWidth: number;
  tailLength: number;
  pitch: number;
  wakeDots: number;
  paperGrain: number;
  pointerWake: boolean;
}

export class StippleClickRippleEngine {
  private gl: WebGL2RenderingContext | null = null;
  private mainProgram: WebGLProgram | null = null;
  private simProgram: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private uM: Record<string, WebGLUniformLocation | null> = {};
  private uS: Record<string, WebGLUniformLocation | null> = {};

  private trailTex: [WebGLTexture | null, WebGLTexture | null] = [null, null];
  private trailFbo: [WebGLFramebuffer | null, WebGLFramebuffer | null] = [
    null,
    null,
  ];
  private trailW = 0;
  private trailH = 0;
  private ping = 0;

  public rings: RippleRingInstance[] = [];
  private ringSpawnedAt = 0;
  public static readonly RING_GAP_MS = 120;
  public static readonly RING_DIE_MS = 220;

  private target = { x: 0.5, y: 0.5 };
  private mouse = { x: 0.5, y: 0.5 };
  private lastEvt = { x: 0.5, y: 0.5, t: 0 };
  public force = 0;
  private dir = { x: 0, y: 0 };
  private simScroll = 0;
  private pulseAmp = 0;
  private pulseT0 = 0;
  private pulseNext = 0;

  init(canvas: HTMLCanvasElement): boolean {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return false;
    this.gl = gl;

    const compileShader = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const linkProgram = (
      vsSrc: string,
      fsSrc: string
    ): WebGLProgram | null => {
      const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      if (!prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    };

    const mainProg = linkProgram(
      VERTEX_SHADER_SOURCE,
      MAIN_RIPPLE_FRAGMENT_SHADER
    );
    const simProg = linkProgram(
      VERTEX_SHADER_SOURCE,
      TRAIL_SIM_FRAGMENT_SHADER
    );
    if (!mainProg || !simProg) return false;

    this.mainProgram = mainProg;
    this.simProgram = simProg;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    const mainUniforms = [
      'uRes',
      'uScroll',
      'uPaper',
      'uInk',
      'uHi',
      'uStrength',
      'uTrail',
      'uTrailTexel',
      'uMouse',
      'uA',
      'uB',
      'uC',
      'uD',
      'uE',
      'uRingShape',
      'uAlive',
      'uPointerWake',
      'uR0',
      'uR1',
      'uR2',
      'uR3',
      'uR4',
      'uR5',
    ];
    for (const name of mainUniforms) {
      this.uM[name] = gl.getUniformLocation(mainProg, name);
    }

    const simUniforms = [
      'uPrev',
      'uTexel',
      'uSplat',
      'uDir',
      'uShift',
      'uForce',
      'uRadius',
      'uAspect',
    ];
    for (const name of simUniforms) {
      this.uS[name] = gl.getUniformLocation(simProg, name);
    }

    return true;
  }

  private ensureTrailTargets(viewW: number, viewH: number): void {
    const gl = this.gl;
    if (!gl) return;
    const tw = Math.max(16, Math.ceil(viewW / 8));
    const th = Math.max(16, Math.ceil(viewH / 8));
    if (tw === this.trailW && th === this.trailH && this.trailTex[0]) return;

    this.trailW = tw;
    this.trailH = th;

    for (let i = 0; i < 2; i++) {
      if (this.trailTex[i]) gl.deleteTexture(this.trailTex[i]);
      if (this.trailFbo[i]) gl.deleteFramebuffer(this.trailFbo[i]);

      const tex = gl.createTexture();
      const fbo = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        tw,
        th,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        null
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0
      );
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      this.trailTex[i] = tex;
      this.trailFbo[i] = fbo;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  public onPointerMove(
    clientX: number,
    clientY: number,
    viewW: number,
    viewH: number
  ): void {
    const now = performance.now();
    const nx = clientX / Math.max(1, viewW);
    const ny = 1 - clientY / Math.max(1, viewH);

    const dt = Math.max(now - this.lastEvt.t, 1);
    const dx = (nx - this.lastEvt.x) * viewW;
    const dy = (ny - this.lastEvt.y) * viewH;
    const dist = Math.hypot(dx, dy);
    const speed = dist / dt;

    if (dist > 0.5) {
      const inv = 1 / dist;
      this.dir.x += (dx * inv - this.dir.x) * 0.2;
      this.dir.y += (dy * inv - this.dir.y) * 0.2;
    }

    this.lastEvt = { x: nx, y: ny, t: now };
    this.target = { x: nx, y: ny };
    this.force = Math.min(this.force + speed * 0.05, 0.35);
  }

  public spawnRingNormalized(nx: number, ny: number, aspect: number): boolean {
    const now = performance.now();
    if (now - this.ringSpawnedAt < StippleClickRippleEngine.RING_GAP_MS) {
      return false;
    }
    this.ringSpawnedAt = now;
    const rMax =
      Math.hypot(Math.max(nx, 1 - nx) * aspect, Math.max(ny, 1 - ny)) + 0.08;
    this.rings.push({ x: nx, y: ny, t0: now, rMax });

    if (this.rings.length > 6) {
      const oldest = this.rings.find((r) => r.die === undefined);
      if (oldest) oldest.die = now;
    }
    if (this.rings.length > 8) {
      this.rings.shift();
    }
    return true;
  }

  public stepSimulation(
    dtFrames: number,
    viewW: number,
    viewH: number,
    scrollY: number,
    ringLifeMs: number
  ): boolean {
    const now = performance.now();
    const lerpFactor = 1 - Math.pow(0.86, dtFrames);
    this.mouse.x += (this.target.x - this.mouse.x) * lerpFactor;
    this.mouse.y += (this.target.y - this.mouse.y) * lerpFactor;

    if (now >= this.pulseNext) {
      this.pulseT0 = now;
      this.pulseNext = now + 2000 + Math.random() * 1300;
    }
    const po = Math.min((now - this.pulseT0) / 1100, 1);
    this.pulseAmp =
      po < 0.3 ? po / 0.3 : po > 0.7 ? Math.max((1 - po) / 0.3, 0) : 1;

    this.ensureTrailTargets(viewW, viewH);

    // Step ping-pong trail simulation FBO
    const gl = this.gl;
    if (gl && this.simProgram && this.trailFbo[0] && this.trailFbo[1]) {
      const nextPing = 1 - this.ping;
      const dScroll = scrollY - this.simScroll;
      this.simScroll = scrollY;
      const shiftY = (dScroll * 0.06) / Math.max(1, viewH);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFbo[nextPing]);
      gl.viewport(0, 0, this.trailW, this.trailH);
      gl.useProgram(this.simProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.trailTex[this.ping]);
      gl.uniform1i(this.uS.uPrev, 0);
      gl.uniform2f(this.uS.uTexel, 1 / this.trailW, 1 / this.trailH);
      gl.uniform2f(this.uS.uSplat, this.mouse.x, this.mouse.y);
      const dLen = Math.hypot(this.dir.x, this.dir.y);
      gl.uniform2f(
        this.uS.uDir,
        dLen > 0.01 ? this.dir.x / dLen : 0,
        dLen > 0.01 ? this.dir.y / dLen : 0
      );
      gl.uniform2f(this.uS.uShift, 0, shiftY);
      gl.uniform1f(this.uS.uForce, this.force);
      gl.uniform1f(this.uS.uRadius, 0.042);
      gl.uniform1f(this.uS.uAspect, viewW / Math.max(1, viewH));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.ping = nextPing;
    }

    this.force *= Math.pow(0.82, dtFrames);

    if (this.rings.length > 0) {
      this.rings = this.rings.filter(
        (r) =>
          now - r.t0 < ringLifeMs &&
          (r.die === undefined ||
            now - r.die < StippleClickRippleEngine.RING_DIE_MS)
      );
    }

    return this.force > 0.003 || this.rings.length > 0;
  }

  public render(
    canvas: HTMLCanvasElement,
    params: StippleRippleRenderParams,
    isLooping: boolean
  ): void {
    const gl = this.gl;
    if (!gl || !this.mainProgram) return;

    const targetW = Math.max(1, Math.round(params.width * params.dpr));
    const targetH = Math.max(1, Math.round(params.height * params.dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    this.ensureTrailTargets(params.width, params.height);

    const { paperRgb, inkRgb, isDark, paperGrain } = params;
    const hiRgb: [number, number, number] = [
      Math.min(1, Math.max(0, paperRgb[0] + (paperRgb[0] - inkRgb[0]) * 0.5)),
      Math.min(1, Math.max(0, paperRgb[1] + (paperRgb[1] - inkRgb[1]) * 0.5)),
      Math.min(1, Math.max(0, paperRgb[2] + (paperRgb[2] - inkRgb[2]) * 0.5)),
    ];

    const grainScale = paperGrain / 0.35;
    const tooth = (isDark ? 0.055 * 1.6 : 0.055) * grainScale;
    const felt = (isDark ? 0.035 * 0.45 : 0.035) * grainScale;
    const crumple = (isDark ? 0.0038 * 0.6 : 0.0038) * grainScale;
    const streak1 = (isDark ? 0.018 * 0.8 : 0.018) * grainScale;
    const streak2 = (isDark ? 0.014 * 0.8 : 0.014) * grainScale;
    const stain = 0.012 * grainScale;
    const crease = (isDark ? 0.22 * 0.8 : 0.22) * Math.max(0, grainScale - 0.5);
    const halftone = (isDark ? 0.6 * 0.45 : 0.6) * grainScale;
    const fleck = 0.12 * grainScale;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(this.mainProgram);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex[this.ping]);
    gl.uniform1i(this.uM.uTrail, 0);
    gl.uniform2f(
      this.uM.uTrailTexel,
      1 / Math.max(1, this.trailW),
      1 / Math.max(1, this.trailH)
    );
    gl.uniform2f(this.uM.uMouse, this.mouse.x, this.mouse.y);
    gl.uniform2f(this.uM.uRes, canvas.width, canvas.height);
    gl.uniform1f(this.uM.uScroll, -params.scrollY * params.dpr * 0.06);
    gl.uniform3fv(this.uM.uPaper, paperRgb);
    gl.uniform3fv(this.uM.uInk, inkRgb);
    gl.uniform3fv(this.uM.uHi, hiRgb);
    gl.uniform1f(this.uM.uStrength, isDark ? 0.68 : 1.0);

    gl.uniform4f(this.uM.uA, tooth, felt, crumple, streak1);
    gl.uniform4f(this.uM.uB, streak2, stain, crease, 0.25 * grainScale);
    gl.uniform4f(this.uM.uC, 0.16, 0.9, 0.03, 0.0);
    gl.uniform4f(this.uM.uD, halftone, params.pitch, fleck, 0.35);
    gl.uniform4f(
      this.uM.uE,
      params.wakeDots,
      1.0,
      this.pulseAmp * 0.5 * 0.006,
      Math.floor(performance.now() / 125) / 8
    );
    gl.uniform2f(this.uM.uRingShape, params.frontWidth, params.tailLength);
    gl.uniform1f(
      this.uM.uAlive,
      isLooping || this.rings.length > 0 ? 1.0 : 0.0
    );
    gl.uniform1f(this.uM.uPointerWake, params.pointerWake ? 1.0 : 0.0);

    const now = performance.now();
    const life = Math.max(200, params.ringLifeMs);
    for (let idx = 0; idx < 6; idx++) {
      const ring = this.rings[idx];
      const loc = this.uM[`uR${idx}`];
      if (!ring) {
        gl.uniform4f(loc, 0, 0, 0, 0);
        continue;
      }
      const o = Math.min((now - ring.t0) / life, 1);
      const radius = (1 - Math.pow(1 - o, 2)) * ring.rMax;
      const env = o < 0.7 ? 1 : 1 - Math.pow((o - 0.7) / 0.3, 2);
      const dieFade =
        ring.die === undefined
          ? 1
          : Math.max(
              1 - (now - ring.die) / StippleClickRippleEngine.RING_DIE_MS,
              0
            );
      gl.uniform4f(loc, ring.x, ring.y, radius, 0.85 * env * dieFade);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  public dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    for (let i = 0; i < 2; i++) {
      if (this.trailTex[i]) gl.deleteTexture(this.trailTex[i]);
      if (this.trailFbo[i]) gl.deleteFramebuffer(this.trailFbo[i]);
    }
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.mainProgram) gl.deleteProgram(this.mainProgram);
    if (this.simProgram) gl.deleteProgram(this.simProgram);
    this.gl = null;
  }
}
