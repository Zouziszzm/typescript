'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { DEFAULT_GOOEY_CONFIG, GOOEY_PHRASE_TABS } from './parts/data';
import type { GooeyTextMorphConfig, GooeyTextMorphProps } from './parts/types';

gsap.registerPlugin(CustomEase, SplitText);

const matrixValues = (amp: number, off: number) =>
  `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${amp} ${off}`;

function ensureCustomEases() {
  try {
    if (!CustomEase.get('Out')) {
      CustomEase.create('Out', '0.25,1,0.5,1');
    }
    if (!CustomEase.get('In')) {
      CustomEase.create('In', '0.5,0,0.75,0');
    }
  } catch {
    // Already registered
  }
}

export default function GooeyTextMorph({
  text,
  phrases = GOOEY_PHRASE_TABS,
  visible: controlledVisible,
  revealOnScroll = false,
  config: configOverrides,
  replayKey = 0,
  className = '',
}: GooeyTextMorphProps) {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const contentRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const splitsRef = useRef<Record<string, SplitText>>({});
  const timelinesRef = useRef<Record<string, gsap.core.Timeline | undefined>>({});

  const config: GooeyTextMorphConfig = {
    ...DEFAULT_GOOEY_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_GOOEY_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    blurAmount,
    gooIntensity,
    gooOffset,
    duration,
    hideDuration,
    delay,
    stagger,
    ease,
    theme,
  } = config;

  const activeItems = text
    ? [
        {
          id: 'single',
          label: '',
          eyebrow: '',
          lines: text.split('\n'),
          caption: '',
        },
      ]
    : phrases;

  const [activeTab, setActiveTab] = useState<string>(activeItems[0]?.id ?? 'craft');
  const [isVisible, setIsVisible] = useState<boolean>(controlledVisible ?? !revealOnScroll);

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  useEffect(() => {
    if (typeof controlledVisible === 'boolean') {
      setIsVisible(controlledVisible);
    }
  }, [controlledVisible]);

  const getOrCreateFilter = useCallback(
    (lineEl: HTMLElement, lineIndex: number, tabId: string) => {
      const svg = svgRef.current;
      if (!svg) return null;
      const defs = svg.querySelector('defs') ?? svg;

      let filterId = lineEl.dataset.filterId;
      if (!filterId) {
        filterId = `goo-${uid}-${tabId}-${lineIndex}`;
        lineEl.dataset.filterId = filterId;
      }

      let filterEl = defs.querySelector<SVGFilterElement>(`#${CSS.escape(filterId)}`);
      if (!filterEl) {
        const ns = 'http://www.w3.org/2000/svg';
        filterEl = document.createElementNS(ns, 'filter');
        filterEl.setAttribute('id', filterId);
        filterEl.setAttribute('x', '-40%');
        filterEl.setAttribute('y', '-80%');
        filterEl.setAttribute('width', '180%');
        filterEl.setAttribute('height', '260%');
        filterEl.setAttribute('color-interpolation-filters', 'sRGB');

        const blur = document.createElementNS(ns, 'feGaussianBlur');
        blur.setAttribute('in', 'SourceGraphic');
        blur.setAttribute('stdDeviation', String(blurAmount));
        blur.setAttribute('result', 'blur');

        const matrix = document.createElementNS(ns, 'feColorMatrix');
        matrix.setAttribute('in', 'blur');
        matrix.setAttribute('mode', 'matrix');
        matrix.setAttribute('values', matrixValues(gooIntensity, gooOffset));
        matrix.setAttribute('result', 'goo');

        filterEl.appendChild(blur);
        filterEl.appendChild(matrix);
        defs.appendChild(filterEl);
      }

      return {
        filterId,
        blurEl: filterEl.querySelector('feGaussianBlur'),
        matrixEl: filterEl.querySelector('feColorMatrix'),
      };
    },
    [uid, blurAmount, gooIntensity, gooOffset]
  );

  const ensureSplitLines = useCallback((tabId: string) => {
    const container = contentRefs.current[tabId];
    if (!container) return [];
    const heading = container.querySelector<HTMLElement>('[data-gooey-heading]');
    if (!heading) return [];

    const existing = splitsRef.current[tabId];
    const firstLine = existing?.lines?.[0] as HTMLElement | undefined;
    if (!existing || !firstLine || !firstLine.isConnected) {
      if (existing) {
        existing.revert();
      }
      splitsRef.current[tabId] = SplitText.create(heading, {
        type: 'lines',
        linesClass: 'gooey-line',
      });
    }
    return (splitsRef.current[tabId].lines as HTMLElement[]) ?? [];
  }, []);

  const animateTab = useCallback(
    (tabId: string, action: 'initial' | 'reveal' | 'hide', customDelay?: number) => {
      ensureCustomEases();
      const container = contentRefs.current[tabId];
      if (!container) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      timelinesRef.current[tabId]?.kill();

      if (reducedMotion) {
        gsap.set(container, { autoAlpha: action === 'hide' || action === 'initial' ? 0 : 1 });
        return;
      }

      const lines = ensureSplitLines(tabId);
      if (!lines.length) return;

      if (action === 'initial') {
        lines.forEach((line, idx) => {
          const nodes = getOrCreateFilter(line, idx, tabId);
          if (!nodes) return;
          nodes.blurEl?.setAttribute('stdDeviation', String(blurAmount));
          nodes.matrixEl?.setAttribute('values', matrixValues(gooIntensity, gooOffset));
          line.style.filter = `url(#${nodes.filterId})`;
        });
        gsap.set(container, { autoAlpha: 0 });
        return;
      }

      if (action === 'reveal') {
        gsap.set(container, { autoAlpha: 1 });
        const eyebrowEl = container.querySelector<HTMLElement>('[data-gooey-eyebrow]');
        const tl = gsap.timeline();
        timelinesRef.current[tabId] = tl;

        const baseDelay = customDelay ?? delay;
        const matrixResolveDur = 0.35 * duration;

        if (eyebrowEl) {
          tl.fromTo(
            eyebrowEl,
            { opacity: 0 },
            { opacity: 1, duration: Math.min(0.4, duration * 0.4), delay: baseDelay, ease: 'power2.out' },
            0
          );
        }

        lines.forEach((line, idx) => {
          const nodes = getOrCreateFilter(line, idx, tabId);
          if (!nodes?.blurEl || !nodes?.matrixEl) return;

          nodes.blurEl.setAttribute('stdDeviation', String(blurAmount));
          nodes.matrixEl.setAttribute('values', matrixValues(gooIntensity, gooOffset));
          line.style.willChange = 'filter';
          line.style.filter = `url(#${nodes.filterId})`;

          const lineDelay = idx === 0 ? baseDelay : 0;
          const startPos = idx * stagger;

          tl.to(
            nodes.blurEl,
            {
              attr: { stdDeviation: 0 },
              duration,
              delay: lineDelay,
              ease,
            },
            startPos
          );

          const matrixState = { amp: gooIntensity, off: gooOffset };
          tl.to(
            matrixState,
            {
              amp: 1,
              off: 0,
              duration: matrixResolveDur,
              ease: 'none',
              onUpdate: () => {
                nodes.matrixEl?.setAttribute(
                  'values',
                  matrixValues(matrixState.amp, matrixState.off)
                );
              },
              onComplete: () => {
                nodes.matrixEl?.setAttribute('values', matrixValues(1, 0));
                line.style.filter = '';
                line.style.willChange = '';
              },
            },
            `>-${matrixResolveDur}`
          );
        });
        return;
      }

      if (action === 'hide') {
        const eyebrowEl = container.querySelector<HTMLElement>('[data-gooey-eyebrow]');
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(container, { autoAlpha: 0 });
          },
        });
        timelinesRef.current[tabId] = tl;

        if (eyebrowEl) {
          tl.to(eyebrowEl, { opacity: 0, duration: Math.min(0.25, hideDuration * 0.6), ease: 'power2.in' }, 0);
        }

        const matrixHideDur = 0.3 * hideDuration;
        lines.forEach((line, idx) => {
          const nodes = getOrCreateFilter(line, idx, tabId);
          if (!nodes?.blurEl || !nodes?.matrixEl) return;

          nodes.blurEl.setAttribute('stdDeviation', '0');
          nodes.matrixEl.setAttribute('values', matrixValues(1, 0));
          line.style.filter = `url(#${nodes.filterId})`;

          const lineDelay = idx === 0 ? (customDelay ?? 0) : 0;
          const startPos = idx * stagger * 0.5;
          const matrixState = { amp: 1, off: 0 };

          tl.to(
            matrixState,
            {
              amp: gooIntensity,
              off: gooOffset,
              duration: matrixHideDur,
              delay: lineDelay,
              ease: 'none',
              onUpdate: () => {
                nodes.matrixEl?.setAttribute(
                  'values',
                  matrixValues(matrixState.amp, matrixState.off)
                );
              },
            },
            startPos
          );

          tl.to(
            nodes.blurEl,
            {
              attr: { stdDeviation: blurAmount },
              duration: hideDuration,
              delay: lineDelay,
              ease: 'In',
            },
            startPos
          );
        });
      }
    },
    [
      blurAmount,
      delay,
      duration,
      ease,
      ensureSplitLines,
      getOrCreateFilter,
      gooIntensity,
      gooOffset,
      hideDuration,
      stagger,
    ]
  );

  // Scroll trigger when revealOnScroll is enabled
  useEffect(() => {
    if (!revealOnScroll) return;
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, [revealOnScroll]);

  const prevVisibleRef = useRef(isVisible);

  // Initial setup, config updates, and replay
  useEffect(() => {
    const currentId = activeTabRef.current;
    activeItems.forEach((item) => {
      if (item.id === currentId) {
        animateTab(item.id, isVisibleRef.current ? 'reveal' : 'initial');
      } else {
        animateTab(item.id, 'initial');
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayKey, blurAmount, gooIntensity, gooOffset, duration, stagger, ease]);

  // Controlled/scroll visibility changes animate smoothly between reveal & hide
  useEffect(() => {
    if (prevVisibleRef.current === isVisible) return;
    prevVisibleRef.current = isVisible;
    animateTab(activeTabRef.current, isVisible ? 'reveal' : 'hide', 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible]);

  // Tab switch morph (cross-morph outgoing and incoming in place)
  const handleSelectTab = (nextId: string) => {
    if (nextId === activeTab) return;
    const prevId = activeTab;
    setActiveTab(nextId);
    if (!isVisibleRef.current) {
      setIsVisible(true);
    }
    animateTab(prevId, 'hide', 0);
    animateTab(nextId, 'reveal', 0.08);
  };

  const handleToggleVisible = () => {
    setIsVisible((v) => !v);
  };

  // Cleanup on unmount
  useEffect(() => {
    const timelines = timelinesRef.current;
    const splits = splitsRef.current;
    return () => {
      Object.keys(timelines).forEach((k) => {
        timelines[k]?.kill();
        delete timelines[k];
      });
      Object.keys(splits).forEach((k) => {
        splits[k].revert();
        delete splits[k];
      });
    };
  }, []);

  const currentItem = activeItems.find((i) => i.id === activeTab) ?? activeItems[0];

  return (
    <div
      ref={rootRef}
      className={`relative w-full overflow-hidden rounded-2xl border transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        borderColor: theme.border,
      }}
    >
      {/* Hidden SVG filter definitions for per-line gooey morph (1x1px ensures compositor repaint) */}
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 h-px w-px opacity-0"
      >
        <defs />
      </svg>

      <div className="mx-auto flex min-h-[380px] max-w-4xl flex-col justify-between p-8 sm:p-12">
        {/* Top bar: Phrase tabs + Reveal/Hide toggle */}
        {!text && (
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
            style={{ borderColor: theme.border }}
          >
            <div className="flex flex-wrap items-center gap-2">
              {activeItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className="cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-all duration-200"
                    style={{
                      backgroundColor: active ? theme.accent : 'transparent',
                      color: active ? theme.bg : theme.muted,
                      border: `1px solid ${active ? theme.accent : theme.border}`,
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVisible}
                className="cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80"
                style={{
                  border: `1px solid ${theme.border}`,
                  color: theme.text,
                }}
              >
                {isVisible ? 'Dissolve' : 'Morph In'}
              </button>
            </div>
          </div>
        )}

        {/* Stacked grid stage so every tab preserves real SplitText geometry */}
        <div className="relative my-10 grid grid-cols-1 grid-rows-1">
          {activeItems.map((item) => {
            const isActive = item.id === activeTab;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  contentRefs.current[item.id] = el;
                }}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 w-full ${
                  isActive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                {item.eyebrow && (
                  <p
                    data-gooey-eyebrow=""
                    className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em]"
                    style={{ color: theme.muted }}
                  >
                    {item.eyebrow}
                  </p>
                )}

                <h2
                  data-gooey-heading=""
                  className="text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-6xl"
                >
                  {item.lines.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Footer caption */}
        {currentItem?.caption && (
          <p
            className="max-w-xl text-sm leading-relaxed"
            style={{ color: theme.muted }}
          >
            {currentItem.caption}
          </p>
        )}
      </div>
    </div>
  );
}
