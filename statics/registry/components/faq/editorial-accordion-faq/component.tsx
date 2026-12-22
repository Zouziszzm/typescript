'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DEFAULT_FAQ_CONFIG, DEFAULT_FAQ_GROUPS } from './parts/data';
import type {
  EditorialAccordionFaqProps,
  EditorialFaqConfig,
  FaqEntry,
} from './parts/types';

function FaqArrowIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="ml-auto h-3 w-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.455,0.03,0.515,0.955)]"
      style={{
        transform: isOpen ? 'scaleY(-1)' : 'scaleY(1)',
      }}
    >
      <mask
        id="faq-arrow-mask"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="10"
        height="10"
      >
        <path
          d="M3.81344 5.89645C3.61818 6.09171 3.61818 6.40822 3.81344 6.60348L5.89645 8.68649C6.09171 8.88175 6.40822 8.88175 6.60348 8.68649L8.68746 6.60348C8.88251 6.40826 8.88251 6.09167 8.68746 5.89645C8.49226 5.70124 8.17571 5.70135 7.98043 5.89645L6.24996 7.62594L4.52047 5.89645C4.32521 5.70118 4.0087 5.70118 3.81344 5.89645Z"
          fill="currentColor"
        />
        <path
          d="M4.58398 1.16699L1.66699 1.16699C1.39085 1.16699 1.16699 1.39085 1.16699 1.66699C1.16699 1.94313 1.39085 2.16699 1.66699 2.16699L4.58398 2.16699C4.89321 2.16708 5.1895 2.29018 5.4082 2.50879C5.627 2.72758 5.75 3.02457 5.75 3.33398L5.75 8.33398C5.75018 8.60987 5.97412 8.83381 6.25 8.83398C6.52603 8.83398 6.74982 8.60998 6.75 8.33398L6.75 3.33398C6.75 2.7595 6.52234 2.20806 6.11621 1.80176C5.70996 1.39551 5.1585 1.16708 4.58398 1.16699Z"
          fill="currentColor"
        />
      </mask>
      <g mask="url(#faq-arrow-mask)">
        <path
          d="M1.06738 -0.498047L4.41895 -0.498047C4.9764 1.14519 6.09131 4.47047 6.09131 4.62572C6.09131 4.78097 6.13326 7.01214 6.15424 8.10831L6.15424 9.194"
          stroke="currentColor"
          strokeWidth="6"
        />
      </g>
    </svg>
  );
}

