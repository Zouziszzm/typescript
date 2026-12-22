'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  DEFAULT_BLUR_SCRAMBLE_CONFIG,
  OIMACHI_DEFAULT_BLOCKS,
} from './parts/data';
import type {
  BlurScrambleConfig,
  BlurScrambleRevealProps,
  ScramblePattern,
} from './parts/types';

gsap.registerPlugin(ScrollTrigger);

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUM = '0123456789';
const rand = (s: string) => s[(Math.random() * s.length) | 0];

/**
 * Pass 1 (Oimachi DOM Splitter):
 * Walks all non-empty text nodes inside `root`, wrapping whitespace runs in
 * `<span class="ta-space">` and words in `<span class="ta-word">` containing
 * `<span class="ta-ch" data-orig="<char>" style="visibility: hidden">`.
 */
export function splitIntoWords(root: HTMLElement): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (n.parentElement?.closest('.ta-word, .ta-ch')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes: Text[] = [];
  while (walker.nextNode()) {
    nodes.push(walker.currentNode as Text);
  }

  nodes.forEach((textNode) => {
    const raw = textNode.nodeValue ?? '';
    const parts = raw.split(/(\s+)/);
    const frag = document.createDocumentFragment();

    for (const p of parts) {
      if (p === '') continue;
      if (/^\s+$/.test(p)) {
        const space = document.createElement('span');
        space.className = 'ta-space';
        space.textContent = p;
        frag.appendChild(space);
      } else {
        const w = document.createElement('span');
        w.className = 'ta-word';
        for (const ch of p) {
          const s = document.createElement('span');
          s.className = 'ta-ch';
          s.dataset.orig = ch;
          s.style.visibility = 'hidden';
          s.textContent = ch;
          w.appendChild(s);
        }
        frag.appendChild(w);
      }
    }

    textNode.parentNode?.replaceChild(frag, textNode);
  });

  root.style.whiteSpace = 'pre-wrap';
}

/**
 * Pass 2 (Oimachi Line Grouping):
 * Groups `.ta-word, .ta-space` nodes into `<span class="ta-line">` wrappers.
 * Starts a new `.ta-line` whenever `Math.abs(top - currentTop) >= 5` (new visual line)
 * OR `parent !== currentParent` (entering/leaving an inline styled span such as `.is-serif-italic`).
 */
export function groupIntoLines(nodes: HTMLElement[]): HTMLSpanElement[] {
  const lines: HTMLElement[][] = [];
  let currentTop: number | null = null;
  let group: HTMLElement[] = [];
  let currentParent: Node | null = null;

  nodes.forEach((node) => {
    if (!node.getBoundingClientRect) return;
    const top = node.getBoundingClientRect().top;
    const parent = node.parentNode;

    if (
      currentTop === null ||
      Math.abs(top - currentTop) >= 5 ||
      parent !== currentParent
    ) {
      if (group.length) lines.push(group);
      group = [node];
      currentTop = top;
      currentParent = parent;
    } else {
      group.push(node);
    }
  });

  if (group.length) lines.push(group);

  const lineEls: HTMLSpanElement[] = [];
  lines.forEach((lineGroup) => {
    const wrapper = document.createElement('span');
    wrapper.className = 'ta-line';
    wrapper.style.display = 'inline-block';
    wrapper.style.whiteSpace = 'pre';

    const first = lineGroup[0];
    first.parentNode?.insertBefore(wrapper, first);
    lineGroup.forEach((node) => wrapper.appendChild(node));

    lineEls.push(wrapper);
  });

  return lineEls;
}

/**
 * Pass 3 (Oimachi Character Scramble):
 * Flickers every 2nd alphanumeric character (or configured pattern) through
 * N random case-matched characters before resolving to `data-orig`.
 */
