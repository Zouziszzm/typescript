'use client';

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_STIPPLE_RIPPLE_CONFIG } from './parts/data';
import type {
  StippleClickRippleConfig,
  StippleClickRippleProps,
} from './parts/types';
import {
  hexToRgbNormalized,
  StippleClickRippleEngine,
} from './parts/webgl-ripple';

export interface StippleClickRippleHandle {
  pulseCenter: () => void;
  spawnAt: (nx: number, ny: number) => void;
}

const StippleClickRipple = React.forwardRef<
  StippleClickRippleHandle,
  StippleClickRippleProps
>(function StippleClickRipple(
  { config: configOverrides, replayKey = 0, className = '' },
  ref
) {
  const config: StippleClickRippleConfig = useMemo(
    () => ({
      ...DEFAULT_STIPPLE_RIPPLE_CONFIG,
      ...configOverrides,
      theme: {
        ...DEFAULT_STIPPLE_RIPPLE_CONFIG.theme,
        ...configOverrides?.theme,
      },
    }),
    [configOverrides]
  );

  const configRef = useRef<StippleClickRippleConfig>(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StippleClickRippleEngine | null>(null);
  const loopingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const quietFramesRef = useRef<number>(0);

  const [ringCount, setRingCount] = useState<number>(0);
  const [lastOrigin, setLastOrigin] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  const renderOnce = useCallback((isLooping: boolean) => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine || typeof window === 'undefined') return;

    const cfg = configRef.current;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      width > 1920 ? 1.25 : 1.5
    );

    engine.render(
      canvas,
      {
        width,
        height,
        dpr,
        scrollY: window.scrollY || 0,
        paperRgb: hexToRgbNormalized(cfg.theme.paper),
        inkRgb: hexToRgbNormalized(cfg.theme.ink),
        isDark: cfg.theme.isDark,
        ringLifeMs: cfg.ringLifeMs,
        frontWidth: cfg.frontWidth,
        tailLength: cfg.tailLength,
        pitch: cfg.pitch,
        wakeDots: cfg.wakeDots,
        paperGrain: cfg.paperGrain,
        pointerWake: cfg.pointerWake,
      },
      isLooping
    );
  }, []);

  const startLoop = useCallback(() => {
    if (loopingRef.current || typeof window === 'undefined') return;
    const engine = engineRef.current;
    if (!engine) return;

    loopingRef.current = true;
    quietFramesRef.current = 0;
    let prevTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dtFrames = Math.min(now - prevTime, 50) / (1000 / 60);
      prevTime = now;

      const cfg = configRef.current;
      const active = engine.stepSimulation(
        dtFrames,
        window.innerWidth,
        window.innerHeight,
        window.scrollY || 0,
        cfg.ringLifeMs
      );

      setRingCount(engine.rings.length);
      renderOnce(true);

      if (active) {
        quietFramesRef.current = 0;
      } else {
        quietFramesRef.current += dtFrames;
      }

      if (quietFramesRef.current < 55) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        loopingRef.current = false;
        rafRef.current = null;
        setRingCount(0);
        renderOnce(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [renderOnce]);

  const spawnAtNormalized = useCallback(
    (nx: number, ny: number) => {
      const engine = engineRef.current;
      if (!engine || typeof window === 'undefined') return;
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const spawned = engine.spawnRingNormalized(nx, ny, aspect);
      if (spawned) {
        setLastOrigin({
          x: Math.round(nx * 100),
          y: Math.round((1 - ny) * 100),
        });
        setRingCount(engine.rings.length);
        startLoop();
      }
    },
    [startLoop]
  );

  const pulseCenter = useCallback(() => {
    spawnAtNormalized(0.5, 0.5);
  }, [spawnAtNormalized]);

  useImperativeHandle(
    ref,
    () => ({
      pulseCenter,
      spawnAt: spawnAtNormalized,
    }),
    [pulseCenter, spawnAtNormalized]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;

    const engine = new StippleClickRippleEngine();
    const ok = engine.init(canvas);
    if (!ok) return;

    engineRef.current = engine;
    renderOnce(false);

    // Spawn an initial welcome ring from the center of the viewport
    const initTimer = window.setTimeout(() => {
      spawnAtNormalized(0.5, 0.5);
    }, 140);

    const onPointerMove = (e: PointerEvent) => {
      if (!configRef.current.pointerWake) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-no-wake]')) return;
      engine.onPointerMove(
        e.clientX,
        e.clientY,
        window.innerWidth,
        window.innerHeight
      );
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.(
          'a, button, input, select, textarea, label, summary, [role="button"], [role="slider"], [data-no-pulse]'
        )
      ) {
        return;
      }
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight);
      spawnAtNormalized(nx, ny);
    };

    const onResizeOrScroll = () => {
      if (!loopingRef.current) {
        renderOnce(false);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener('resize', onResizeOrScroll, { passive: true });
    window.addEventListener('scroll', onResizeOrScroll, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      loopingRef.current = false;
      engine.dispose();
      engineRef.current = null;
    };
  }, [renderOnce, spawnAtNormalized, startLoop]);

  // Re-render when config changes
  useEffect(() => {
    renderOnce(loopingRef.current);
  }, [config, renderOnce]);

  // Trigger a center ring whenever replayKey increments
  useEffect(() => {
    if (replayKey > 0) {
      const id = requestAnimationFrame(() => {
        pulseCenter();
      });
      return () => cancelAnimationFrame(id);
    }
  }, [replayKey, pulseCenter]);

  const { theme } = config;

  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* =====================================================================
          FULL-PAGE WEBGL2 STIPPLE CLICK-RING & PAPER GROUND CANVAS (fixed z-0)
          Covers the entire viewport behind all page text, breadcrumbs, and UI.
          ===================================================================== */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 block h-screen w-screen"
      />

      {/* =====================================================================
          UNBOXED FULL-PAGE INTERACTIVE STAGE (z-10)
          Clicking anywhere on the page spawns an expanding 45° halftone ring.
          ===================================================================== */}
      <div
        className="relative z-10 flex min-h-[46vh] w-full flex-col justify-between py-6"
        style={{ color: theme.ink }}
      >
        {/* Top Telemetry Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-y py-3 font-mono text-[11px] tracking-[0.1em] uppercase"
          style={{ borderColor: theme.border }}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2"
              style={{ backgroundColor: theme.accent }}
            />
            <span style={{ color: theme.muted }}>
              SUBTLES · 45° HALFTONE LATTICE CLICK RIPPLE
            </span>
          </div>

          <div
            className="flex items-center gap-3 text-[10px] tabular-nums"
            style={{ color: theme.muted }}
          >
            <span>ACTIVE RINGS: {ringCount} / 6</span>
            <span>·</span>
            <span>
              ORIGIN: {lastOrigin.x}% X, {lastOrigin.y}% Y
            </span>
          </div>
        </div>

        {/* Center Interactive Prompt */}
        <div className="my-auto flex flex-col items-start gap-4 py-16">
          <p
            className="font-mono text-xs tracking-[0.12em] uppercase"
            style={{ color: theme.muted }}
          >
            [ CLICK ANYWHERE ON THE SCREEN TO SPAWN AN EXPANDING STIPPLE RING ]
          </p>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.08em] uppercase">
            <button
              type="button"
              onClick={pulseCenter}
              className="cursor-pointer border px-4 py-2 transition-colors"
              style={{
                borderColor: theme.ink,
                backgroundColor: theme.ink,
                color: theme.paper,
              }}
            >
              Pulse Center Ring
            </button>
          </div>
        </div>

        {/* Bottom Spec Readout */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-4 font-mono text-[10px] tracking-[0.1em] uppercase"
          style={{ borderColor: theme.border, color: theme.muted }}
        >
          <span>
            CELL PITCH: {config.pitch}PX · FRONT: {config.frontWidth} · TAIL:{' '}
            {config.tailLength}
          </span>
          <span>
            LIFETIME: {config.ringLifeMs}MS · PER-CELL HASH DITHER [0.06..0.91]
          </span>
        </div>
      </div>
    </div>
  );
});

export default StippleClickRipple;
