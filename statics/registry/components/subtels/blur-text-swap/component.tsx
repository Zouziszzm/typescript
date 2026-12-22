'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BlurText } from './parts/blur-text';
import { BLUR_SLIDE_ITEMS, DEFAULT_BLUR_SWAP_CONFIG } from './parts/data';
import type { BlurTextSwapConfig, BlurTextSwapProps } from './parts/types';

export default function BlurTextSwap({
  items = BLUR_SLIDE_ITEMS,
  activeIndex: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  config: configOverrides,
  className = '',
}: BlurTextSwapProps) {
  const safeCount = Math.max(1, items.length);
  const [uncontrolledIndex, setUncontrolledIndex] = useState(
    () => ((defaultIndex % safeCount) + safeCount) % safeCount
  );

  const isControlled = typeof controlledIndex === 'number';
  const currentIndex = isControlled
    ? ((controlledIndex % safeCount) + safeCount) % safeCount
    : uncontrolledIndex;

  const config: BlurTextSwapConfig = {
    ...DEFAULT_BLUR_SWAP_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_BLUR_SWAP_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    theme,
    blurPx,
    blurInDuration,
    holdMs,
    resolveDuration,
    staggerMs,
    ease,
    autoPlay,
    intervalMs,
  } = config;

  const goTo = useCallback(
    (next: number) => {
      const normalized = ((next % safeCount) + safeCount) % safeCount;
      if (!isControlled) {
        setUncontrolledIndex(normalized);
      }
      onIndexChange?.(normalized);
    },
    [isControlled, onIndexChange, safeCount]
  );

  const handleNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const handlePrev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  useEffect(() => {
    if (!autoPlay || safeCount <= 1) return;
    const id = window.setInterval(() => {
      goTo(currentIndex + 1);
    }, Math.max(1200, intervalMs));
    return () => window.clearInterval(id);
  }, [autoPlay, currentIndex, goTo, intervalMs, safeCount]);

  const activeItem = items[currentIndex] ?? BLUR_SLIDE_ITEMS[0];
  const triggerKey = `${activeItem.id}-${currentIndex}`;
  const formattedIndex = `${String(currentIndex + 1).padStart(2, '0')} / ${String(safeCount).padStart(2, '0')}`;

  return (
    <section
      className={`w-full select-none transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-10 md:px-10 md:py-14">
        {/* Top meta bar */}
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4"
          style={{ borderColor: theme.border }}
        >
          <div className="flex items-center gap-6">
            <BlurText
              as="span"
              triggerKey={triggerKey}
              blurPx={blurPx}
              blurInDuration={blurInDuration}
              holdMs={holdMs}
              resolveDuration={resolveDuration}
              delayMs={0}
              ease={ease}
              className="font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: theme.muted }}
            >
              {formattedIndex}
            </BlurText>

            <BlurText
              as="span"
              triggerKey={triggerKey}
              blurPx={blurPx}
              blurInDuration={blurInDuration}
              holdMs={holdMs}
              resolveDuration={resolveDuration}
              delayMs={staggerMs}
              ease={ease}
              className="font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: theme.accent }}
            >
              {activeItem.category}
            </BlurText>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.14em] transition-opacity hover:opacity-65"
              style={{ color: theme.ink }}
              aria-label="Previous image"
            >
              [ Prev ]
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.14em] transition-opacity hover:opacity-65"
              style={{ color: theme.ink }}
              aria-label="Next image"
            >
              [ Next ]
            </button>
          </div>
        </div>

        {/* Main showcase grid */}
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12 md:gap-10">
          {/* Image stage */}
          <div className="md:col-span-7">
            <button
              type="button"
              onClick={handleNext}
              className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-sm text-left"
              style={{ backgroundColor: theme.border }}
              aria-label={`Next slide: ${activeItem.title}`}
            >
              {items.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <img
                    key={item.id}
                    src={item.image}
                    alt={item.alt}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.035)',
                    }}
                  />
                );
              })}

              <span
                className="pointer-events-none absolute right-3 bottom-3 rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                style={{
                  backgroundColor: `${theme.surface}cc`,
                  color: theme.ink,
                }}
              >
                Click to advance
              </span>
            </button>
          </div>

          {/* Optical blur-transitioning text column */}
          <div className="flex flex-col justify-between gap-6 md:col-span-5">
            <div className="space-y-4">
              <BlurText
                as="h2"
                triggerKey={triggerKey}
                blurPx={blurPx}
                blurInDuration={blurInDuration}
                holdMs={holdMs}
                resolveDuration={resolveDuration}
                delayMs={staggerMs}
                ease={ease}
                className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] md:text-4xl"
                style={{ color: theme.ink }}
              >
                {activeItem.title}
              </BlurText>

              <BlurText
                as="p"
                triggerKey={triggerKey}
                blurPx={blurPx}
                blurInDuration={blurInDuration}
                holdMs={holdMs}
                resolveDuration={resolveDuration}
                delayMs={staggerMs * 2}
                ease={ease}
                className="text-sm leading-relaxed md:text-[15px]"
                style={{ color: theme.muted }}
              >
                {activeItem.description}
              </BlurText>
            </div>

            {/* Bottom slide indicators & year */}
            <div
              className="flex items-center justify-between border-t pt-4"
              style={{ borderColor: theme.border }}
            >
              <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
                {items.map((item, idx) => {
                  const active = idx === currentIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Go to ${item.title}`}
                      onClick={() => goTo(idx)}
                      className="h-1.5 cursor-pointer rounded-full transition-all duration-300"
                      style={{
                        width: active ? '22px' : '6px',
                        backgroundColor: active ? theme.ink : theme.muted,
                        opacity: active ? 1 : 0.35,
                      }}
                    />
                  );
                })}
              </div>

              <BlurText
                as="span"
                triggerKey={triggerKey}
                blurPx={blurPx}
                blurInDuration={blurInDuration}
                holdMs={holdMs}
                resolveDuration={resolveDuration}
                delayMs={staggerMs * 2}
                ease={ease}
                className="font-mono text-[11px] uppercase tracking-[0.14em]"
                style={{ color: theme.muted }}
              >
                {activeItem.year}
              </BlurText>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