export function scrambleLine(
  lineEl: HTMLElement,
  {
    delay = 0,
    duration = 0.4,
    steps = 4,
    pattern = 'every-2nd',
  }: {
    delay?: number;
    duration?: number;
    steps?: number;
    pattern?: ScramblePattern;
  } = {}
): gsap.core.Tween[] {
  const letters = lineEl.querySelectorAll<HTMLElement>('.ta-ch');
  const calls: gsap.core.Tween[] = [];
  if (!letters.length) return calls;

  const safeSteps = Math.max(1, Math.round(steps));
  const stepTime = duration / safeSteps;

  letters.forEach((el, i) => {
    const ch = el.dataset.orig ?? el.textContent ?? '';
    const isAlphaNum = /^[A-Za-z0-9]$/.test(ch);
    const shouldScramble =
      pattern === 'all'
        ? isAlphaNum
        : pattern === 'every-2nd'
          ? i % 2 === 0 && isAlphaNum
          : false;

    if (!shouldScramble) {
      calls.push(
        gsap.delayedCall(delay, () => {
          el.textContent = ch;
          el.style.visibility = 'visible';
        })
      );
      return;
    }

    for (let s = 0; s < safeSteps; s++) {
      calls.push(
        gsap.delayedCall(delay + s * stepTime, () => {
          if (/[A-Z]/.test(ch)) el.textContent = rand(UPPER);
          else if (/[a-z]/.test(ch)) el.textContent = rand(LOWER);
          else if (/[0-9]/.test(ch)) el.textContent = rand(NUM);
          el.style.visibility = 'visible';
        })
      );
    }

    calls.push(
      gsap.delayedCall(delay + duration, () => {
        el.textContent = ch;
        el.style.visibility = 'visible';
      })
    );
  });

  return calls;
}

/**
 * Helper to parse `*italic*` markers and `\n` line breaks into JSX with
 * `<span className="is-serif-italic">` matching Oimachi's mixed editorial typography.
 */
function renderFormattedCopy(raw: string): React.ReactNode {
  const paragraphs = raw.split('\n');
  return paragraphs.map((para, pIdx) => {
    const tokens = para.split(/(\*[^*]+\*)/g);
    return (
      <React.Fragment key={pIdx}>
        {pIdx > 0 && <br />}
        {tokens.map((token, tIdx) => {
          if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            return (
              <span
                key={tIdx}
                className="is-serif-italic font-serif italic font-normal text-[0.93em]"
              >
                {token.slice(1, -1)}
              </span>
            );
          }
          return <React.Fragment key={tIdx}>{token}</React.Fragment>;
        })}
      </React.Fragment>
    );
  });
}

interface AnimatedTextElementProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  config: BlurScrambleConfig;
  replayKey: number;
  forceImmediate?: boolean;
  children: React.ReactNode;
}

function AnimatedTextElement({
  as: Tag = 'h2',
  className = '',
  config,
  replayKey,
  forceImmediate = false,
  children,
}: AnimatedTextElementProps) {
  const blockRef = useRef<HTMLElement | null>(null);

  const {
    blurAmount,
    lineDuration,
    lineStagger,
    scrambleDuration,
    scrambleSteps,
    scrambleDelayOffset,
    scramblePattern,
    ease,
    triggerStart,
    triggerOnScroll,
  } = config;

  useEffect(() => {
    const block = blockRef.current;
    if (!block) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const originalHTML = block.innerHTML;
    const originalWhiteSpace = block.style.whiteSpace;
    const activeTweens: gsap.core.Tween[] = [];
    let activeTrigger: ScrollTrigger | null = null;

    if (prefersReducedMotion) {
      gsap.set(block, { opacity: 1, filter: 'blur(0px)' });
      return;
    }

    block.dataset.taInit = 'true';
    splitIntoWords(block);

    const wordAndSpaceNodes = Array.from(
      block.querySelectorAll<HTMLElement>('.ta-word, .ta-space')
    );
    const lines = groupIntoLines(wordAndSpaceNodes);

    gsap.set(lines, {
      opacity: 0,
      filter: `blur(${blurAmount}px)`,
    });

    const runAnimation = () => {
      lines.forEach((line, i) => {
        const delay = i * lineStagger;

        const blurTween = gsap.to(line, {
          opacity: 1,
          filter: 'blur(0px)',
          duration: lineDuration,
          delay,
          ease,
        });
        activeTweens.push(blurTween);

        const calls = scrambleLine(line, {
          delay: delay + scrambleDelayOffset,
          duration: scrambleDuration,
          steps: scrambleSteps,
          pattern: scramblePattern,
        });
        activeTweens.push(...calls);
      });
    };

    if (triggerOnScroll && !forceImmediate) {
      activeTrigger = ScrollTrigger.create({
        trigger: block,
        start: triggerStart,
        once: true,
        onEnter: (self) => {
          runAnimation();
          self.kill();
        },
      });
      ScrollTrigger.refresh();
    } else {
      runAnimation();
    }

    return () => {
      activeTrigger?.kill();
      activeTweens.forEach((t) => t.kill());
      block.innerHTML = originalHTML;
      block.style.whiteSpace = originalWhiteSpace;
      delete block.dataset.taInit;
    };
  }, [
    replayKey,
    forceImmediate,
    children,
    blurAmount,
    lineDuration,
    lineStagger,
    scrambleDuration,
    scrambleSteps,
    scrambleDelayOffset,
    scramblePattern,
    ease,
    triggerStart,
    triggerOnScroll,
  ]);

  return React.createElement(
    Tag,
    {
      ref: blockRef,
      'data-text-animate': 'true',
      className,
    },
    children
  );
}

