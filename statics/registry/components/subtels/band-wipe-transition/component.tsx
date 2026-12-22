'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  DEFAULT_BAND_WIPE_CONFIG,
  DEFAULT_TEXT_UI_COPY,
  MATRIX_MODULE_ITEMS,
} from './parts/data';
import type {
  BandWipeTransitionConfig,
  BandWipeTransitionProps,
} from './parts/types';

gsap.registerPlugin(ScrollTrigger);

function findScrollableAncestor(el: HTMLElement | null): HTMLElement | Window {
  let current = el?.parentElement ?? null;
  while (
    current &&
    current !== document.body &&
    current !== document.documentElement
  ) {
    const style = window.getComputedStyle(current);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      current.scrollHeight > current.clientHeight + 2
    ) {
      return current;
    }
    current = current.parentElement;
  }
  return window;
}

export default function BandWipeTransition({
  copy = DEFAULT_TEXT_UI_COPY,
  heroContent,
  nextContent,
  controlsSlot,
  onRandomizeCopy,
  config: configOverrides,
  replayKey = 0,
  className = '',
}: BandWipeTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [activeModIdx, setActiveModIdx] = useState(0);

  const config: BandWipeTransitionConfig = {
    ...DEFAULT_BAND_WIPE_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_BAND_WIPE_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    theme,
    bandCount,
    staggerEach,
    staggerFrom,
    bandOriginY,
    scrollSpanPct,
    ease,
    heroParallax,
    headlineBlurOut,
  } = config;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scroller = findScrollableAncestor(root);
    const scrollerTarget = scroller === window ? undefined : scroller;

    const ctx = gsap.context(() => {
      // 1. Horizontal Band Overlays ([data-overlay-in])
      const overlays = Array.from(
        root.querySelectorAll<HTMLElement>('[data-overlay-in]')
      );

      overlays.forEach((overlayEl) => {
        const bars = Array.from(
          overlayEl.querySelectorAll<HTMLElement>('[data-overlay-bar]')
        );
        if (!bars.length) return;

        if (prefersReducedMotion) {
          gsap.set(bars, { scaleY: 0 });
          return;
        }

        gsap.fromTo(
          bars,
          {
            willChange: 'opacity, transform',
            transformOrigin: `50% ${bandOriginY}`,
            opacity: 1,
            scaleY: 0,
          },
          {
            ease,
            scaleY: 1.015, // Slight overlap eliminates sub-pixel hairline seams
            opacity: 1,
            stagger: {
              grid: [bars.length, 1],
              from: staggerFrom,
              each: staggerEach,
            },
            scrollTrigger: {
              trigger: overlayEl,
              scroller: scrollerTarget,
              start: 'top 0%',
              end: `top -${scrollSpanPct}%`,
              scrub: true,
            },
          }
        );
      });

      // 2. Outgoing Section Content Parallax & Fade ([data-fade-out-stage])
      const parallaxTargets = Array.from(
        root.querySelectorAll<HTMLElement>('[data-fade-out-stage]')
      );
      parallaxTargets.forEach((el) => {
        if (!heroParallax || prefersReducedMotion) {
          gsap.set(el, { opacity: 1, yPercent: 0 });
          return;
        }

        gsap.fromTo(
          el,
          {
            willChange: 'opacity, transform',
            opacity: 1,
            yPercent: 0,
          },
          {
            ease: 'none',
            opacity: 0,
            yPercent: 35,
            scrollTrigger: {
              trigger: el.closest('[data-wipe-section]') ?? el,
              scroller: scrollerTarget,
              start: 'top top',
              end: 'top -100%',
              scrub: true,
            },
          }
        );
      });

      // 3. Outgoing Headline Optical Blur-Out ([data-fade-out-headline])
      const blurTargets = Array.from(
        root.querySelectorAll<HTMLElement>('[data-fade-out-headline]')
      );
      blurTargets.forEach((el) => {
        if (!headlineBlurOut || prefersReducedMotion) {
          gsap.set(el, { opacity: 1, filter: 'blur(0px)' });
          return;
        }

        gsap.fromTo(
          el,
          {
            willChange: 'opacity, filter',
            opacity: 1,
            filter: 'blur(0px)',
          },
          {
            ease: 'none',
            opacity: 0,
            filter: 'blur(16px)',
            scrollTrigger: {
              trigger: el.closest('[data-wipe-section]') ?? el,
              scroller: scrollerTarget,
              start: 'top 0%',
              end: 'top -45%',
              scrub: true,
            },
          }
        );
      });
    }, root);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [
    replayKey,
    bandCount,
    staggerEach,
    staggerFrom,
    bandOriginY,
    scrollSpanPct,
    ease,
    heroParallax,
    headlineBlurOut,
    theme,
  ]);

  const scrollToViewportMultiplier = (vhMultiplier: number) => {
    const root = rootRef.current;
    if (!root) return;
    const scroller = findScrollableAncestor(root);
    const vh =
      scroller === window
        ? window.innerHeight
        : (scroller as HTMLElement).clientHeight;
    const targetTop = vh * vhMultiplier;

    if (scroller === window) {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    } else {
      (scroller as HTMLElement).scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  };

  const bandsArray = Array.from({ length: bandCount }, (_, i) => i);
  const activeMod = MATRIX_MODULE_ITEMS[activeModIdx] ?? MATRIX_MODULE_ITEMS[0];

  // Custom consumer wrapper mode when heroContent and nextContent are passed
  if (heroContent && nextContent) {
    return (
      <div ref={rootRef} className={`relative w-full ${className}`}>
        <section
          data-wipe-section=""
          className="relative h-screen w-full overflow-hidden"
          style={{
            backgroundColor: theme.sec1Surface,
            color: theme.sec1Ink,
          }}
        >
          <div data-fade-out-stage="" className="h-full w-full">
            {heroContent}
          </div>

          <div
            data-overlay-in=""
            style={{
              gridTemplateRows: `repeat(${bandCount}, minmax(0, 1fr))`,
            }}
            className="pointer-events-none absolute inset-0 z-30 grid h-full w-full grid-cols-1"
          >
            {bandsArray.map((idx) => (
              <div
                key={idx}
                data-overlay-bar=""
                style={{
                  backgroundColor: theme.sec2Surface,
                  transform: 'scaleY(0)',
                }}
              />
            ))}
          </div>
        </section>

        <section
          style={{
            backgroundColor: theme.sec2Surface,
            color: theme.sec2Ink,
          }}
          className="relative min-h-screen w-full"
        >
          {nextContent}
        </section>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`relative w-full select-none ${className}`}>
      {/* =============================================================
          SECTION 01: STATICS EDITORIAL TEXT UI (100vh Full-Page Stage)
          ============================================================= */}
      <section
        data-wipe-section=""
        className="relative flex h-screen w-full flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 sm:py-10"
        style={{
          backgroundColor: theme.sec1Surface,
          color: theme.sec1Ink,
        }}
      >
        {/* Top Editorial Meta Header */}
        <header
          className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b pb-5"
          style={{ borderColor: theme.sec1Border }}
        >
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span
              className="inline-block h-2 w-2"
              style={{ backgroundColor: theme.sec1Accent }}
            />
            <span style={{ color: theme.sec1Accent }}>{copy.eyebrow}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.1em]">
            {onRandomizeCopy && (
              <button
                type="button"
                onClick={onRandomizeCopy}
                className="cursor-pointer border px-2.5 py-1 transition-opacity hover:opacity-70"
                style={{
                  borderColor: theme.sec1Border,
                  color: theme.sec1Ink,
                }}
              >
                Random Copy ↻
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToViewportMultiplier(0.35)}
              className="cursor-pointer border px-2.5 py-1 transition-opacity hover:opacity-70"
              style={{
                borderColor: theme.sec1Border,
                color: theme.sec1Muted,
              }}
            >
              [ Inspect Mid-Wipe (35%) ]
            </button>
            <button
              type="button"
              onClick={() => scrollToViewportMultiplier(1)}
              className="cursor-pointer border px-2.5 py-1 transition-opacity hover:opacity-70"
              style={{
                borderColor: theme.sec1Ink,
                color: theme.sec1Ink,
              }}
            >
              Scroll to Next UI ↓
            </button>
          </div>
        </header>

        {/* Center Parallax Editorial Text UI Stage */}
        <div
          data-fade-out-stage=""
          className="relative z-20 mx-auto my-auto w-full max-w-5xl py-8"
        >
          <div data-fade-out-headline="" className="space-y-8">
            <h1 className="text-3xl font-medium tracking-[-0.03em] leading-[1.05] sm:text-5xl md:text-6xl lg:text-[4.25rem]">
              {copy.headline}
            </h1>

            <div
              className="flex flex-col gap-6 border-t pt-6 sm:flex-row sm:items-end sm:justify-between"
              style={{ borderColor: theme.sec1Border }}
            >
              <p
                className="max-w-2xl text-base leading-relaxed sm:text-lg"
                style={{ color: theme.sec1Muted }}
              >
                {copy.body}
              </p>

              {/* Dual-Layer Rolling Hover Text CTA */}
              <button
                type="button"
                onClick={() => scrollToViewportMultiplier(1)}
                onMouseEnter={() => setCtaHovered(true)}
                onMouseLeave={() => setCtaHovered(false)}
                onFocus={() => setCtaHovered(true)}
                onBlur={() => setCtaHovered(false)}
                className="shrink-0 inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] cursor-pointer"
                style={{
                  borderColor: theme.sec1Ink,
                  color: theme.sec1Ink,
                }}
              >
                <span className="relative inline-block h-4 overflow-hidden">
                  <span
                    className="block h-4 leading-4"
                    style={{
                      transform: ctaHovered
                        ? 'translateY(-100%)'
                        : 'translateY(0)',
                      transition:
                        'transform 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                    }}
                  >
                    {copy.ctaLabel} ↓
                  </span>
                  <span
                    aria-hidden="true"
                    className="block h-4 leading-4"
                    style={{
                      color: theme.sec1Accent,
                      transform: ctaHovered
                        ? 'translateY(-100%)'
                        : 'translateY(0)',
                      transition:
                        'transform 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                    }}
                  >
                    {copy.ctaLabel} ↓
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Spec Footer inside Section 01 */}
        <div
          className="relative z-20 grid grid-cols-2 gap-4 border-t pt-5 font-mono text-[10px] uppercase tracking-[0.1em] sm:grid-cols-4"
          style={{
            borderColor: theme.sec1Border,
            color: theme.sec1Muted,
          }}
        >
          <div>
            <span className="block opacity-60">STAGE 01</span>
            <span style={{ color: theme.sec1Ink }}>EDITORIAL TEXT UI</span>
          </div>
          <div>
            <span className="block opacity-60">WIPE OVERLAY</span>
            <span style={{ color: theme.sec1Ink }}>
              {bandCount} HORIZONTAL SLATS
            </span>
          </div>
          <div>
            <span className="block opacity-60">ANCHOR &amp; STAGGER</span>
            <span style={{ color: theme.sec1Ink }}>
              50% {bandOriginY} · FROM {staggerFrom.toUpperCase()}
            </span>
          </div>
          <div className="sm:text-right">
            <span className="block opacity-60">SCROLL ACTION</span>
            <span style={{ color: theme.sec1Accent }}>
              SCROLL DOWN TO TAKE OVER ↓
            </span>
          </div>
        </div>

        {/* ===========================================================
            THE HORIZONTAL BANDS OVERLAY ([data-overlay-in])
            1-column, N-row CSS Grid covering 100vh x 100vw of Section 01.
            Each bar is painted with Section 02's exact surface color
            and scales from scaleY(0) -> scaleY(1.015) on scroll.
            =========================================================== */}
        <div
          data-overlay-in=""
          style={{
            gridTemplateRows: `repeat(${bandCount}, minmax(0, 1fr))`,
          }}
          className="pointer-events-none absolute inset-0 z-30 grid h-full w-full grid-cols-1"
        >
          {bandsArray.map((idx) => (
            <div
              key={idx}
              data-overlay-bar=""
              style={{
                backgroundColor: theme.sec2Surface,
                transform: 'scaleY(0)',
              }}
            />
          ))}
        </div>
      </section>

      {/* =============================================================
          SECTION 02: INCOMING SYSTEM MATRIX UI (Takes over via bands)
          ============================================================= */}
      <section
        style={{
          backgroundColor: theme.sec2Surface,
          color: theme.sec2Ink,
        }}
        className="relative flex min-h-screen w-full flex-col justify-between px-6 pt-8 pb-24 sm:px-12 sm:pt-12"
      >
        <div className="mx-auto w-full max-w-6xl space-y-10">
          {/* Section 02 Top Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5 font-mono text-[11px] uppercase tracking-[0.12em]"
            style={{ borderColor: theme.sec2Border }}
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-block h-2 w-2"
                style={{ backgroundColor: theme.sec2Ink }}
              />
              <span>02 · SYSTEM MATRIX UI — SECTION TAKEOVER COMPLETE</span>
            </div>

            <div className="flex items-center gap-3 text-[10px]">
              <button
                type="button"
                onClick={() => scrollToViewportMultiplier(0.35)}
                className="cursor-pointer border px-2.5 py-1 transition-opacity hover:opacity-75"
                style={{
                  borderColor: theme.sec2Border,
                  color: theme.sec2Ink,
                }}
              >
                [ View Mid-Wipe Slats (35%) ]
              </button>
              <button
                type="button"
                onClick={() => scrollToViewportMultiplier(0)}
                className="cursor-pointer border px-2.5 py-1 transition-opacity hover:opacity-75"
                style={{
                  borderColor: theme.sec2Ink,
                  color: theme.sec2Ink,
                }}
              >
                ↑ Return to Text UI
              </button>
            </div>
          </div>

          {/* Distinct Second UI: Interactive Module Directory + Telemetry Bento Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Interactive Module Switcher */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
              <div className="space-y-2">
                <p
                  className="font-mono text-[10px] uppercase tracking-[0.14em]"
                  style={{ color: theme.sec2Muted }}
                >
                  ARCHITECTURE DIRECTORY
                </p>
                <h2 className="text-3xl font-medium tracking-[-0.03em] leading-[1.08] sm:text-4xl">
                  Horizontal Band Wipe Specification
                </h2>
              </div>

              <div
                className="divide-y border-y"
                style={{ borderColor: theme.sec2Border }}
              >
                {MATRIX_MODULE_ITEMS.map((item, idx) => {
                  const isActive = idx === activeModIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveModIdx(idx)}
                      className="group flex w-full cursor-pointer items-center justify-between py-4 text-left transition-opacity hover:opacity-100"
                      style={{
                        opacity: isActive ? 1 : 0.6,
                        borderColor: theme.sec2Border,
                      }}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs">
                          {isActive ? '→' : item.code}
                        </span>
                        <div>
                          <div className="text-lg font-medium tracking-[-0.02em]">
                            {item.title}
                          </div>
                          <div
                            className="font-mono text-[10px] uppercase tracking-[0.1em]"
                            style={{ color: theme.sec2Muted }}
                          >
                            {item.category}
                          </div>
                        </div>
                      </div>

                      <span className="font-mono text-[11px] tabular-nums">
                        {item.fps}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Active Module Telemetry Card */}
            <div className="lg:col-span-7">
              <div
                className="flex h-full flex-col justify-between border p-6 sm:p-8"
                style={{
                  backgroundColor: theme.sec2CardBg,
                  borderColor: theme.sec2Border,
                }}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
                    <span>
                      {activeMod.code} · {activeMod.category}
                    </span>
                    <span>LATENCY: {activeMod.latency}</span>
                  </div>

                  <h3 className="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
                    {activeMod.title}
                  </h3>

                  <p
                    className="text-sm leading-relaxed sm:text-base"
                    style={{ color: theme.sec2Muted }}
                  >
                    {activeMod.summary}
                  </p>
                </div>

                {/* 2x2 Spec Readout Grid */}
                <div
                  className="mt-8 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2"
                  style={{ borderColor: theme.sec2Border }}
                >
                  {activeMod.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="border p-3.5"
                      style={{ borderColor: theme.sec2Border }}
                    >
                      <div
                        className="font-mono text-[10px] uppercase tracking-[0.1em]"
                        style={{ color: theme.sec2Muted }}
                      >
                        {spec.label}
                      </div>
                      <div className="mt-1 font-mono text-xs font-medium">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Embedded Controls Slot (Tweak Station in Playground) */}
          {controlsSlot && <div className="pt-4">{controlsSlot}</div>}
        </div>
      </section>
    </div>
  );
}
