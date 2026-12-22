'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DEFAULT_TRANSITION_CONFIG, DEFAULT_TRANSITION_SCENES } from './parts/data';
import type {
  CurtainPageTransitionConfig,
  CurtainPageTransitionProps,
} from './parts/types';

gsap.registerPlugin(CustomEase);

const CURTAIN_EASE_NAME = 'curtainEase';

function ensureCurtainEase() {
  if (!CustomEase.get(CURTAIN_EASE_NAME)) {
    CustomEase.create(CURTAIN_EASE_NAME, 'M0,0 C0.496,0.004 0,1 1,1');
  }
  return CURTAIN_EASE_NAME;
}

export default function CurtainPageTransition({
  scenes = DEFAULT_TRANSITION_SCENES,
  config: configOverrides,
  className = '',
}: CurtainPageTransitionProps) {
  const config: CurtainPageTransitionConfig = {
    ...DEFAULT_TRANSITION_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_TRANSITION_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { theme, mode, duration, parallaxRatio } = config;
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    ensureCurtainEase();
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  const triggerTransition = () => {
    if (isTransitioning) return;
    const pageEl = pageRef.current;
    const curtainEl = curtainRef.current;
    const stageEl = stageRef.current;
    if (!pageEl || !curtainEl || !stageEl) return;

    const ease = ensureCurtainEase();
    const stageH = stageEl.offsetHeight || 420;
    const nextIndex: 0 | 1 = activeIndex === 0 ? 1 : 0;

    setIsTransitioning(true);
    tlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(pageEl, { clearProps: 'transform,opacity' });
        gsap.set(curtainEl, { autoAlpha: 0, yPercent: 100 });
        setIsTransitioning(false);
      },
    });

    if (mode === 'curtain-wipe') {
      // Phase 1: Curtain sweeps up (100% -> 0%) while outgoing page drifts upward
      tl.set(curtainEl, { yPercent: 100, autoAlpha: 1 })
        .to(curtainEl, {
          yPercent: 0,
          duration,
          ease,
        })
        .to(
          pageEl,
          {
            y: -stageH * parallaxRatio,
            duration,
            ease,
          },
          '<'
        )
        // Phase 2: Swap route content under the curtain, then lift curtain (0% -> -100%)
        .call(() => {
          setActiveIndex(nextIndex);
          gsap.set(pageEl, { y: 0 });
        })
        .to(curtainEl, {
          yPercent: -100,
          duration,
          ease,
        });
    } else {
      // Slide-reveal mode: outgoing page exits up, curtain sweeps, incoming page slides from bottom
      tl.set(curtainEl, { yPercent: 100, autoAlpha: 1 })
        .to(pageEl, {
          y: -stageH * (parallaxRatio * 2),
          duration: duration * 0.85,
          ease,
        })
        .to(
          curtainEl,
          {
            yPercent: 0,
            duration: duration * 0.85,
            ease,
          },
          '<0.08'
        )
        .call(() => {
          setActiveIndex(nextIndex);
          gsap.set(pageEl, { y: stageH });
        })
        .to(pageEl, {
          y: 0,
          duration,
          ease,
        })
        .set(curtainEl, { autoAlpha: 0, yPercent: 100 });
    }

    tlRef.current = tl;
  };

  const activeScene = scenes[activeIndex];

  return (
    <div
      ref={stageRef}
      className={`relative w-full overflow-hidden border transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
        borderColor: theme.border,
        minHeight: '380px',
      }}
    >
      {/* Active Route View */}
      <div
        ref={pageRef}
        className="relative z-10 flex min-h-[380px] flex-col justify-between p-6 sm:p-10"
      >
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: theme.border }}>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5"
              style={{ backgroundColor: theme.accent }}
            />
            <span>{activeScene.eyebrow}</span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: theme.muted }}>
            {activeIndex === 0 ? 'ROUTE 01 / 02' : 'ROUTE 02 / 02'}
          </span>
        </div>

        <div className="my-auto max-w-2xl py-8">
          <h3 className="text-2xl font-semibold uppercase leading-[1.06] tracking-[-0.02em] sm:text-4xl">
            {activeScene.title}
          </h3>
          <p className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base" style={{ color: theme.muted }}>
            {activeScene.body}
          </p>
        </div>

        <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: theme.border }}>
          <button
            type="button"
            disabled={isTransitioning}
            onClick={triggerTransition}
            className="cursor-pointer border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors disabled:opacity-50"
            style={{
              borderColor: theme.ink,
              backgroundColor: theme.ink,
              color: theme.surface,
            }}
          >
            {isTransitioning ? 'Transitioning…' : activeScene.ctaLabel}
          </button>

          <span className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: theme.muted }}>
            EASE: CURTAINEASE · {duration}S
          </span>
        </div>
      </div>

      {/* Full-Stage Transition Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0 z-30 will-change-transform"
        style={{ backgroundColor: theme.curtainColor }}
      />
    </div>
  );
}
