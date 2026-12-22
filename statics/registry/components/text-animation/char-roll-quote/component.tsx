'use client';

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import styles from './parts/styles.module.css';
import type { CharRollQuoteProps, QuoteSegment } from './parts/types';

const ACCENT_WORDS = new Set([
  'is',
  'not',
  'in',
  'of',
  'to',
  'the',
  'a',
  'an',
  'and',
  'for',
  'with',
  'from',
  'no',
  'it',
  'my',
  'be',
  'will',
  'that',
  'this',
]);

function buildSegmentsFromText(raw: string): QuoteSegment[] {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  let accentCount = 0;
  const maxAccents = Math.max(1, Math.floor(words.length / 4));

  return words.map((word, wordIdx) => {
    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
    const isAccent =
      accentCount < maxAccents &&
      wordIdx > 0 &&
      wordIdx < words.length - 1 &&
      (ACCENT_WORDS.has(clean) || (wordIdx % 4 === 2 && clean.length <= 5));

    if (isAccent) {
      accentCount++;
      return {
        text: word.toLowerCase(),
        variant: 'playfair',
      };
    }

    const upper = word.toUpperCase();
    const rollIndices: number[] = [];
    for (let i = 0; i < upper.length; i++) {
      if (/[A-Z]/.test(upper[i]) && (i + wordIdx) % 3 === 1) {
        rollIndices.push(i);
      }
    }
    if (rollIndices.length === 0 && upper.length >= 3) {
      rollIndices.push(1);
    }

    return {
      text: upper,
      variant: 'display',
      rollIndices,
    };
  });
}

export const DEFAULT_QUOTE_TEXT =
  'The fog of war is no match for the mist of fate.';

export default function CharRollQuote({
  text = DEFAULT_QUOTE_TEXT,
  lines,
  intervalMs = 850,
  rollDuration = 0.75,
  color = '#141414',
  className = '',
}: CharRollQuoteProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeIndicesRef = useRef<Set<number>>(new Set());

  const resolvedLines = useMemo<QuoteSegment[][]>(() => {
    if (lines && lines.length > 0) return lines;
    return [buildSegmentsFromText(text)];
  }, [lines, text]);

  const rollCharacterAt = useCallback(
    (wrapper: HTMLElement, idx: number, duration: number) => {
      if (activeIndicesRef.current.has(idx)) return;
      const primary = wrapper.querySelector<HTMLElement>('[data-roll-primary]');
      const clone = wrapper.querySelector<HTMLElement>('[data-roll-clone]');
      if (!primary || !clone) return;

      activeIndicesRef.current.add(idx);

      gsap.killTweensOf([primary, clone]);
      gsap.set(primary, { yPercent: 0 });
      gsap.set(clone, { yPercent: 100 });

      gsap
        .timeline({
          onComplete: () => {
            gsap.set(primary, { yPercent: 0 });
            gsap.set(clone, { yPercent: 100 });
            activeIndicesRef.current.delete(idx);
          },
        })
        .to(
          primary,
          {
            yPercent: -100,
            duration,
            ease: 'power3.inOut',
          },
          0
        )
        .to(
          clone,
          {
            yPercent: 0,
            duration,
            ease: 'power3.inOut',
          },
          0
        );
    },
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const wrappers = Array.from(
      container.querySelectorAll<HTMLElement>('[data-roll-char]')
    );

    wrappers.forEach((wrapper) => {
      const primary = wrapper.querySelector<HTMLElement>('[data-roll-primary]');
      const clone = wrapper.querySelector<HTMLElement>('[data-roll-clone]');
      if (primary) gsap.set(primary, { yPercent: 0 });
      if (clone) gsap.set(clone, { yPercent: 100 });
    });

    if (prefersReducedMotion || wrappers.length === 0) return;

    const activeSet = activeIndicesRef.current;
    activeSet.clear();

    const triggerRandomRoll = () => {
      const idleIndices = wrappers
        .map((_, idx) => idx)
        .filter((idx) => !activeSet.has(idx));

      if (idleIndices.length === 0) return;

      const count = idleIndices.length > 3 && Math.random() > 0.45 ? 2 : 1;
      for (let n = 0; n < count; n++) {
        if (idleIndices.length === 0) break;
        const pick = Math.floor(Math.random() * idleIndices.length);
        const targetIdx = idleIndices.splice(pick, 1)[0];
        rollCharacterAt(wrappers[targetIdx], targetIdx, rollDuration);
      }
    };

    const initialTimer = window.setTimeout(triggerRandomRoll, 300);
    const loopTimer = window.setInterval(triggerRandomRoll, intervalMs);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(loopTimer);
      activeSet.clear();
      wrappers.forEach((wrapper) => {
        const primary = wrapper.querySelector<HTMLElement>('[data-roll-primary]');
        const clone = wrapper.querySelector<HTMLElement>('[data-roll-clone]');
        if (primary) gsap.killTweensOf(primary);
        if (clone) gsap.killTweensOf(clone);
      });
    };
  }, [intervalMs, rollDuration, rollCharacterAt, resolvedLines]);

  let rollCounter = 0;

  return (
    <div
      ref={containerRef}
      style={{ color }}
      className={`w-full select-none leading-none ${className}`}
    >
      <div className="flex w-full flex-col gap-y-2">
        {resolvedLines.map((segments, lineIdx) => (
          <div
            key={`line-${lineIdx}`}
            className="flex flex-wrap items-baseline text-[clamp(2.25rem,6.2vw,6.2rem)] gap-x-[0.24em] gap-y-[0.14em]"
          >
            {segments.map((seg, segIdx) => {
              if (seg.variant === 'playfair') {
                return (
                  <span
                    key={`seg-${lineIdx}-${segIdx}`}
                    className={`${styles.playfairAccent} italic font-normal tracking-tight text-[0.88em] leading-[0.95] px-[0.04em]`}
                  >
                    {seg.text}
                  </span>
                );
              }

              const rollSet = new Set(seg.rollIndices ?? []);
              return (
                <span
                  key={`seg-${lineIdx}-${segIdx}`}
                  className="inline-flex items-baseline font-medium uppercase tracking-tighter leading-[0.88]"
                >
                  {Array.from(seg.text).map((ch, charIdx) => {
                    if (rollSet.has(charIdx)) {
                      const myIndex = rollCounter++;
                      return (
                        <span
                          key={`rc-${charIdx}`}
                          data-roll-char="true"
                          onMouseEnter={(e) =>
                            rollCharacterAt(
                              e.currentTarget,
                              myIndex,
                              rollDuration
                            )
                          }
                          className="relative inline-flex overflow-hidden leading-[0.82] pr-[0.02em] cursor-default"
                        >
                          <span
                            data-roll-primary="true"
                            className="inline-block will-change-transform"
                          >
                            {ch}
                          </span>
                          <span
                            data-roll-clone="true"
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 top-0 inline-block will-change-transform"
                          >
                            {ch}
                          </span>
                        </span>
                      );
                    }

                    return (
                      <span key={`ch-${charIdx}`} className="inline-block">
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
