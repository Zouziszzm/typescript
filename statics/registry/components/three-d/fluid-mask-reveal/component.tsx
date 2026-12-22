'use client';

import React, { useEffect, useRef } from 'react';
import { DEFAULT_FLUID_CONFIG } from './parts/data';
import type { FluidMaskRevealConfig, FluidMaskRevealProps } from './parts/types';

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const SPLAT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uField;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  float g = exp(-dot(p, p) / radius);
  vec4 f = texture(uField, vUv);
  float w = clamp(g * color.x, 0.0, 1.0);
  fragColor = vec4(
    f.r + g * color.x,
    mix(f.g, color.y, w),
    mix(f.b, color.z, w),
    1.0
  );
}`;

const STEP_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uField;
uniform vec2 texelSize;
uniform float dt;
uniform float friction;
uniform float spread;
uniform float decay;
uniform float wobble;
uniform float grain;
uniform float time;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.6) * 0.3 + noise(p * 6.3) * 0.15;
}

void main() {
  vec2 vel = texture(uField, vUv).gb;
  vec2 coord = vUv - vel * dt;
  vec4 s = texture(uField, coord);

  float t = time * 0.3;
  vec2 warp = (vec2(
    fbm(vUv * 11.0 + t),
    fbm(vUv * 11.0 + 37.2 - t)
  ) - 0.5) * 2.0 * wobble * texelSize;

  vec4 nL = texture(uField, coord + vec2(-texelSize.x, 0.0) + warp);
  vec4 nR = texture(uField, coord + vec2( texelSize.x, 0.0) + warp);
  vec4 nT = texture(uField, coord + vec2(0.0,  texelSize.y) + warp);
  vec4 nB = texture(uField, coord + vec2(0.0, -texelSize.y) + warp);
  float avgD = (nL.r + nR.r + nT.r + nB.r) * 0.25;
  vec2 avgV = (nL.gb + nR.gb + nT.gb + nB.gb) * 0.25;

  float d = mix(s.r, avgD, spread);
  vec2 v = mix(s.gb, avgV, spread * 0.5);

  float g = fbm(vUv * 15.0 + 5.1 + t * 0.6);
  d *= 1.0 / (1.0 + (decay + grain * decay * (g - 0.5) * 2.0) * dt);
  v *= 1.0 / (1.0 + friction * dt);

  fragColor = vec4(max(d, 0.0), v, 1.0);
}`;

const COMPOSITE_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uField;
uniform vec3 maskColor;
uniform vec2 edge;
uniform float bottomFade;
uniform float time;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.6) * 0.3 + noise(p * 6.3) * 0.15;
}

