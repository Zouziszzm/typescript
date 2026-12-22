'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import {
  DEFAULT_ASSET_PATHS,
  DEFAULT_HERO_DATA,
  DEFAULT_INTRO_BIO,
} from './parts/data';
import {
  createWebGLReveal,
  type WebGLRevealController,
} from './parts/webgl-reveal';
import type { HairlineProgressPreloaderProps } from './parts/types';

export interface HairlinePreloaderHandle {
  replay: () => void;
}

function MaskedWords({
  text,
  className = '',
  wordAttr,
}: {
  text: string;
  className?: string;
  wordAttr: string;
}) {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-top"
        >
          <span
            {...{ [wordAttr]: '' }}
            className="inline-block will-change-transform"
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

const HairlineProgressPreloader = forwardRef<
  HairlinePreloaderHandle,
  HairlineProgressPreloaderProps
>(function HairlineProgressPreloader(
  {
    loadingLabel = 'Media loading',
    assetPaths = DEFAULT_ASSET_PATHS,
    introBio = DEFAULT_INTRO_BIO,
    durationMs = 2200,
    replayKey = 0,
    heroData = DEFAULT_HERO_DATA,
    children,
    onComplete,
    className = '',
  },
  ref
) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [internalRun, setInternalRun] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const rootRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderBarRef = useRef<HTMLDivElement>(null);
  const loaderTrackRef = useRef<HTMLDivElement>(null);
  const loaderCursorRef = useRef<HTMLDivElement>(null);
  const loaderCursorTextRef = useRef<HTMLSpanElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const bgGlRef = useRef<WebGLRevealController | null>(null);

  const replay = useCallback(() => {
    setInternalRun((prev) => prev + 1);
  }, []);

  useImperativeHandle(ref, () => ({ replay }), [replay]);

  const runToken = replayKey + internalRun;

  // 0. Initialize WebGL2 atmospheric background reveal canvas
  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    if (bgCanvas) {
      bgGlRef.current = createWebGLReveal(bgCanvas, {
        veilStrength: 0.35,
        aberration: 3,
      });
    }

    const onResize = () => {
      bgGlRef.current?.resize();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      bgGlRef.current?.destroy();
      bgGlRef.current = null;
    };
  }, []);

  // 1. Preloader Intro + Progress (0 -> 100) + GSAP Reverse Exit
  useEffect(() => {
    const root = rootRef.current;
    const loader = loaderRef.current;
    if (!root || !loader) return;

    setPhase('loading');
    setProgress(0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setProgress(100);
      gsap.set(loader, { autoAlpha: 0, pointerEvents: 'none' });
      setPhase('done');
      onCompleteRef.current?.();
      return;
    }

    let cancelled = false;
    let progressTween: gsap.core.Tween | null = null;
    let exitCall: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      const loaderWords = gsap.utils.toArray<HTMLElement>('[data-hpp-loader-word]');
      const loaderItem = root.querySelector<HTMLElement>('[data-hpp-loader-item]');
      const bar = loaderBarRef.current;
      const track = loaderTrackRef.current;
      const cursor = loaderCursorRef.current;
      const cursorText = loaderCursorTextRef.current;

      gsap.set(loader, { autoAlpha: 1, pointerEvents: 'auto' });
      if (track) gsap.set(track, { scale: 1, scaleX: 0, transformOrigin: 'left' });
      if (cursor) {
        gsap.set(cursor, { left: '0%', xPercent: 0, yPercent: -50 });
      }

      const introTl = gsap.timeline({
        defaults: { duration: 0.2833, ease: 'power4.out' },
      });

      const wordTargets = loaderItem ? [...loaderWords, loaderItem] : loaderWords;
      if (wordTargets.length > 0) {
        introTl.from(
          wordTargets,
          {
            yPercent: 160,
            stagger: Math.max(0.012, 0.25 / Math.max(1, wordTargets.length)),
          },
          0
        );
      }

      if (bar) {
        introTl.from(
          bar,
          { scaleX: 0, transformOrigin: 'left', ease: 'power4.inOut' },
          0
        );
      }

      if (cursor) {
        introTl.from(cursor, { scaleY: 0, ease: 'power4.inOut' }, 0);
      }

      if (cursorText) {
        introTl.from(
          cursorText,
          { scaleY: 2, yPercent: 100, ease: 'power4.inOut' },
          0
        );
      }

      const state = { val: 0 };
      progressTween = gsap.to(state, {
        val: 100,
        duration: Math.max(1.0, durationMs / 1000),
        ease: 'power2.inOut',
        onUpdate: () => {
          if (cancelled) return;
          const p = state.val;
          setProgress(Math.round(p));
          if (track) {
            gsap.set(track, { scaleX: p / 100, transformOrigin: 'left' });
          }
          if (cursor) {
            gsap.set(cursor, {
              left: `${p}%`,
              xPercent: -p,
              yPercent: -50,
            });
          }
        },
        onComplete: () => {
          if (cancelled) return;
          setProgress(100);
          setPhase('leaving');

          if (track) {
            gsap.to(track, {
              scale: 0,
              ease: 'power4.inOut',
              transformOrigin: 'left',
              duration: 0.2833,
              delay: 0.1,
            });
          }

          introTl.reverse();

          const waitSeconds = introTl.duration() + 0.2;
          exitCall = gsap.delayedCall(waitSeconds, () => {
            if (cancelled) return;
            gsap.set(loader, { autoAlpha: 0, pointerEvents: 'none' });
            setPhase('done');
            onCompleteRef.current?.();
          });
        },
      });
    }, root);

    return () => {
      cancelled = true;
      progressTween?.kill();
      exitCall?.kill();
      ctx.revert();
    };
  }, [durationMs, runToken]);

  // 2. Revealed Stage GSAP + WebGL Choreography (`phase === 'done'`)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const eyebrowWords = gsap.utils.toArray<HTMLElement>('[data-hpp-eyebrow-word]');
      const titleWords = gsap.utils.toArray<HTMLElement>('[data-hpp-title-word]');
      const descWords = gsap.utils.toArray<HTMLElement>('[data-hpp-desc-word]');
      const allWords = [...eyebrowWords, ...titleWords, ...descWords];

      if (phase !== 'done') {
        bgGlRef.current?.setReveal(0);
        bgGlRef.current?.setUnblur(0);
        bgGlRef.current?.setReblur(0);
        gsap.set(allWords, {
          y: (_i, el) => Math.max(28, (el as HTMLElement).offsetHeight * 1.5),
          autoAlpha: 0,
        });
        return;
      }

      if (prefersReducedMotion) {
        bgGlRef.current?.setReveal(1);
        bgGlRef.current?.setUnblur(0);
        bgGlRef.current?.setReblur(0);
        gsap.set(allWords, { y: 0, autoAlpha: 1 });
        return;
      }

      const tl = gsap.timeline({
        defaults: { duration: 0.95, ease: 'quint.out' },
      });

      const bgState = { reveal: 0, unblur: 0, reblur: 0 };
      tl.to(
        bgState,
        {
          reveal: 1,
          duration: 0.85,
          ease: 'power1.inOut',
          onUpdate: () => bgGlRef.current?.setReveal(bgState.reveal),
        },
        0
      );
      tl.to(
        bgState,
        {
          unblur: 1,
          duration: 0.8,
          ease: 'power1.inOut',
          onUpdate: () => bgGlRef.current?.setUnblur(bgState.unblur),
        },
        0
      );
      tl.to(
        bgState,
        {
          reblur: 1,
          duration: 0.85,
          ease: 'power1.inOut',
          onUpdate: () => bgGlRef.current?.setReblur(bgState.reblur),
          onComplete: () => {
            bgGlRef.current?.setUnblur(0);
            bgGlRef.current?.setReblur(0);
          },
        },
        0.05
      );

      if (eyebrowWords.length > 0) {
        tl.fromTo(
          eyebrowWords,
          {
            y: (_i, el) => Math.max(24, (el as HTMLElement).offsetHeight * 1.5),
            autoAlpha: 0,
          },
          { y: 0, autoAlpha: 1, stagger: 0.06 },
          0
        );
      }

      if (titleWords.length > 0) {
        tl.fromTo(
          titleWords,
          {
            y: (_i, el) => Math.max(48, (el as HTMLElement).offsetHeight * 1.5),
            autoAlpha: 0,
          },
          { y: 0, autoAlpha: 1, stagger: 0.09 },
          0.04
        );
      }

      if (descWords.length > 0) {
        tl.fromTo(
          descWords,
          {
            y: (_i, el) => Math.max(24, (el as HTMLElement).offsetHeight * 1.5),
            autoAlpha: 0,
          },
          { y: 0, autoAlpha: 1, stagger: 0.028 },
          0.1
        );
      }
    }, root);

    return () => ctx.revert();
  }, [phase, runToken]);

  const paddedProgress = String(progress).padStart(3, '0');
  const activeAssetIndex = Math.min(
    assetPaths.length - 1,
    Math.floor((progress / 100) * assetPaths.length)
  );
  const activeAsset = assetPaths[activeAssetIndex] ?? '';

  return (
    <div
      ref={rootRef}
      className={`relative min-h-screen w-full overflow-hidden bg-[#fbf9f5] text-[#141414] select-none ${className}`}
    >
      {/* ------------------------------------------------------------------ */}
      {/* REVEALED STAGE (Clean Light-Mode Component Name & Description)     */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative flex min-h-screen w-full items-center justify-center p-[clamp(20px,4vw,64px)]">
        {/* WebGL2 Atmospheric Radial Wave Background */}
        <canvas
          ref={bgCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {children ? (
          children
        ) : (
          <main className="relative z-10 mx-auto w-full max-w-3xl text-left">
            {heroData.eyebrow && (
              <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-[#73706b]">
                <MaskedWords
                  text={heroData.eyebrow}
                  wordAttr="data-hpp-eyebrow-word"
                />
              </p>
            )}

            <h1 className="font-serif text-[clamp(40px,4.5vw,76px)] font-light uppercase tracking-[-0.02em] leading-[1.02] text-[#141414]">
              <MaskedWords
                text={heroData.title}
                wordAttr="data-hpp-title-word"
              />
            </h1>

            <p className="mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-[#73706b]">
              <MaskedWords
                text={heroData.description}
                wordAttr="data-hpp-desc-word"
              />
            </p>
          </main>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* PRELOADER OVERLAY (Light Mode 3-Row 7-Column Editorial Grid)       */}
      {/* ------------------------------------------------------------------ */}
      <div
        ref={loaderRef}
        aria-hidden={phase === 'done'}
        className="absolute inset-0 z-30 flex flex-col justify-center gap-10 sm:gap-14 lg:gap-16 bg-[#fbf9f5] p-[clamp(14px,1.5vw,32px)] text-[#141414]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-[clamp(14px,1.5vw,32px)]">
          <div className="hidden lg:block lg:col-span-3" />
          <div className="lg:col-span-4 flex items-end">
            <span className="text-[clamp(12.8px,0.16vw+12.2px,15.2px)] font-medium tracking-[-0.01em] text-[#141414]">
              <MaskedWords
                text={loadingLabel}
                wordAttr="data-hpp-loader-word"
              />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-[clamp(14px,1.5vw,32px)]">
          <div className="hidden lg:block lg:col-span-3" />
          <div className="relative lg:col-span-4 flex h-7 items-center">
            <div
              ref={loaderBarRef}
              className="relative h-px w-full bg-[#141414]/20"
            >
              <div
                ref={loaderTrackRef}
                className="absolute inset-0 bg-[#141414]"
              />
            </div>

            <div
              ref={loaderCursorRef}
              className="absolute top-1/2 overflow-hidden bg-[#141414] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#fbf9f5]"
              style={{ left: '0%' }}
            >
              <span ref={loaderCursorTextRef} className="inline-block">
                {paddedProgress}%
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 items-start gap-[clamp(14px,1.5vw,32px)]">
          <div className="hidden lg:block lg:col-span-3" />
          <div className="lg:col-span-3 overflow-hidden">
            <p
              data-hpp-loader-item
              className="truncate font-mono text-xs text-[#73706b]"
            >
              {activeAsset}
            </p>
          </div>
          <div className="lg:col-span-1">
            <p className="text-xs leading-[1.25] text-[#73706b]">
              <MaskedWords text={introBio} wordAttr="data-hpp-loader-word" />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default HairlineProgressPreloader;
