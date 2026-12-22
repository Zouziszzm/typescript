'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DEFAULT_EDGE_NAV_CONFIG, EDGE_NAV_SECTIONS } from './parts/data';
import type {
  EdgeNavSection,
  EdgeStaggerNavConfig,
  EdgeStaggerNavProps,
} from './parts/types';

gsap.registerPlugin(CustomEase);

function ensureNavEases() {
  try {
    if (!CustomEase.get('NavOut')) {
      CustomEase.create('NavOut', '0.22,1,0.36,1');
    }
    if (!CustomEase.get('NavInOut')) {
      CustomEase.create('NavInOut', '0.65,0,0.35,1');
    }
  } catch {
    // Already registered
  }
}

export default function EdgeStaggerNav({
  sections = EDGE_NAV_SECTIONS,
  activeId = 'home',
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  onSelect,
  config: configOverrides,
  className = '',
}: EdgeStaggerNavProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [currentId, setCurrentId] = useState(activeId);
  const isOpen = typeof controlledOpen === 'boolean' ? controlledOpen : uncontrolledOpen;

  const groupRef = useRef<HTMLDivElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const prevOpenRef = useRef<boolean | null>(null);

  const config: EdgeStaggerNavConfig = {
    ...DEFAULT_EDGE_NAV_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_EDGE_NAV_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { heightMode, panelHeightPx, openDuration, closeDuration, stagger, theme } = config;

  useEffect(() => {
    setCurrentId(activeId);
  }, [activeId]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (typeof controlledOpen !== 'boolean') {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const isMobile = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 991px)').matches;

  const getClosedClip = useCallback(
    () => (isMobile() ? 'inset(0% 0% 0% 100%)' : 'inset(0% 0% 100% 0%)'),
    []
  );

  useEffect(() => {
    ensureNavEases();
    const group = groupRef.current;
    const links = linkRefs.current.filter(Boolean) as HTMLAnchorElement[];
    if (!group || !links.length) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    tlRef.current?.kill();
    gsap.killTweensOf([group, ...links]);

    const firstRun = prevOpenRef.current === null;
    prevOpenRef.current = isOpen;

    if (reducedMotion || firstRun) {
      if (isOpen) {
        gsap.set(group, { display: 'grid' });
        gsap.set(links, { clipPath: 'inset(0% 0% 0% 0%)' });
      } else {
        gsap.set(links, { clipPath: getClosedClip() });
        gsap.set(group, { display: 'none' });
      }
      return;
    }

    const tl = gsap.timeline();
    tlRef.current = tl;

    if (isOpen) {
      gsap.set(links, { clipPath: getClosedClip() });
      tl.set(group, { display: 'grid' }).to(links, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: openDuration,
        ease: 'NavOut',
        overwrite: 'auto',
        stagger: {
          amount: Math.min(0.3, stagger * links.length),
          from: isMobile() ? 'start' : 'end',
        },
      });
    } else {
      tl.to(links, {
        clipPath: getClosedClip(),
        duration: closeDuration,
        ease: 'NavInOut',
        stagger: {
          amount: Math.min(0.22, stagger * links.length * 0.7),
          from: isMobile() ? 'end' : 'start',
        },
      }).set(group, { display: 'none' });
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [isOpen, openDuration, closeDuration, stagger, getClosedClip, sections.length]);

  useEffect(() => {
    if (!isOpen) return;
    const startY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 10) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, setOpen]);

  const handleSelect = (e: React.MouseEvent<HTMLAnchorElement>, section: EdgeNavSection) => {
    if (section.href.startsWith('#')) {
      e.preventDefault();
    }
    setCurrentId(section.id);
    onSelect?.(section);
  };

  return (
    <nav
      aria-label="Primary navigation"
      className={`relative z-50 w-full transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      {/* Top edge-to-edge bar */}
      <div
        className="flex w-full items-center justify-between border-b px-4 py-3 sm:px-6"
        style={{ borderColor: theme.border }}
      >
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: theme.text }}
          />
          <span>STATIC&apos;S STUDIO</span>
          <span className="hidden sm:inline" style={{ color: theme.muted }}>
            / {sections.length} Sections ({heightMode})
          </span>
        </div>

        <button
          type="button"
          data-nav="button"
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
          className="group relative inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-transform active:scale-95"
          style={{
            backgroundColor: theme.pillBg,
            color: theme.pillText,
          }}
        >
          <span className="relative block overflow-hidden leading-none">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
              {isOpen ? 'Close' : 'Menu'}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 flex translate-y-full items-center justify-center transition-transform duration-300 ease-out group-hover:translate-y-0"
            >
              {isOpen ? 'Close' : 'Menu'}
            </span>
          </span>
        </button>
      </div>

      {/* Edge-to-edge dropdown sections (overlaid via absolute + z-50 to prevent layout shift) */}
      <div
        ref={groupRef}
        data-nav="link-group"
        className="absolute left-0 right-0 top-full z-50 w-full grid-cols-1 items-start overflow-hidden bg-transparent sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr"
      >
        {sections.map((section, idx) => {
          const isCurrent = section.id === currentId;
          const tileHeight =
            heightMode === 'uniform'
              ? panelHeightPx
              : Math.round((panelHeightPx * section.heightPct) / 100);

          return (
            <a
              key={section.id}
              ref={(el) => {
                linkRefs.current[idx] = el;
              }}
              data-nav="link"
              href={section.href}
              onClick={(e) => handleSelect(e, section)}
              className="group relative flex flex-col justify-between border-b border-r p-4 transition-colors duration-200 last:border-r-0 sm:p-5"
              style={{
                backgroundColor: isCurrent ? theme.tileHoverBg : theme.tileBg,
                borderColor: theme.border,
                minHeight: `${tileHeight}px`,
                height: `${tileHeight}px`,
              }}
            >
              {/* Top row: index + active indicator */}
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                <span
                  data-nav="indicator"
                  className="inline-flex items-center gap-1.5"
                  style={{ color: isCurrent ? theme.text : theme.muted }}
                >
                  {isCurrent && (
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: theme.text }}
                    />
                  )}
                  {section.index}
                </span>

                {section.meta && (
                  <span style={{ color: theme.muted }}>{section.meta}</span>
                )}
              </div>

              {/* Bottom row: dual-layer rolling section title */}
              <div className="pt-4">
                <div className="relative overflow-hidden leading-tight">
                  <div className="text-xl font-medium leading-tight tracking-[-0.03em] transition-transform duration-300 ease-out group-hover:-translate-y-full sm:text-2xl">
                    {section.label}
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 translate-y-full text-xl font-medium leading-tight tracking-[-0.03em] transition-transform duration-300 ease-out group-hover:translate-y-0 sm:text-2xl"
                  >
                    {section.label}
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