export default function BlurScrambleReveal({
  text,
  eyebrow,
  blocks = OIMACHI_DEFAULT_BLOCKS,
  children,
  as: Tag = 'h2',
  config: configOverrides,
  replayKey = 0,
  className = '',
}: BlurScrambleRevealProps) {
  const [localReplayCounts, setLocalReplayCounts] = useState<
    Record<string, number>
  >({});

  const config: BlurScrambleConfig = {
    ...DEFAULT_BLUR_SCRAMBLE_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_BLUR_SCRAMBLE_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { theme } = config;

  // Single-element mode when `children` or `text` prop is passed directly
  if (children !== undefined || text !== undefined) {
    return (
      <div
        className={`w-full transition-colors duration-300 ${className}`}
        style={{
          backgroundColor: theme.surface,
          color: theme.ink,
        }}
      >
        <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10 sm:py-14 space-y-4">
          {eyebrow && (
            <div
              className="font-mono text-[11px] uppercase tracking-[0.12em]"
              style={{ color: theme.accent }}
            >
              {eyebrow}
            </div>
          )}
          <AnimatedTextElement
            as={Tag}
            config={config}
            replayKey={replayKey}
            className="text-3xl font-normal tracking-[-0.025em] leading-[1.14] sm:text-5xl"
          >
            {children !== undefined ? children : renderFormattedCopy(text ?? '')}
          </AnimatedTextElement>
        </div>
      </div>
    );
  }

  // Editorial multi-block scroll showcase mode (mirrors Oimachi's homepage scroll sections)
  return (
    <div
      className={`w-full transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
    >
      <div
        className="mx-auto max-w-4xl divide-y px-6 sm:px-10"
        style={{ borderColor: theme.border }}
      >
        {blocks.map((item, idx) => {
          const blockLocalCount = localReplayCounts[item.id] ?? 0;
          const combinedKey = replayKey * 1000 + blockLocalCount;
          const sizeClass =
            item.variant === 'h1'
              ? 'text-3xl sm:text-5xl lg:text-[2.75rem] leading-[1.14]'
              : item.variant === 'body-lg'
                ? 'text-xl sm:text-3xl leading-[1.22]'
                : 'text-2xl sm:text-4xl leading-[1.12]';

          return (
            <section
              key={item.id}
              className="py-12 sm:py-16 first:pt-10 last:pb-12"
              style={{ borderColor: theme.border }}
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <span
                    className="font-mono text-[11px] uppercase tracking-[0.12em]"
                    style={{ color: theme.muted }}
                  >
                    {item.eyebrow || `0${idx + 1} · SECTION`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setLocalReplayCounts((prev) => ({
                      ...prev,
                      [item.id]: (prev[item.id] ?? 0) + 1,
                    }))
                  }
                  className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.1em] opacity-60 transition-opacity hover:opacity-100"
                  style={{ color: theme.muted }}
                >
                  [ Replay Block ↻ ]
                </button>
              </div>

              <AnimatedTextElement
                as={item.variant === 'h1' ? 'h1' : 'h2'}
                config={config}
                replayKey={combinedKey}
                forceImmediate={blockLocalCount > 0}
                className={`font-normal tracking-[-0.025em] ${sizeClass}`}
              >
                {renderFormattedCopy(item.text)}
              </AnimatedTextElement>
            </section>
          );
        })}
      </div>
    </div>
  );
}
