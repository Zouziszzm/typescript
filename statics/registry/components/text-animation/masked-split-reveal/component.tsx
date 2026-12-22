'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { DEFAULT_TEXT_REVEAL_CONFIG, TEXT_COPY_PRESETS } from './parts/data';
import type { MaskedSplitRevealConfig, MaskedSplitRevealProps } from './parts/types';

gsap.registerPlugin(SplitText);

export default function MaskedSplitReveal({
  eyebrow = TEXT_COPY_PRESETS[0].eyebrow,
  headline = TEXT_COPY_PRESETS[0].headline,
  body = TEXT_COPY_PRESETS[0].body,
  ctaLabel = TEXT_COPY_PRESETS[0].ctaLabel,
  config: configOverrides,
  replayKey = 0,
  className = '',
}: MaskedSplitRevealProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const bodyRef = useRef<HTMLParagraphElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);

  const config: MaskedSplitRevealConfig = {
    ...DEFAULT_TEXT_REVEAL_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_TEXT_REVEAL_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { theme, mode, duration, stagger, lineOverlap, ease } = config;

  useEffect(() => {
    const root = rootRef.current;
    const headlineEl = headlineRef.current;
    const bodyEl = bodyRef.current;
    const eyebrowEl = eyebrowRef.current;
    if (!root || !headlineEl || !bodyEl || !eyebrowEl) return;

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      const splitType =
        mode === 'chars-per-line'
          ? 'lines, chars'
          : mode === 'words'
            ? 'lines, words'
            : 'lines';

      // Eyebrow line reveal
      const eyebrowSplit = SplitText.create(eyebrowEl, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
      });
      splits.push(eyebrowSplit);
      gsap.set(eyebrowSplit.lines, { yPercent: 100 });
      gsap.to(eyebrowSplit.lines, {
        yPercent: 0,
        duration: Math.max(0.4, duration * 0.8),
        ease,
      });

      // Headline masked split reveal
      const headlineSplit = SplitText.create(headlineEl, {
        type: splitType,
        mask: 'lines',
        linesClass: 'split-line',
        wordsClass: 'split-word',
        charsClass: 'split-char',
        reduceWhiteSpace: false,
      });
      splits.push(headlineSplit);

      if (mode === 'chars-per-line') {
        const lineCharGroups = headlineSplit.lines.map((line) =>
          Array.from(line.querySelectorAll<HTMLElement>('.split-char'))
        );
        gsap.set(headlineSplit.chars, { yPercent: 100 });
        const tl = gsap.timeline({ delay: 0.08 });
        const overlapOffset = `-=${Math.min(duration * 0.92, lineOverlap).toFixed(2)}`;
        lineCharGroups.forEach((chars, idx) => {
          if (chars.length === 0) return;
          tl.to(
            chars,
            {
              yPercent: 0,
              duration,
              stagger: Math.min(stagger, 0.045),
              ease,
            },
            idx > 0 ? overlapOffset : 0
          );
        });
      } else if (mode === 'words') {
        gsap.set(headlineSplit.words, { yPercent: 100 });
        gsap.to(headlineSplit.words, {
          yPercent: 0,
          delay: 0.08,
          duration,
          stagger,
          ease,
        });
      } else {
        gsap.set(headlineSplit.lines, { yPercent: 100 });
        gsap.to(headlineSplit.lines, {
          yPercent: 0,
          delay: 0.08,
          duration,
          stagger,
          ease,
        });
      }

      // Supporting body lines reveal
      const bodySplit = SplitText.create(bodyEl, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
      });
      splits.push(bodySplit);
      gsap.set(bodySplit.lines, { yPercent: 100 });
      gsap.to(bodySplit.lines, {
        yPercent: 0,
        delay: 0.22,
        duration,
        stagger: Math.max(0.03, stagger),
        ease,
      });
    }, root);

    return () => {
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, [replayKey, eyebrow, headline, body, mode, duration, stagger, lineOverlap, ease]);

  return (
    <div
      ref={rootRef}
      className={`w-full px-6 py-10 sm:px-10 sm:py-14 transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div
          ref={eyebrowRef}
          className="font-mono text-xs uppercase tracking-[0.1em]"
          style={{ color: theme.accent }}
        >
          {eyebrow}
        </div>

        <h2
          ref={headlineRef}
          className="text-3xl font-medium tracking-[-0.025em] leading-[1.08] sm:text-5xl"
        >
          {headline}
        </h2>

        <div
          className="flex flex-col gap-6 border-t pt-6 sm:flex-row sm:items-end sm:justify-between"
          style={{ borderColor: theme.border }}
        >
          <p
            ref={bodyRef}
            className="max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: theme.muted }}
          >
            {body}
          </p>

          {/* Dual-Layer Rolling Hover Text CTA */}
          <button
            type="button"
            onMouseEnter={() => setCtaHovered(true)}
            onMouseLeave={() => setCtaHovered(false)}
            onFocus={() => setCtaHovered(true)}
            onBlur={() => setCtaHovered(false)}
            className="shrink-0 inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] cursor-pointer"
            style={{
              borderColor: theme.ink,
              color: theme.ink,
            }}
          >
            <span className="relative inline-block h-4 overflow-hidden">
              <span
                className="block h-4 leading-4"
                style={{
                  transform: ctaHovered ? 'translateY(-100%)' : 'translateY(0)',
                  transition:
                    'transform 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                }}
              >
                {ctaLabel} ↗
              </span>
              <span
                aria-hidden="true"
                className="block h-4 leading-4"
                style={{
                  color: theme.accent,
                  transform: ctaHovered ? 'translateY(-100%)' : 'translateY(0)',
                  transition:
                    'transform 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                }}
              >
                {ctaLabel} ↗
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
