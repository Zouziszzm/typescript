'use client';

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import {
  DEFAULT_VEIL_CONFIG,
  VEIL_CADENCE_PRESETS,
} from './parts/data';
import type {
  TornPaperVeilConfig,
  TornPaperVeilPreloaderProps,
} from './parts/types';
import {
  hexToRgbNormalized,
  TornPaperVeilRenderer,
} from './parts/webgl-veil';

gsap.registerPlugin(CustomEase);

const HOP_ROLL_EASE = 'veilHopRoll';

function ensureVeilEases() {
  if (!CustomEase.get(HOP_ROLL_EASE)) {
    CustomEase.create(HOP_ROLL_EASE, 'M0,0 C0.4,0 0.2,1 1,1');
  }
}

export interface TornPaperVeilHandle {
  replayBoot: () => void;
  sweepTear: () => void;
}

type VeilPhase = 'boot' | 'revealing' | 'covering' | 'idle';

const DEFAULT_COMPONENT_TITLE = 'Torn-Paper Veil Preloader';
const DEFAULT_COMPONENT_EYEBROW = 'PRELOADERS · WEBGL2 FIBROUS CURTAIN';
const DEFAULT_COMPONENT_DESCRIPTION =
  'Full-viewport WebGL2 torn-paper curtain preloader with a stepped right-edge climbing odometer (0 to 100), procedural cotton pulp fibers, deckle rim shading, and a 45-degree halftone screen.';

const TornPaperVeilPreloader = React.forwardRef<
  TornPaperVeilHandle,
  TornPaperVeilPreloaderProps
