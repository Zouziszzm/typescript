'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BLUR_MENU_ITEMS, DEFAULT_BLUR_MENU_CONFIG } from './parts/data';
import type { BlurHoverMenuConfig, BlurHoverMenuProps } from './parts/types';

export default function BlurHoverMenu({
  items = BLUR_MENU_ITEMS,
  activeIndex: controlledActiveIndex,
  defaultActiveIndex = 1,
  onSelect,
  config: configOverrides,
  className = '',
}: BlurHoverMenuProps) {
  const safeCount = Math.max(1, items.length);
  const [uncontrolledActiveIndex, setUncontrolledActiveIndex] = useState(() =>
    Math.max(0, Math.min(defaultActiveIndex, safeCount - 1))
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const itemSpanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const redArrowRef = useRef<HTMLSpanElement | null>(null);
  const blackArrowRef = useRef<HTMLSpanElement | null>(null);
  const hasMountedArrowsRef = useRef(false);

  const isControlled = typeof controlledActiveIndex === 'number';
  const activeIndex = isControlled
    ? Math.max(0, Math.min(controlledActiveIndex, safeCount - 1))
    : uncontrolledActiveIndex;

  const config: BlurHoverMenuConfig = {
    ...DEFAULT_BLUR_MENU_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_BLUR_MENU_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    theme,
    blurPx,
    blurInDuration,
    blurOutDuration,
    serifOnFocus,
    indentOnFocus,
  } = config;

  // Blur siblings when any item is hovered (no layout shift)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spans = itemSpanRefs.current;
    spans.forEach((el, idx) => {
      if (!el) return;
      const shouldBlur = hoveredIndex !== null && idx !== hoveredIndex;

      if (prefersReducedMotion || blurPx <= 0) {
        gsap.set(el, {
          filter: 'blur(0px)',
          WebkitFilter: 'blur(0px)',
          opacity: shouldBlur ? 0.55 : 1,
        });
        return;
      }

      gsap.to(el, {
        filter: shouldBlur ? `blur(${blurPx}px)` : 'blur(0px)',
        WebkitFilter: shouldBlur ? `blur(${blurPx}px)` : 'blur(0px)',
        opacity: shouldBlur ? 0.72 : 1,
        duration: shouldBlur ? blurInDuration : blurOutDuration,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });

    return () => {
      gsap.killTweensOf(spans.filter(Boolean));
    };
  }, [hoveredIndex, blurPx, blurInDuration, blurOutDuration]);

  // Helper to get vertical center of a row
  const getRowCenterY = useCallback((index: number) => {
    const row = rowRefs.current[index];
    if (!row) return 0;
    return row.offsetTop + row.offsetHeight / 2;
  }, []);

  // Position both arrows on initial mount without animation
  useEffect(() => {
    if (hasMountedArrowsRef.current) return;
    const redEl = redArrowRef.current;
    const blackEl = blackArrowRef.current;
    if (!redEl || !blackEl) return;

    const y = getRowCenterY(activeIndex);
    gsap.set([redEl, blackEl], { y });
    hasMountedArrowsRef.current = true;
  }, [activeIndex, getRowCenterY]);

  // Red arrow (behind black): follows hovered item, returns behind black on leave
  useEffect(() => {
    if (!hasMountedArrowsRef.current) return;
    const redEl = redArrowRef.current;
    if (!redEl) return;

    const targetIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;
    const targetY = getRowCenterY(targetIndex);

    gsap.to(redEl, {
      y: targetY,
      duration: 0.26,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, [hoveredIndex, activeIndex, getRowCenterY]);

  // Black arrow (in front): smoothly glides up/down to overlap the red arrow on click
  useEffect(() => {
    if (!hasMountedArrowsRef.current) return;
    const blackEl = blackArrowRef.current;
    if (!blackEl) return;

    const targetY = getRowCenterY(activeIndex);

    gsap.to(blackEl, {
      y: targetY,
      duration: 0.36,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [activeIndex, getRowCenterY]);

  // Optional GSAP horizontal indent for the selected item (GPU transform, zero layout shift)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rows = rowRefs.current;
    rows.forEach((row, idx) => {
      if (!row) return;
      const targetX = indentOnFocus && idx === activeIndex ? 28 : 0;

      if (prefersReducedMotion) {
        gsap.set(row, { x: targetX });
        return;
      }

      gsap.to(row, {
        x: targetX,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });

    return () => {
      gsap.killTweensOf(rows.filter(Boolean));
    };
  }, [activeIndex, indentOnFocus]);

  const handleSelect = useCallback(
    (idx: number) => {
      if (!isControlled) {
        setUncontrolledActiveIndex(idx);
      }
      onSelect?.(idx, items[idx]);
    },
    [isControlled, items, onSelect]
  );

  const focusedIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

  return (
    <section
      className={`flex min-h-[340px] w-full items-center justify-center px-6 py-14 transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
    >
      <nav
        aria-label="Blur hover navigation"
        className="relative select-none"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {/* Red follower arrow (hidden behind black arrow at rest) */}
        <span
          ref={redArrowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 -translate-y-1/2 font-sans text-lg leading-none"
          style={{ color: theme.accent }}
        >
          →
        </span>

        {/* Black active arrow (in front, glides to overlap red arrow on click) */}
        <span
          ref={blackArrowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 -translate-y-1/2 font-sans text-lg leading-none"
          style={{ color: theme.ink }}
        >
          →
        </span>

        <div className="flex flex-col items-start">
          {items.map((item, idx) => {
            const isFocused = idx === focusedIndex;
            const isActive = idx === activeIndex;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                className="flex h-[42px] items-center pl-8"
              >
                <a
                  href={item.href ?? '#'}
                  onClick={(e) => {
                    if (!item.href || item.href.startsWith('#')) {
                      e.preventDefault();
                    }
                    handleSelect(idx);
                  }}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                  aria-current={isActive ? 'page' : undefined}
                  className="inline-flex h-full cursor-pointer items-center text-3xl leading-none tracking-[-0.02em] no-underline outline-none sm:text-4xl"
                  style={{
                    color: isFocused ? theme.ink : theme.muted,
                    fontFamily:
                      serifOnFocus && isFocused
                        ? 'Georgia, "Times New Roman", serif'
                        : 'ui-sans-serif, system-ui, -apple-system, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  <span
                    ref={(el) => {
                      itemSpanRefs.current[idx] = el;
                    }}
                    style={{
                      display: 'inline-block',
                      padding: '8px',
                      margin: '-8px',
                      overflow: 'visible',
                      filter: 'blur(0px)',
                      WebkitFilter: 'blur(0px)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      willChange: 'filter',
                    }}
                  >
                    {item.label}
                  </span>
                </a>
              </div>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