function FaqRow({
  item,
  isFirst,
  isOpen,
  config,
  onToggle,
}: {
  item: FaqEntry;
  isFirst: boolean;
  isOpen: boolean;
  config: EditorialFaqConfig;
  onToggle: () => void;
}) {
  const { theme, wipeDuration, expandDuration } = config;
  const [hovered, setHovered] = useState(false);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isInitialMount = useRef(true);

  const isHighlighted = hovered || isOpen;

  // Background scaleY wipe animation (bottom-origin in, top-origin out)
  useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;

    if (isHighlighted) {
      gsap.set(bg, { transformOrigin: 'bottom center' });
      gsap.to(bg, {
        scaleY: 1,
        duration: wipeDuration,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.set(bg, { transformOrigin: 'top center' });
      gsap.to(bg, {
        scaleY: 0,
        duration: wipeDuration,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    }
  }, [isHighlighted, wipeDuration]);

  // Smooth GSAP height reveal for the answer panel
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (isInitialMount.current) {
      isInitialMount.current = false;
      gsap.set(panel, { height: isOpen ? 'auto' : 0 });
      return;
    }

    if (isOpen) {
      gsap.killTweensOf(panel);
      gsap.set(panel, { height: 'auto' });
      const targetHeight = panel.offsetHeight;
      gsap.fromTo(
        panel,
        { height: 0 },
        {
          height: targetHeight,
          duration: expandDuration,
          ease: 'power3.inOut',
          onComplete: () => {
            gsap.set(panel, { height: 'auto' });
          },
        }
      );
    } else {
      gsap.killTweensOf(panel);
      gsap.to(panel, {
        height: 0,
        duration: expandDuration * 0.85,
        ease: 'power3.inOut',
      });
    }
  }, [isOpen, expandDuration]);

  const panelId = `faq-panel-${item.id}`;

  return (
    <li className="list-none">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="relative isolate flex w-full cursor-pointer items-center border-t py-3 text-left text-xs font-medium uppercase tracking-[0.04em] transition-colors duration-200 sm:py-3.5"
        style={{
          borderTopColor: isFirst ? 'transparent' : theme.border,
          color: isHighlighted ? theme.hoverInk : theme.ink,
          paddingLeft: isHighlighted ? '0.625rem' : '0rem',
          paddingRight: isHighlighted ? '0.625rem' : '0rem',
          transitionProperty: 'color, padding',
          transitionDuration: `${Math.round(wipeDuration * 700)}ms`,
          transitionTimingFunction: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
        }}
      >
        <div
          ref={bgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundColor: theme.hoverBg,
            transform: 'scaleY(0)',
            transformOrigin: 'bottom center',
          }}
        />
        <span className="inline-block min-w-[11%] max-w-[11%] shrink-0 font-mono text-[11px] tabular-nums sm:min-w-[29.3%] sm:max-w-[29.3%]">
          {item.index}
        </span>
        <span className="pr-4 leading-snug">{item.question}</span>
        <FaqArrowIcon isOpen={isOpen} />
      </button>

      <div
        id={panelId}
        ref={panelRef}
        className="h-0 overflow-hidden"
        aria-hidden={!isOpen}
      >
        <div
          className="ml-auto max-w-[89%] py-3 text-sm leading-relaxed sm:ml-[29.3%] sm:max-w-[34rem] sm:pt-2 sm:pb-7"
          style={{ color: theme.muted }}
        >
          {item.answer}
        </div>
      </div>
    </li>
  );
}

export default function EditorialAccordionFaq({
  eyebrow = 'FAQ',
  headline = 'Frequently asked questions',
  groups = DEFAULT_FAQ_GROUPS,
  defaultOpenIds = [],
  config: configOverrides,
  className = '',
}: EditorialAccordionFaqProps) {
  const config: EditorialFaqConfig = {
    ...DEFAULT_FAQ_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_FAQ_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { theme, allowMultiple } = config;
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <section
      className={`w-full px-5 py-8 transition-colors duration-300 sm:px-8 sm:py-12 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
      aria-label={headline}
    >
      {/* Editorial Header */}
      <div className="mb-14 flex flex-col gap-2 sm:mb-20 sm:flex-row sm:items-start">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] sm:min-w-[17%] sm:max-w-[17%]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0"
            style={{ backgroundColor: theme.accent }}
          />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-3xl font-semibold uppercase leading-[1.02] tracking-[-0.025em] sm:-mt-2 sm:text-5xl">
          {headline}
        </h2>
      </div>

      {/* Categorized Accordion Groups */}
      <div className="flex flex-col gap-12 sm:gap-16">
        {groups.map((group) => (
          <div
            key={group.id}
            className="flex flex-col border-t pt-3 sm:flex-row"
            style={{ borderColor: theme.border }}
          >
            <div className="mb-3 flex items-baseline font-mono text-xs font-medium uppercase tracking-[0.06em] sm:mb-0 sm:min-w-[42.28%] sm:max-w-[42.28%]">
              <span
                className="inline-block min-w-[11%] max-w-[11%] sm:min-w-[40%] sm:max-w-[40%]"
                style={{ color: theme.muted }}
              >
                {group.code}
              </span>
              <span>{group.label}</span>
            </div>

            <ul className="m-0 flex flex-col p-0 sm:-mt-3 sm:min-w-[57.72%] sm:max-w-[57.72%]">
              {group.items.map((item, idx) => (
                <FaqRow
                  key={item.id}
                  item={item}
                  isFirst={idx === 0}
                  isOpen={openIds.includes(item.id)}
                  config={config}
                  onToggle={() => toggleItem(item.id)}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
