'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DEFAULT_FADE_BLUR_CONFIG, FADE_BLUR_SECTIONS } from './parts/data';
import type { FadeBlurInViewConfig, FadeBlurInViewProps } from './parts/types';

function FadeBlurGroup({
  children,
  scrollRoot,
  config,
  replayKey,
}: {
  children: React.ReactNode;
  scrollRoot?: React.RefObject<HTMLDivElement | null>;
  config: FadeBlurInViewConfig;
  replayKey: number;
}) {
  const groupRef = useRef<HTMLDivElement | null>(null);
  const revealedRef = useRef(false);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const targets = Array.from(group.querySelectorAll<HTMLElement>('[data-fade-blur-item]'));
    const elements = targets.length > 0 ? targets : [group];

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      gsap.set(elements, { opacity: 1, filter: 'none' });
      return;
    }

    revealedRef.current = false;
    gsap.killTweensOf(elements);
    gsap.set(elements, {
      opacity: 0,
      filter: `blur(${config.blurPx}px)`,
      willChange: 'opacity, filter',
    });

    const reveal = () => {
      if (config.once && revealedRef.current) return;
      revealedRef.current = true;
      gsap.to(elements, {
        opacity: 1,
        filter: 'blur(0px)',
        duration: config.duration,
        delay: config.delay,
        stagger: config.stagger,
        ease: config.ease,
        overwrite: true,
        onComplete: () => {
          gsap.set(elements, { clearProps: 'filter,willChange' });
        },
      });
    };

    const hide = () => {
      if (config.once) return;
      revealedRef.current = false;
      gsap.to(elements, {
        opacity: 0,
        filter: `blur(${config.blurPx}px)`,
        duration: config.hideDuration,
        stagger: config.stagger * 0.5,
        ease: 'power2.in',
        overwrite: true,
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            if (config.once) observer.disconnect();
          } else if (!config.once && revealedRef.current) {
            hide();
          }
        }
      },
      {
        root: scrollRoot?.current ?? null,
        threshold: config.threshold,
      }
    );

    observer.observe(group);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(elements);
    };
  }, [
    config.blurPx,
    config.delay,
    config.duration,
    config.ease,
    config.hideDuration,
    config.once,
    config.stagger,
    config.threshold,
    replayKey,
    scrollRoot,
  ]);

  return <div ref={groupRef}>{children}</div>;
}

export default function FadeBlurInView({
  children,
  sections = FADE_BLUR_SECTIONS,
  config: configOverrides,
  replayKey = 0,
  className = '',
}: FadeBlurInViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const config: FadeBlurInViewConfig = {
    ...DEFAULT_FADE_BLUR_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_FADE_BLUR_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { theme } = config;

  // When used as a wrapper around custom children, observe against the page viewport
  if (children) {
    return (
      <div className={className}>
        <FadeBlurGroup config={config} replayKey={replayKey}>
          {children}
        </FadeBlurGroup>
      </div>
    );
  }

  const handleScrollTopReplay = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        borderColor: theme.border,
      }}
    >
      {/* Header bar */}
      <div
        className="flex items-center justify-between border-b px-6 py-4"
        style={{ borderColor: theme.border }}
      >
        <span
          className="font-mono text-[10px] uppercase tracking-[0.14em]"
          style={{ color: theme.muted }}
        >
          Scroll container to trigger blur-in-view
        </span>
        <button
          type="button"
          onClick={handleScrollTopReplay}
          className="cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-75"
          style={{
            border: `1px solid ${theme.border}`,
            color: theme.text,
          }}
        >
          Back to top ↑
        </button>
      </div>

      {/* Scrollable editorial stage */}
      <div
        ref={scrollRef}
        className="h-[420px] overflow-y-auto px-6 py-12 sm:px-12"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-24 pb-28">
          {sections.map((section) => (
            <FadeBlurGroup
              key={section.id}
              scrollRoot={scrollRef}
              config={config}
              replayKey={replayKey}
            >
              <div className="py-2">
                <div
                  data-fade-blur-item=""
                  className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]"
                  style={{ color: theme.muted }}
                >
                  <span>{section.eyebrow}</span>
                  <span>{section.index}</span>
                </div>

                <h3
                  data-fade-blur-item=""
                  className="mb-3 text-3xl font-medium tracking-[-0.03em] sm:text-4xl"
                >
                  {section.heading}
                </h3>

                <p
                  data-fade-blur-item=""
                  className="max-w-xl text-sm leading-relaxed sm:text-base"
                  style={{ color: theme.muted }}
                >
                  {section.body}
                </p>
              </div>
            </FadeBlurGroup>
          ))}
        </div>
      </div>
    </div>
  );
}