void main() {
  float d = texture(uField, vUv).r;
  float n = fbm(vec2(vUv.x * 9.0, time * 0.25));
  float localFade = bottomFade * (0.35 + n * 1.3);
  d *= smoothstep(0.0, localFade, vUv.y);
  float alpha = 1.0 - smoothstep(edge.x, edge.y, d);
  fragColor = vec4(maskColor * alpha, alpha);
}`;

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.96, 0.95, 0.94];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export default function FluidMaskReveal({
  imageUrl,
  children,
  fullPage = true,
  config: configOverrides,
  className = '',
}: FluidMaskRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const config: FluidMaskRevealConfig = {
    ...DEFAULT_FLUID_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_FLUID_CONFIG.theme,
      ...configOverrides?.theme,
    },
    backdrop: {
      ...DEFAULT_FLUID_CONFIG.backdrop,
      ...configOverrides?.backdrop,
    },
  };

  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl || gl.isContextLost()) return;

    const extColorFloat =
      gl.getExtension('EXT_color_buffer_float') ||
      gl.getExtension('EXT_color_buffer_half_float');
    const extLinear = gl.getExtension('OES_texture_float_linear');
    let useFloatFbo = Boolean(extColorFloat);
    let filterMode = useFloatFbo && !extLinear ? gl.NEAREST : gl.LINEAR;

    const compileShader = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    if (!vs) return;

    const createProgram = (fragSource: string) => {
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSource);
      const p = gl.createProgram();
      if (!fs || !p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(fs);
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(p, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(p, info.name);
      }
      return { p, uniforms };
    };

    const splatProg = createProgram(SPLAT_SHADER);
    const stepProg = createProgram(STEP_SHADER);
    const compProg = createProgram(COMPOSITE_SHADER);
    if (!splatProg || !stepProg || !compProg) return;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    interface FboTarget {
      tex: WebGLTexture;
      fbo: WebGLFramebuffer;
      w: number;
      h: number;
    }

    const createFbo = (w: number, h: number): FboTarget | null => {
      const tex = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!tex || !fbo) return null;

      const setupStorage = (internalFormat: number, type: number, filter: number) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, gl.RGBA, type, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      };

      let ok = useFloatFbo
        ? setupStorage(gl.RGBA16F, gl.HALF_FLOAT, filterMode)
        : false;

      if (!ok) {
        useFloatFbo = false;
        filterMode = gl.LINEAR;
        ok = setupStorage(gl.RGBA8, gl.UNSIGNED_BYTE, gl.LINEAR);
      }

      if (!ok) return null;

      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fbo, w, h };
    };

    const BASE_RES = 512;
    const MAX_RES = 1440;
    let fboA: FboTarget | null = null;
    let fboB: FboTarget | null = null;
    let texelX = 1 / BASE_RES;
    let texelY = 1 / BASE_RES;

    const resizeFbos = () => {
      const aspect = canvas.width / Math.max(canvas.height, 1);
      let w: number;
      let h: number;
      if (aspect >= 1) {
        h = BASE_RES;
        w = Math.min(Math.round(BASE_RES * aspect), MAX_RES);
      } else {
        w = BASE_RES;
        h = Math.min(Math.round(BASE_RES / aspect), MAX_RES);
      }
      if (fboA && fboA.w === w && fboA.h === h) return;
      if (fboA) {
        gl.deleteTexture(fboA.tex);
        gl.deleteFramebuffer(fboA.fbo);
      }
      if (fboB) {
        gl.deleteTexture(fboB.tex);
        gl.deleteFramebuffer(fboB.fbo);
      }
      fboA = createFbo(w, h);
      fboB = createFbo(w, h);
      texelX = 1 / w;
      texelY = 1 / h;
    };

    const blit = (target: FboTarget | null) => {
      if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        gl.viewport(0, 0, target.w, target.h);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const pointer = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, vx: 0, vy: 0, moved: false, init: false };
    let rect = container.getBoundingClientRect();
    let lastMoveTime = performance.now();

    const updatePointer = (clientX: number, clientY: number) => {
      const now = performance.now();
      const dt = Math.max((now - lastMoveTime) / 1000, 0.004);
      lastMoveTime = now;
      const x = (clientX - rect.left) / Math.max(rect.width, 1);
      const y = 1 - (clientY - rect.top) / Math.max(rect.height, 1);
      if (pointer.init) {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
      } else {
        pointer.px = x;
        pointer.py = y;
        pointer.init = true;
      }
      pointer.vx = (x - pointer.px) / dt;
      pointer.vy = (y - pointer.py) / dt;
      pointer.x = x;
      pointer.y = y;
      pointer.moved = true;
    };

    const splat = (x: number, y: number, r: number, vx: number, vy: number) => {
      if (!fboA || !fboB) return;
      gl.useProgram(splatProg.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
      gl.uniform1i(splatProg.uniforms.uField, 0);
      gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / Math.max(canvas.height, 1));
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, r, vx, vy);
      gl.uniform1f(splatProg.uniforms.radius, configRef.current.radius);
      blit(fboB);
      const tmp = fboA;
      fboA = fboB;
      fboB = tmp;
    };

    const splatStroke = () => {
      const aspect = canvas.width / Math.max(canvas.height, 1);
      const maxVel = 4;
      const velScale = 1.6;
      const vx = Math.max(-maxVel, Math.min(maxVel, pointer.vx)) * velScale;
      const vy = Math.max(-maxVel, Math.min(maxVel, pointer.vy)) * velScale;
      const dist = Math.hypot((pointer.x - pointer.px) * aspect, pointer.y - pointer.py);
      const steps = Math.max(1, Math.ceil(dist / (0.4 * Math.sqrt(configRef.current.radius))));
      for (let i = 0; i < steps; i++) {
        const t = steps === 1 ? 1 : i / (steps - 1);
        splat(
          pointer.px + (pointer.x - pointer.px) * t,
          pointer.py + (pointer.y - pointer.py) * t,
          3.5,
          vx,
          vy
        );
      }
    };

    let rafId: number | null = null;
    let lastFrame = performance.now();

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!fboA || !fboB) return;

      const now = performance.now();
      const dt = Math.min((now - lastFrame) / 1000, 0.033);
      lastFrame = now;
      const cfg = configRef.current;

      gl.disable(gl.BLEND);
      if (pointer.moved) {
        splatStroke();
        pointer.moved = false;
      }

      gl.useProgram(stepProg.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
      gl.uniform1i(stepProg.uniforms.uField, 0);
      gl.uniform2f(stepProg.uniforms.texelSize, texelX, texelY);
      gl.uniform1f(stepProg.uniforms.dt, dt);
      gl.uniform1f(stepProg.uniforms.friction, cfg.friction);
      gl.uniform1f(stepProg.uniforms.spread, cfg.spread);
      gl.uniform1f(stepProg.uniforms.decay, cfg.decay);
      gl.uniform1f(stepProg.uniforms.wobble, cfg.wobble);
      gl.uniform1f(stepProg.uniforms.grain, 0.7);
      gl.uniform1f(stepProg.uniforms.time, now * 0.001);
      blit(fboB);
      const tmp = fboA;
      fboA = fboB;
      fboB = tmp;

      const [mr, mg, mb] = hexToRgb01(cfg.theme.maskColor);
      gl.useProgram(compProg.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
      gl.uniform1i(compProg.uniforms.uField, 0);
      gl.uniform3f(compProg.uniforms.maskColor, mr, mg, mb);
      gl.uniform2f(compProg.uniforms.edge, 0.39, 0.4);
      gl.uniform1f(compProg.uniforms.bottomFade, 0.18);
      gl.uniform1f(compProg.uniforms.time, now * 0.001);
      blit(null);
    };

    const handleResize = () => {
      rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width));
      canvas.height = Math.max(1, Math.round(rect.height));
      resizeFbos();
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastFrame = performance.now();
      rect = container.getBoundingClientRect();
      render();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onMouseLeave = () => {
      pointer.init = false;
    };
    const onScroll = () => {
      rect = container.getBoundingClientRect();
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          pointer.init = false;
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 }
    );
    io.observe(container);

    handleResize();
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      io.disconnect();

      if (fboA) {
        gl.deleteTexture(fboA.tex);
        gl.deleteFramebuffer(fboA.fbo);
      }
      if (fboB) {
        gl.deleteTexture(fboB.tex);
        gl.deleteFramebuffer(fboB.fbo);
      }
      gl.deleteProgram(splatProg.p);
      gl.deleteProgram(stepProg.p);
      gl.deleteProgram(compProg.p);
      gl.deleteShader(vs);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
    };
  }, []);

  const backdropSrc = imageUrl || config.backdrop.src;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none ${
        fullPage ? 'h-screen min-h-[640px]' : 'h-[540px]'
      } ${className}`}
      style={{ backgroundColor: config.theme.maskColor }}
    >
      {/* Hidden full-bleed background image revealed through the WebGL fluid mask */}
      <img
        src={backdropSrc}
        alt="Underlying abstract artwork"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* WebGL2 Fluid Mask Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Optional foreground editorial layer */}
      <div
        className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-between p-8 sm:p-14"
        style={{ color: config.theme.textColor }}
      >
        {children ?? (
          <>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
              <span style={{ color: config.theme.mutedColor }}>
                STATIC&apos;S STUDIO — WebGL2 Fluid Mask
              </span>
              <span style={{ color: config.theme.mutedColor }}>
                Move Cursor To Reveal
              </span>
            </div>

            <div className="max-w-3xl">
              <h2 className="text-4xl font-medium leading-[0.98] tracking-[-0.04em] sm:text-7xl">
                Interactive
                <br />
                Fluid Surface
              </h2>
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
              <span style={{ color: config.theme.mutedColor }}>
                RGBA16F Ping-Pong FBO
              </span>
              <span style={{ color: config.theme.mutedColor }}>
                GLSL 300 es
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