>(function TornPaperVeilPreloader(
  {
    title = DEFAULT_COMPONENT_TITLE,
    description = DEFAULT_COMPONENT_DESCRIPTION,
    eyebrow = DEFAULT_COMPONENT_EYEBROW,
    config: configOverrides,
    replayKey = 0,
    className = '',
  },
  ref
) {
  const config: TornPaperVeilConfig = useMemo(
    () => ({
      ...DEFAULT_VEIL_CONFIG,
      ...configOverrides,
      theme: {
        ...DEFAULT_VEIL_CONFIG.theme,
        ...configOverrides?.theme,
      },
    }),
    [configOverrides]
  );

  const configRef = useRef<TornPaperVeilConfig>(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const [phase, setPhase] = useState<VeilPhase>('boot');
  const [displayedCount, setDisplayedCount] = useState<number>(0);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  const mainContentRef = useRef<HTMLDivElement | null>(null);
  const veilPanelRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bootLayerRef = useRef<HTMLDivElement | null>(null);
  const travelRef = useRef<HTMLDivElement | null>(null);
  const digitStripRef = useRef<HTMLSpanElement | null>(null);

  const rendererRef = useRef<TornPaperVeilRenderer | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const startTimeRef = useRef<number>(0);

  // Live shader clip & fusion state
  const veilAnimStateRef = useRef({
    topInset: 0,
    bottomInset: 0,
    fuse: 0,
    visible: true,
  });

  const activePreset =
    VEIL_CADENCE_PRESETS[config.cadencePreset] ?? VEIL_CADENCE_PRESETS.climb;
  const odoCells = activePreset.cells;

  const syncShaderCanvas = useCallback(() => {
    const panel = veilPanelRef.current;
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!panel || !canvas || !renderer) return;

    const cfg = configRef.current;
    const state = veilAnimStateRef.current;

    const topInset = cfg.holdMidFlight ? 0.18 : state.topInset;
    const bottomInset = cfg.holdMidFlight ? 0.28 : state.bottomInset;
    const fuse = cfg.holdMidFlight ? 0 : state.fuse;

    const rect = panel.getBoundingClientRect();
    const width = Math.max(
      1,
      rect.width || (typeof window !== 'undefined' ? window.innerWidth : 1280)
    );
    const height = Math.max(
      1,
      rect.height || (typeof window !== 'undefined' ? window.innerHeight : 800)
    );
    const dpr = Math.min(
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      1.5
    );

    const paperRgb = hexToRgbNormalized(cfg.theme.paper);
    const inkRgb = hexToRgbNormalized(cfg.theme.ink);
    const elapsed = (performance.now() - startTimeRef.current) / 1000;

    renderer.render(canvas, {
      width,
      height,
      dpr,
      topInset,
      bottomInset,
      paperRgb,
      inkRgb,
      isDark: cfg.theme.isDark,
      fuse,
      stripScale: cfg.tearStripScale,
      jagScale: cfg.tearJaggedness,
      shadow: cfg.shadowStrength,
      deckle: cfg.deckleStrength,
      time: elapsed,
    });
  }, []);

  // Initialize WebGL2 torn-paper renderer on the full-viewport canvas
  useEffect(() => {
    ensureVeilEases();
    startTimeRef.current = performance.now();

    const canvas = canvasRef.current;
    const panel = veilPanelRef.current;
    if (!canvas || !panel) return;

    const renderer = new TornPaperVeilRenderer();
    const ok = renderer.init(canvas);
    if (!ok) {
      const id = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(id);
    }

    rendererRef.current = renderer;
    syncShaderCanvas();

    const onResize = () => {
      syncShaderCanvas();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      tlRef.current?.kill();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [syncShaderCanvas]);

  // Continuous 8fps paper shimmer loop while holdMidFlight is active or when config changes
  useEffect(() => {
    syncShaderCanvas();
    if (!config.holdMidFlight) return;

    let rafId: number | null = null;
    const tick = () => {
      syncShaderCanvas();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [config, syncShaderCanvas]);

  /**
   * Full-Viewport Boot Preloader Sequence:
   * 1. Bottom-right odometer slides up from below the viewport (0.5s expo.out)
   * 2. Stepped 2-cell hopRoll climb up the right viewport edge (resting at 9 -> 27 -> 52 -> 78)
   * 3. Hold at penultimate rest stop (78), then sprint to 100 at top-right (0.62s power2.out)
   * 4. Dwell 180ms at 100%, then 1.3s expo.inOut upward WebGL2 torn-paper curtain reveal
   */
  const runBootPreloader = useCallback(() => {
    ensureVeilEases();
    tlRef.current?.kill();

    const panel = veilPanelRef.current;
    const mainEl = mainContentRef.current;
    const bootEl = bootLayerRef.current;
    const travelEl = travelRef.current;
    const stripEl = digitStripRef.current;

    if (!panel || !bootEl || !travelEl || !stripEl) return;

    const cfg = configRef.current;
    const preset =
      VEIL_CADENCE_PRESETS[cfg.cadencePreset] ?? VEIL_CADENCE_PRESETS.climb;
    const cells = preset.cells;
    const rests = preset.rests;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setPhase('boot');
    setDisplayedCount(cells[0] ?? 0);

    // Reset veil state to full viewport coverage
    veilAnimStateRef.current.topInset = 0;
    veilAnimStateRef.current.bottomInset = 0;
    veilAnimStateRef.current.fuse = 0;
    veilAnimStateRef.current.visible = true;

    bootEl.style.display = 'block';
    gsap.set(stripEl, { y: '0em' });

    const viewportH =
      panel.offsetHeight ||
      (typeof window !== 'undefined' ? window.innerHeight : 800);
    const travelH = travelEl.offsetHeight || 88;
    const maxTravel = Math.max(0, viewportH - travelH - 48); // 24px top + 24px bottom inset

    // Start counter below the bottom edge (translateY(calc(100% + 24px)))
    gsap.set(travelEl, { y: travelH + 28 });

    // Prepare [data-veil-reveal] elements underneath for coordinated entrance
    const revealTargets = mainEl
      ? Array.from(mainEl.querySelectorAll<HTMLElement>('[data-veil-reveal]'))
      : [];
    if (revealTargets.length > 0 && !prefersReducedMotion) {
      gsap.set(revealTargets, { opacity: 0, y: 24 });
    }

    syncShaderCanvas();

    // Coupled odometer strip roll + vertical right-edge climb setter
    let highestRolled = 0;
    const setClimbIndex = (rawIdx: number) => {
      const clamped = Math.min(
        cells.length - 1,
        Math.max(highestRolled, rawIdx)
      );
      highestRolled = clamped;

      stripEl.style.transform = `translateY(${-clamped}em)`;

      const idxA = Math.floor(clamped);
      const idxB = Math.min(cells.length - 1, idxA + 1);
      const frac = clamped - idxA;
      const pct = cells[idxA] + (cells[idxB] - cells[idxA]) * frac;

      gsap.set(travelEl, { y: -maxTravel * (pct / 100) });
      setDisplayedCount(Math.round(pct));
    };

    const tl = gsap.timeline();
    tlRef.current = tl;

    if (prefersReducedMotion) {
      setClimbIndex(cells.length - 1);
      tl.to(veilAnimStateRef.current, {
        bottomInset: 1,
        duration: 0.35,
        ease: 'power1.out',
        onUpdate: syncShaderCanvas,
        onComplete: () => {
          veilAnimStateRef.current.visible = false;
          setPhase('idle');
        },
      });
      return;
    }

    // 1. Slide counter in from bottom edge to bottom-right anchor (0.5s expo.out)
    tl.to(
      travelEl,
      {
        y: 0,
        duration: 0.5,
        ease: 'expo.out',
      },
      0
    );

    // 2. Stepped hopTimeline starting at t = 0.26s (overlapping slide-in)
    const hopProxy = { i: 0 };
    const hopTl = gsap.timeline();
    const stopCount = rests.length - 2; // stop before final 100 rest
    const baseHop = 0.16;
    const perCellHop = 0.11;
    const basePause = 0.1;
    const minScale = 0.85;

    for (let step = 1; step <= stopCount; step++) {
      const prevRest = rests[step - 1];
      const nextRest = rests[step];
      const scaleFactor =
        minScale + 0.55 * (stopCount > 1 ? (step - 1) / (stopCount - 1) : 1);
      const hopDur =
        (baseHop + (nextRest - prevRest) * perCellHop) * scaleFactor;
      const pauseDur =
        step === stopCount ? cfg.holdDuration : basePause * scaleFactor;

      hopTl
        .to(hopProxy, {
          i: nextRest,
          duration: hopDur,
          ease: HOP_ROLL_EASE,
          onUpdate: () => setClimbIndex(hopProxy.i),
        })
        .to(hopProxy, {
          i: nextRest,
          duration: pauseDur,
        });
    }

    tl.add(hopTl, 0.26);

    // 3. Final sprint from penultimate rest (78) to final cell (100) at top-right
    const finalIndex = cells.length - 1;
    tl.to(hopProxy, {
      i: finalIndex,
      duration: cfg.sprintDuration,
      ease: 'power2.out',
      onUpdate: () => setClimbIndex(hopProxy.i),
    });

    // 4. Dwell 180ms at 100% in the top-right corner
    tl.to({}, { duration: 0.18 });

    // 5. Reveal Wipe: Counter shoots off top, WebGL2 torn-paper curtain wipes up
    const revealStartLabel = 'revealWipe';
    tl.addLabel(revealStartLabel);
    tl.call(() => setPhase('revealing'), [], revealStartLabel);

    const wipeDur = cfg.wipeDuration;

    // Counter shoots upward off the top of the viewport (0.8s expo.inOut)
    tl.to(
      travelEl,
      {
        y: -(viewportH + travelH + 48),
        duration: 0.8,
        ease: 'expo.inOut',
      },
      revealStartLabel
    );

    // WebGL2 Torn-Paper Curtain wipes upward from bottom (0 -> 1)
    tl.to(
      veilAnimStateRef.current,
      {
        bottomInset: 1,
        duration: wipeDur,
        ease: 'expo.inOut',
        onUpdate: syncShaderCanvas,
      },
      revealStartLabel
    );

    // Optional paper-to-ground fusion (uFuse: 0 -> 1)
    if (cfg.paperFusion) {
      tl.to(
        veilAnimStateRef.current,
        {
          fuse: 1,
          duration: wipeDur,
          ease: 'power2.in',
        },
        revealStartLabel
      );
    }

    // Coordinated page content entrance starting at 0.4 * wipeDur
    if (revealTargets.length > 0) {
      tl.fromTo(
        revealTargets,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        `${revealStartLabel}+=${wipeDur * 0.4}`
      );
    }

    tl.call(() => {
      veilAnimStateRef.current.visible = false;
      veilAnimStateRef.current.fuse = 0;
      setPhase('idle');
      syncShaderCanvas();
    });
  }, [syncShaderCanvas]);

  /**
   * Sweeps the full-viewport WebGL2 torn-paper curtain from bottom to top
   * to cover the screen, then wipes it upward to reveal the component text.
   */
  const runTearSweep = useCallback(() => {
    ensureVeilEases();
    tlRef.current?.kill();

    const mainEl = mainContentRef.current;
    const bootEl = bootLayerRef.current;
    const cfg = configRef.current;
    const wipeDur = cfg.wipeDuration;

    if (bootEl) {
      bootEl.style.display = 'none';
    }

    setPhase('covering');
    veilAnimStateRef.current.visible = true;
    veilAnimStateRef.current.topInset = 1; // starts below bottom edge
    veilAnimStateRef.current.bottomInset = 0;
    veilAnimStateRef.current.fuse = 0;
    syncShaderCanvas();

    const revealTargets = mainEl
      ? Array.from(mainEl.querySelectorAll<HTMLElement>('[data-veil-reveal]'))
      : [];

    const tl = gsap.timeline();
    tlRef.current = tl;

    // Phase 1: Torn-paper curtain rises from bottom to cover the viewport (topInset: 1 -> 0)
    tl.to(
      veilAnimStateRef.current,
      {
        topInset: 0,
        duration: wipeDur * 0.85,
        ease: 'expo.inOut',
        onUpdate: syncShaderCanvas,
      },
      0
    );

    tl.call(() => {
      setPhase('revealing');
      if (revealTargets.length > 0) {
        gsap.set(revealTargets, { opacity: 0, y: 24 });
      }
    });

    const revealLabel = 'tearReveal';
    tl.addLabel(revealLabel);

    // Phase 2: Torn-paper curtain wipes upward from bottom to top (bottomInset: 0 -> 1)
    tl.to(
      veilAnimStateRef.current,
      {
        bottomInset: 1,
        duration: wipeDur,
        ease: 'expo.inOut',
        onUpdate: syncShaderCanvas,
      },
      revealLabel
    );

    if (revealTargets.length > 0) {
      tl.to(
        revealTargets,
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        `${revealLabel}+=${wipeDur * 0.4}`
      );
    }

    tl.call(() => {
      veilAnimStateRef.current.visible = false;
      setPhase('idle');
      syncShaderCanvas();
    });
  }, [syncShaderCanvas]);

  useImperativeHandle(
    ref,
    () => ({
      replayBoot: runBootPreloader,
      sweepTear: runTearSweep,
    }),
    [runBootPreloader, runTearSweep]
  );

  // Trigger boot preloader on initial mount and whenever replayKey increments or cadencePreset changes
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      runBootPreloader();
    });
    return () => cancelAnimationFrame(id);
  }, [replayKey, config.cadencePreset, runBootPreloader]);

  const { theme } = config;
  const isVeilVisible = phase !== 'idle' || config.holdMidFlight;

  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* =====================================================================
          UNBOXED FULL-PAGE COMPONENT STAGE (Light-Themed App View Underneath)
          ===================================================================== */}
      <div
        ref={mainContentRef}
        className="relative z-10 flex min-h-[48vh] w-full flex-col justify-between py-6 text-[#141414]"
      >
        {/* Top Component Telemetry Bar */}
        <div
          data-veil-reveal
          className="flex flex-wrap items-center justify-between gap-4 border-y border-[#e8e4dc] py-3 font-mono text-[11px] tracking-[0.1em] uppercase"
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2"
              style={{ backgroundColor: theme.accent }}
            />
            <span className="text-[#73706b]">{eyebrow}</span>
          </div>

          <div className="flex items-center gap-3 text-[10px] text-[#73706b]">
            <span>PHASE: {phase.toUpperCase()}</span>
            <span>·</span>
            <span className="tabular-nums">
              ODOMETER: {String(displayedCount).padStart(3, '0')}%
            </span>
          </div>
        </div>

        {/* Center Component Text & Trigger Actions */}
        <div className="my-auto max-w-3xl py-12">
          <h2
            data-veil-reveal
            className="text-2xl leading-[1.08] font-light tracking-tight text-[#141414] uppercase sm:text-4xl"
          >
            {title}
          </h2>
          <p
            data-veil-reveal
            className="mt-3 max-w-2xl text-sm leading-relaxed text-[#73706b]"
          >
            {description}
          </p>

          <div
            data-veil-reveal
            className="mt-7 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.08em] uppercase"
          >
            <button
              type="button"
              onClick={runBootPreloader}
              className="cursor-pointer border border-[#141414] bg-[#141414] px-4 py-2 text-[#fbf9f5] transition-colors hover:bg-transparent hover:text-[#141414]"
            >
              Replay Preloader (0 → 100)
            </button>
            <button
              type="button"
              onClick={runTearSweep}
              className="cursor-pointer border border-[#e8e4dc] bg-transparent px-4 py-2 text-[#141414] transition-colors hover:border-[#141414]"
            >
              Sweep Torn-Paper Curtain
            </button>
          </div>
        </div>

        {/* Bottom Spec Readout */}
        <div
          data-veil-reveal
          className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e4dc] pt-4 font-mono text-[10px] tracking-[0.1em] text-[#73706b] uppercase"
        >
          <span>
            ODOMETER STRIP ({activePreset.id.toUpperCase()}): [
            {odoCells.join(' · ')}]
          </span>
          <span>
            WIPE: {config.wipeDuration}S · EXPO.INOUT · 512PX COTTON PULP
          </span>
        </div>
      </div>

      {/* =====================================================================
          FULL-PAGE VEIL PRELOADER OVERLAY (fixed inset-0 z-40)
          Covers the entire viewport and wipes upward with a WebGL2 torn-paper
          edge while keeping Breadcrumb (z-50) and Tweak Station (z-50) on top.
          ===================================================================== */}
      <div
        ref={veilPanelRef}
        aria-hidden="true"
        className={`fixed inset-0 z-40 h-screen w-screen overflow-hidden ${
          isVeilVisible
            ? 'pointer-events-auto visible'
            : 'pointer-events-none invisible'
        }`}
        style={{
          backgroundColor: webglReady ? 'transparent' : theme.paper,
          pointerEvents:
            config.holdMidFlight && phase === 'idle'
              ? 'none'
              : isVeilVisible
                ? 'auto'
                : 'none',
        }}
      >
        {/* Full-Viewport WebGL2 Torn-Paper Curtain Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        {/* Right-Edge Climbing Odometer (0 -> 100) */}
        <div
          ref={bootLayerRef}
          className="pointer-events-none absolute inset-0 p-6"
          style={{
            color: theme.ink,
            opacity: config.holdMidFlight && phase === 'idle' ? 0 : 1,
          }}
        >
          <div
            ref={travelRef}
            className="absolute right-6 bottom-6 will-change-transform"
          >
            <span
              className="block leading-none font-semibold tracking-[-0.042em] tabular-nums"
              style={{
                fontSize: 'clamp(3rem, 1.9437rem + 4.507vw, 6rem)',
                minInlineSize: 'calc(3ch - 0.126em)',
              }}
            >
              <span className="block h-[1em] overflow-hidden">
                <span
                  ref={digitStripRef}
                  className="block will-change-transform"
                >
                  {odoCells.map((cellValue, idx) => (
                    <span
                      key={`${cellValue}-${idx}`}
                      className="block h-[1em] text-right leading-none whitespace-nowrap"
                    >
                      {cellValue}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default TornPaperVeilPreloader;
