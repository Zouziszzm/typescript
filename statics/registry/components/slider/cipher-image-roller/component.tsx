'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CIPHER_CONFIG, DEFAULT_CIPHER_ITEMS } from './parts/data';
import type {
  CipherImageRollerProps,
  CipherRollerConfig,
  CipherRollerItem,
} from './parts/types';
import {
  type CardRenderState,
  CipherWebGLRollerRenderer,
} from './parts/webgl-roller';

const TWO_PI = Math.PI * 2;

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function wrapAngleDiff(a: number, b: number): number {
  let diff = ((a - b + Math.PI) % TWO_PI) - Math.PI;
  if (diff < -Math.PI) diff += TWO_PI;
  return diff;
}

export default function CipherImageRoller({
  items = DEFAULT_CIPHER_ITEMS,
  config: configOverrides,
  replayKey = 0,
  onSelectItem,
  className = '',
}: CipherImageRollerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  const config: CipherRollerConfig = useMemo(
    () => ({
      ...DEFAULT_CIPHER_CONFIG,
      ...configOverrides,
      theme: {
        ...DEFAULT_CIPHER_CONFIG.theme,
        ...configOverrides?.theme,
      },
    }),
    [configOverrides]
  );

  const configRef = useRef<CipherRollerConfig>(config);
  const itemsRef = useRef<CipherRollerItem[]>(items);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const hoveredIndexRef = useRef<number | null>(null);
  const focusedIndexRef = useRef<number | null>(null);

  const setHoveredSync = (idx: number | null) => {
    if (hoveredIndexRef.current !== idx) {
      hoveredIndexRef.current = idx;
      setHoveredIndex(idx);
    }
  };

  const setFocusedSync = (idx: number | null) => {
    focusedIndexRef.current = idx;
    setFocusedIndex(idx);
    onSelectItem?.(idx !== null ? itemsRef.current[idx] ?? null : null);
  };

  const orbitStateRef = useRef({
    currentAngle: 0,
    targetAngle: 0,
    velocity: 0,
    introStartTime: 0,
  });

  useEffect(() => {
    orbitStateRef.current.introStartTime = performance.now();
    focusedIndexRef.current = null;
    const id = requestAnimationFrame(() => {
      setFocusedIndex(null);
    });
    return () => cancelAnimationFrame(id);
  }, [replayKey]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new CipherWebGLRollerRenderer();
    const ok = renderer.init(canvas, itemsRef.current);
    if (!ok) {
      const id = requestAnimationFrame(() => setWebglSupported(false));
      return () => cancelAnimationFrame(id);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const count = Math.max(1, itemsRef.current.length);
    const hoverWeights = new Float32Array(count);
    const hoverVelocities = new Float32Array(count);
    const focusWeights = new Float32Array(count);
    const focusVelocities = new Float32Array(count);
    const brightnessWeights = new Float32Array(count).fill(1);
    const pointerSmoothX = new Float32Array(count);
    const pointerSmoothY = new Float32Array(count);
    let lastHitStates: CardRenderState[] = [];

    let rect = container.getBoundingClientRect();
    let pointerX = rect.width * 0.5;
    let pointerY = rect.height * 0.5;
    let isPointerInside = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragDistance = 0;

    orbitStateRef.current.introStartTime = performance.now();
    let lastFrameTime = performance.now();
    let rafId: number | null = null;

    const hitTestCard = (localX: number, localY: number): number | null => {
      if (lastHitStates.length === 0) return null;
      // Sort front-to-back using natural orbital depth + smooth hover/focus weight
      const frontToBack = [...lastHitStates].sort(
        (a, b) =>
          b.zDepth +
          b.hoverAmount * 14 +
          b.focusAmount * 40 -
          (a.zDepth + a.hoverAmount * 14 + a.focusAmount * 40)
      );
      for (const c of frontToBack) {
        if (c.alpha < 0.2) continue;
        // Small hysteresis padding for the currently hovered card so edges never chatter
        const pad = hoveredIndexRef.current === c.index ? 6 : 0;
        const halfW = c.width * 0.5 + pad;
        const halfH = c.height * 0.5 + pad;
        if (
          localX >= c.cx - halfW &&
          localX <= c.cx + halfW &&
          localY >= c.cy - halfH &&
          localY <= c.cy + halfH
        ) {
          return c.index;
        }
      }
      return null;
    };

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const cfg = configRef.current;
      const currentItems = itemsRef.current;
      const N = Math.max(1, currentItems.length);
      const state = orbitStateRef.current;

      // Step 1: Update per-card critically damped springs for hover & focus
      let maxHoverWeight = 0;
      let maxFocusWeight = 0;

      for (let i = 0; i < N; i++) {
        const targetHover = hoveredIndexRef.current === i ? 1 : 0;
        const targetFocus = focusedIndexRef.current === i ? 1 : 0;

        // Critically-damped spring (zero initial jerk -> smooth acceleration & cushioned settle)
        const hoverStiffness = 58;
        const hoverDamping = 15.2;
        const hAccel =
          (targetHover - hoverWeights[i]) * hoverStiffness -
          hoverVelocities[i] * hoverDamping;
        hoverVelocities[i] += hAccel * dt;
        hoverWeights[i] = Math.max(
          0,
          Math.min(1, hoverWeights[i] + hoverVelocities[i] * dt)
        );

        const focusStiffness = 48;
        const focusDamping = 13.8;
        const fAccel =
          (targetFocus - focusWeights[i]) * focusStiffness -
          focusVelocities[i] * focusDamping;
        focusVelocities[i] += fAccel * dt;
        focusWeights[i] = Math.max(
          0,
          Math.min(1, focusWeights[i] + focusVelocities[i] * dt)
        );

        if (hoverWeights[i] > maxHoverWeight) maxHoverWeight = hoverWeights[i];
        if (focusWeights[i] > maxFocusWeight) maxFocusWeight = focusWeights[i];
      }

      // Smoothly decelerate auto-orbit when hovering or focusing
      const orbitActivityScale =
        (1 - maxHoverWeight * 0.92) * (1 - maxFocusWeight);
      if (
        !prefersReducedMotion &&
        !isDragging &&
        cfg.autoOrbitSpeed !== 0 &&
        orbitActivityScale > 0.005
      ) {
        state.targetAngle += cfg.autoOrbitSpeed * orbitActivityScale * dt;
      }

      const smoothFactor = 1 - Math.exp(-cfg.damping * dt);
      const prevAngle = state.currentAngle;
      state.currentAngle +=
        (state.targetAngle - state.currentAngle) * smoothFactor;

      const rawVel = dt > 0.001 ? (state.currentAngle - prevAngle) / dt : 0;
      state.velocity += (rawVel - state.velocity) * Math.min(1, dt * 14);

      const vw = Math.max(1, rect.width);
      const vh = Math.max(1, rect.height);
      const centerX = vw * 0.5;
      const centerY = vh * 0.5;

      const isCompact = vw < 640;
      const rx =
        vw *
        (isCompact
          ? Math.min(0.35, cfg.radiusXRatio * 1.2)
          : cfg.radiusXRatio);
      const ry =
        vh *
        (isCompact
          ? Math.min(0.33, cfg.radiusYRatio * 1.12)
          : cfg.radiusYRatio);
      const tiltRad = (cfg.tiltDeg * Math.PI) / 180;
      const cosTilt = Math.cos(tiltRad);
      const sinTilt = Math.sin(tiltRad);

      const baseCardW = Math.max(
        112,
        Math.min(
          320,
          vw * (isCompact ? cfg.cardWidthRatio * 1.4 : cfg.cardWidthRatio)
        )
      );

      const elapsedIntro = (now - state.introStartTime) / 1000;
      const cardStates: CardRenderState[] = [];

      for (let i = 0; i < N; i++) {
        const item = currentItems[i];
        const aspect = item?.aspectRatio || 1.58;
        const baseCardH = baseCardW / aspect;

        const rawH = hoverWeights[i];
        const rawF = focusWeights[i];
        // Smoothstep S-curve shaping for extra-silky pop entry and exit
        const hW = rawH * rawH * (3 - 2 * rawH);
        const fW = rawF * rawF * (3 - 2 * rawF);

        const staggerDelay = i * 0.035;
        const rawIntro = prefersReducedMotion
          ? 1
          : Math.max(0, Math.min(1, (elapsedIntro - staggerDelay) / 0.9));
        const introEase = prefersReducedMotion ? 1 : easeOutBack(rawIntro);

        const baseTheta =
          state.currentAngle +
          (i / N) * TWO_PI -
          Math.PI * 0.5 -
          (1 - introEase) * 1.1;

        // Continuous neighbor angular spread summed over all cards' smooth hover weights
        let neighborSpread = 0;
        for (let j = 0; j < N; j++) {
          if (j === i) continue;
          const jHover = hoverWeights[j];
          if (jHover < 0.002) continue;
          const jSmooth = jHover * jHover * (3 - 2 * jHover);
          const jTheta =
            state.currentAngle + (j / N) * TWO_PI - Math.PI * 0.5;
          const diff = wrapAngleDiff(baseTheta, jTheta);
          const falloff = Math.exp(-diff * diff * 2.2);
          neighborSpread += Math.sign(diff) * falloff * 0.065 * jSmooth;
        }

        const theta = baseTheta + neighborSpread;

        // Smooth outer expansion when another card is focused
        const otherFocus = Math.max(0, maxFocusWeight - rawF);
        const outerExpand = 1 + otherFocus * 0.22;
        const activeRadiusScale = Math.max(0.18, introEase) * outerExpand;

        // Subtle outward radial float on hover so the card breathes outward smoothly
        const hoverRadialLift = 1 + hW * 0.028 * (1 - fW);
        const ex = rx * activeRadiusScale * hoverRadialLift * Math.cos(theta);
        const ey = ry * activeRadiusScale * hoverRadialLift * Math.sin(theta);

        const orbitX = centerX + ex * cosTilt - ey * sinTilt;
        const orbitY = centerY + ex * sinTilt + ey * cosTilt;

        const focusTargetW = Math.min(vw * 0.52, vh * 0.6 * aspect, 620);
        const focusTargetH = focusTargetW / aspect;

        const cx = orbitX + (centerX - orbitX) * fW;
        const cy = orbitY + (centerY - orbitY) * fW;

        const depthWave = Math.sin(theta + 0.65);
        const ringScale =
          (0.94 + depthWave * 0.06) *
          (0.35 + 0.65 * Math.min(1, rawIntro * 1.2));
        const hoverScale = 1 + hW * 0.095;

        const wOrbit = baseCardW * ringScale * hoverScale;
        const hOrbit = baseCardH * ringScale * hoverScale;

        const width = wOrbit + (focusTargetW - wOrbit) * fW;
        const height = hOrbit + (focusTargetH - hOrbit) * fW;

        const txRaw = -rx * Math.sin(theta);
        const tyRaw = ry * Math.cos(theta);
        const txRot = txRaw * cosTilt - tyRaw * sinTilt;
        const tyRot = txRaw * sinTilt + tyRaw * cosTilt;
        const tLen = Math.hypot(txRot, tyRot) || 1;
        const tangentX = txRot / tLen;
        const tangentY = tyRot / tLen;

        const uvOffsetX =
          Math.cos(theta + tiltRad) * cfg.innerParallax * 0.2 * (1 - fW);
        const uvOffsetY =
          Math.sin(theta + tiltRad) * cfg.innerParallax * 0.2 * (1 - fW);

        const rawPtrX =
          isPointerInside && hoveredIndexRef.current === i
            ? Math.max(
                -1,
                Math.min(1, (pointerX - cx) / Math.max(width * 0.5, 1))
              )
            : 0;
        const rawPtrY =
          isPointerInside && hoveredIndexRef.current === i
            ? Math.max(
                -1,
                Math.min(1, (pointerY - cy) / Math.max(height * 0.5, 1))
              )
            : 0;

        const ptrLerp = 1 - Math.exp(-8.5 * dt);
        pointerSmoothX[i] += (rawPtrX - pointerSmoothX[i]) * ptrLerp;
        pointerSmoothY[i] += (rawPtrY - pointerSmoothY[i]) * ptrLerp;

        // Keep base zDepth strictly continuous so base painter's order never snaps
        const zDepth = depthWave * 10 + i * 0.05;

        const otherHover = Math.max(0, maxHoverWeight - rawH);
        const baseBright = 0.98 + depthWave * 0.03 + hW * 0.05;
        const dimFactor =
          (1 - otherHover * 0.13) * (1 - otherFocus * 0.5);
        const targetBrightness = baseBright * dimFactor;

        const brightLerp = 1 - Math.exp(-9 * dt);
        brightnessWeights[i] +=
          (targetBrightness - brightnessWeights[i]) * brightLerp;

        const alpha = Math.min(1, rawIntro * 1.6);

        cardStates.push({
          index: i,
          cx,
          cy,
          width,
          height,
          zDepth,
          tangentX,
          tangentY,
          uvOffsetX,
          uvOffsetY,
          hoverAmount: hW,
          focusAmount: fW,
          brightness: brightnessWeights[i],
          alpha,
          pointerLocalX: pointerSmoothX[i],
          pointerLocalY: pointerSmoothY[i],
        });
      }

      lastHitStates = cardStates;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.render(canvas, {
        width: vw,
        height: vh,
        dpr,
        velocity: prefersReducedMotion ? 0 : state.velocity,
        scrollDistortion: prefersReducedMotion ? 0 : cfg.scrollDistortion,
        rgbShift: prefersReducedMotion ? 0 : cfg.rgbShift,
        cards: cardStates,
      });
    };

    const handleResize = () => {
      rect = container.getBoundingClientRect();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      orbitStateRef.current.targetAngle += delta * 0.002;
      if (focusedIndexRef.current !== null && Math.abs(delta) > 18) {
        setFocusedSync(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button, a')) {
        return;
      }
      rect = container.getBoundingClientRect();
      isDragging = true;
      dragDistance = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      rect = container.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      isPointerInside = true;

      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragDistance += Math.hypot(dx, dy);

        const cx = rect.width * 0.5;
        const cy = rect.height * 0.5;
        const rxVec = pointerX - cx;
        const ryVec = pointerY - cy;
        const rLen = Math.max(120, Math.hypot(rxVec, ryVec));
        const cross = (rxVec * dy - ryVec * dx) / (rLen * rLen);
        const linearFallback = (-dx * 0.65 + dy * 0.35) * 0.004;

        orbitStateRef.current.targetAngle +=
          cross * 1.25 + linearFallback * 0.35;
      } else {
        const hit = hitTestCard(pointerX, pointerY);
        setHoveredSync(hit);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);

      const totalMove = Math.hypot(
        e.clientX - dragStartX,
        e.clientY - dragStartY
      );
      if (dragDistance < 8 && totalMove < 8) {
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;
        const clickedCard = hitTestCard(localX, localY);

        if (clickedCard !== null) {
          if (focusedIndexRef.current === clickedCard) {
            setFocusedSync(null);
          } else {
            setFocusedSync(clickedCard);
          }
        } else if (focusedIndexRef.current !== null) {
          setFocusedSync(null);
        }
      }
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      isDragging = false;
      setHoveredSync(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const N = Math.max(1, itemsRef.current.length);
      const stepAngle = TWO_PI / N;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        orbitStateRef.current.targetAngle += stepAngle;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        orbitStateRef.current.targetAngle -= stepAngle;
      } else if (e.key === 'Escape' && focusedIndexRef.current !== null) {
        setFocusedSync(null);
      }
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);

    handleResize();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const activeItemIndex = focusedIndex ?? hoveredIndex;
  const activeItem =
    activeItemIndex !== null ? items[activeItemIndex] ?? null : null;
  const { theme } = config;

  const stepRoller = (dir: -1 | 1) => {
    const N = Math.max(1, items.length);
    orbitStateRef.current.targetAngle += dir * ((Math.PI * 2) / N);
  };

  return (
    <section
      ref={containerRef}
      aria-label="WebGL Elliptical Image Roller"
      className={`relative z-30 h-screen min-h-[640px] w-full overflow-hidden select-none ${
        hoveredIndex !== null
          ? 'cursor-pointer'
          : 'cursor-grab active:cursor-grabbing'
      } ${className}`}
      style={{
        backgroundColor:
          theme.id === 'gallery-light' ? 'transparent' : theme.background,
        color: theme.ink,
      }}
    >
      {/* WebGL2 Elliptical Image Roller Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Graceful DOM Fallback when WebGL2 is unavailable */}
      {!webglSupported && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-8">
          <div className="grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {items.slice(0, 8).map((item) => (
              <div
                key={item.id}
                role="img"
                aria-label={item.title}
                className="aspect-[16/10] w-full overflow-hidden border bg-cover bg-center"
                style={{
                  borderColor: theme.border,
                  backgroundImage: item.imageUrl
                    ? `url("${item.imageUrl}")`
                    : undefined,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Center Readout (Only appears when hovering or focusing a card; no center logo) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        {focusedIndex === null ? (
          <div
            className={`flex flex-col items-center text-center transition-all duration-500 ease-out ${
              activeItem
                ? 'translate-y-0 scale-100 opacity-100'
                : 'pointer-events-none translate-y-2 scale-95 opacity-0'
            }`}
          >
            <span
              className="font-mono text-[10px] tracking-[0.2em] uppercase"
              style={{ color: theme.muted }}
            >
              {activeItem
                ? `${activeItem.index} / ${String(items.length).padStart(2, '0')} · ${activeItem.category}`
                : ''}
            </span>
            <span
              className="mt-1 text-sm font-medium tracking-[0.06em] uppercase sm:text-base"
              style={{ color: theme.ink }}
            >
              {activeItem?.title}
            </span>
          </div>
        ) : (
          <div
            className="pointer-events-auto absolute bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 border px-4 py-2.5 text-center backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.border,
            }}
          >
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
              <span style={{ color: theme.muted }}>
                {activeItem?.index} / {String(items.length).padStart(2, '0')}
              </span>
              <span style={{ color: theme.muted }}>·</span>
              <span style={{ color: theme.ink }}>{activeItem?.title}</span>
              <span style={{ color: theme.muted }}>·</span>
              <span style={{ color: theme.muted }}>{activeItem?.category}</span>
            </div>
            <button
              type="button"
              onClick={() => setFocusedSync(null)}
              className="cursor-pointer font-mono text-[10px] tracking-[0.16em] uppercase underline underline-offset-4 opacity-75 transition-opacity hover:opacity-100"
              style={{ color: theme.ink }}
            >
              [ CLOSE · ESC ]
            </button>
          </div>
        )}
      </div>

      {/* Bottom Stepper & Hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.14em] uppercase sm:px-7">
        <button
          type="button"
          onClick={() => stepRoller(-1)}
          className="pointer-events-auto cursor-pointer px-1 py-0.5 transition-opacity hover:opacity-100"
          style={{ color: theme.muted }}
        >
          ← PREV
        </button>
        <span className="hidden sm:inline" style={{ color: theme.muted }}>
          SCROLL OR DRAG TO ORBIT · CLICK TO FOCUS
        </span>
        <button
          type="button"
          onClick={() => stepRoller(1)}
          className="pointer-events-auto cursor-pointer px-1 py-0.5 transition-opacity hover:opacity-100"
          style={{ color: theme.muted }}
        >
          NEXT →
        </button>
      </div>
    </section>
  );
}
