'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  DEFAULT_NAV_ITEMS,
  DEFAULT_NEWS_ITEMS,
  DEFAULT_SOCIAL_LINKS,
} from './parts/data';
import type { TicketDrawerNavProps } from './parts/types';

function getTicketNotchStyle(notchPx: number): React.CSSProperties {
  const r = `${notchPx}px`;
  const rEdge = `${notchPx + 0.5}px`;
  const maskValue = [
    `radial-gradient(circle at 0 0, transparent ${r}, #000 ${rEdge}) top left / 51% 51% no-repeat`,
    `radial-gradient(circle at 100% 0, transparent ${r}, #000 ${rEdge}) top right / 51% 51% no-repeat`,
    `radial-gradient(circle at 0 100%, transparent ${r}, #000 ${rEdge}) bottom left / 51% 51% no-repeat`,
    `radial-gradient(circle at 100% 100%, transparent ${r}, #000 ${rEdge}) bottom right / 51% 51% no-repeat`,
  ].join(', ');
  return {
    WebkitMask: maskValue,
    mask: maskValue,
  };
}

const NOTCH_SM_STYLE = getTicketNotchStyle(6);
const NOTCH_LG_STYLE = getTicketNotchStyle(10);

const FALL_ROTATIONS = [-8, 11, -6, 13, -9, 10, -7];
const FALL_DRIFT_X = [180, 240, 200, 270, 220, 250, 190];

export default function TicketDrawerNav({
  navItems = DEFAULT_NAV_ITEMS,
  activeLabel,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  newsItems = DEFAULT_NEWS_ITEMS,
  initialNewsCount = 5,
  showSoundToggle = false,
  defaultOpen = false,
  onNavigate,
  className = '',
}: TicketDrawerNavProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isRendered, setIsRendered] = useState(defaultOpen);
  const [showNews, setShowNews] = useState(true);
  const [showAllNews, setShowAllNews] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [currentActive, setCurrentActive] = useState(
    activeLabel ?? navItems[0]?.label ?? 'Home'
  );

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closedBoxRef = useRef<HTMLDivElement | null>(null);
  const newsPanelRef = useRef<HTMLDivElement | null>(null);
  const newsThrowTlRef = useRef<gsap.core.Timeline | null>(null);
  const activeCtxRef = useRef<gsap.Context | null>(null);
  const barTopRef = useRef<HTMLSpanElement | null>(null);
  const barBottomRef = useRef<HTMLSpanElement | null>(null);
  const prevOpenRef = useRef(defaultOpen);
  const prevShowNewsRef = useRef(true);

  useEffect(() => {
    if (activeLabel) setCurrentActive(activeLabel);
  }, [activeLabel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // GSAP morph for the "=" <-> "X" bars
  useEffect(() => {
    const top = barTopRef.current;
    const bottom = barBottomRef.current;
    if (!top || !bottom) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const dur = prefersReducedMotion ? 0 : 0.4;

    if (isOpen) {
      gsap.to(top, {
        y: 0,
        rotation: -45,
        duration: dur,
        ease: 'expo.inOut',
      });
      gsap.to(bottom, {
        y: 0,
        rotation: 45,
        duration: dur,
        ease: 'expo.inOut',
      });
    } else {
      gsap.to(top, {
        y: -3.5,
        rotation: 0,
        duration: dur,
        ease: 'expo.inOut',
      });
      gsap.to(bottom, {
        y: 3.5,
        rotation: 0,
        duration: dur,
        ease: 'expo.inOut',
      });
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isRendered) {
      if (closedBoxRef.current) {
        gsap.set(closedBoxRef.current, { opacity: isOpen ? 0 : 1 });
      }
      return;
    }

    const overlay = overlayRef.current;
    const backdrop = backdropRef.current;
    const drawer = drawerRef.current;
    if (!overlay || !backdrop || !drawer) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const navEls = Array.from(overlay.querySelectorAll('[data-nav-item]'));
    const navLines = Array.from(overlay.querySelectorAll('[data-nav-line]'));
    const socialEls = Array.from(overlay.querySelectorAll('[data-social-item]'));
    const newsEls = Array.from(overlay.querySelectorAll('[data-news-item]'));

    if (isOpen) {
      prevOpenRef.current = true;
      prevShowNewsRef.current = showNews;

      if (closedBoxRef.current) {
        gsap.set(closedBoxRef.current, { opacity: 0 });
      }

      if (prefersReducedMotion) {
        gsap.set([backdrop, drawer, ...navEls, ...socialEls, ...newsEls], {
          opacity: 1,
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
        });
        gsap.set(navLines, { scaleX: 1 });
        return;
      }

      activeCtxRef.current?.kill();
      const ctx = gsap.context(() => {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: 'power2.out' }
        );

        // GPU-composited GSAP clip-path morph from exact 44x44 top-right box -> full drawer
        const w = drawer.offsetWidth || 440;
        const h = drawer.offsetHeight || window.innerHeight;
        gsap.fromTo(
          drawer,
          {
            clipPath: `inset(0px 0px ${Math.max(0, h - 44)}px ${Math.max(0, w - 44)}px)`,
            opacity: 1,
          },
          {
            clipPath: 'inset(0px 0px 0px 0px)',
            opacity: 1,
            duration: 0.55,
            ease: 'expo.inOut',
            onComplete: () => {
              gsap.set(drawer, { clearProps: 'clipPath' });
            },
          }
        );

        if (navEls.length > 0) {
          gsap.fromTo(
            navEls,
            { opacity: 0, y: -24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.05,
              delay: 0.22,
              ease: 'power3.out',
            }
          );
        }

        if (navLines.length > 0) {
          gsap.fromTo(
            navLines,
            { scaleX: 0, transformOrigin: '0% 50%' },
            {
              scaleX: 1,
              duration: 0.38,
              stagger: 0.05,
              delay: 0.24,
              ease: 'power2.out',
            }
          );
        }

        if (socialEls.length > 0) {
          gsap.fromTo(
            socialEls,
            { opacity: 0, y: -16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.34,
              stagger: 0.04,
              delay: 0.3,
              ease: 'power2.out',
            }
          );
        }

        if (newsEls.length > 0) {
          gsap.fromTo(
            newsEls,
            { opacity: 0, y: 18, rotation: 0, x: 0 },
            {
              opacity: 1,
              y: 0,
              rotation: 0,
              x: 0,
              duration: 0.42,
              stagger: 0.05,
              delay: 0.55,
              ease: 'power3.out',
            }
          );
        }
      }, overlay);
      activeCtxRef.current = ctx;
    } else if (prevOpenRef.current) {
      prevOpenRef.current = false;

      if (prefersReducedMotion) {
        activeCtxRef.current?.kill();
        setIsRendered(false);
        return;
      }

      activeCtxRef.current?.kill();
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            if (closedBoxRef.current) {
              gsap.set(closedBoxRef.current, { opacity: 1 });
            }
            setIsRendered(false);
          },
        });

        // News tickets tumble/fall toward the bottom-right corner like discarded cards (skip if already thrown)
        if (showNews) {
          newsEls.forEach((el, idx) => {
            const rot = FALL_ROTATIONS[idx % FALL_ROTATIONS.length];
            const dx = FALL_DRIFT_X[idx % FALL_DRIFT_X.length];
            tl.to(
              el,
              {
                y: 280 + idx * 28,
                x: dx,
                rotation: rot,
                opacity: 0,
                duration: 0.52,
                ease: 'power2.in',
              },
              idx * 0.035
            );
          });
        }

        if (navEls.length > 0) {
          tl.to(
            navEls,
            {
              opacity: 0,
              y: -20,
              duration: 0.22,
              stagger: 0.025,
              ease: 'power2.in',
            },
            0
          );
        }

        if (navLines.length > 0) {
          tl.to(
            navLines,
            {
              scaleX: 0,
              duration: 0.2,
              ease: 'power2.in',
            },
            0
          );
        }

        if (socialEls.length > 0) {
          tl.to(
            socialEls,
            {
              opacity: 0,
              y: -12,
              duration: 0.18,
              ease: 'power2.in',
            },
            0
          );
        }

        // Smooth GPU clip-path morph right back into the exact 44x44 top-right button
        const w = drawer.offsetWidth || 440;
        const h = drawer.offsetHeight || window.innerHeight;
        tl.fromTo(
          drawer,
          {
            clipPath: 'inset(0px 0px 0px 0px round 0px)',
            opacity: 1,
          },
          {
            clipPath: `inset(0px 0px ${Math.max(0, h - 44)}px ${Math.max(0, w - 44)}px round 8px)`,
            duration: 0.48,
            ease: 'expo.inOut',
          },
          0.06
        )
          .to(
            drawer,
            {
              opacity: 0,
              duration: 0.16,
              ease: 'power2.out',
            },
            0.4
          )
          .to(
            closedBoxRef.current,
            {
              opacity: 1,
              duration: 0.14,
              ease: 'power2.out',
            },
            0.38
          )
          .to(
            backdrop,
            {
              opacity: 0,
              duration: 0.42,
              ease: 'power2.inOut',
            },
            0.14
          );
      }, overlay);
      activeCtxRef.current = ctx;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isRendered]);

  useEffect(() => {
    return () => {
      activeCtxRef.current?.kill();
    };
  }, []);

  // Play throw-down timeline on "->" and reverse it back up on "<-"
  useEffect(() => {
    if (!isOpen || !isRendered) return;
    if (prevShowNewsRef.current === showNews) return;
    prevShowNewsRef.current = showNews;

    const panel = newsPanelRef.current;
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll('[data-news-item]'));
    if (items.length === 0) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(items, {
        opacity: showNews ? 1 : 0,
        x: 0,
        y: 0,
        rotation: 0,
      });
      return;
    }

    if (!newsThrowTlRef.current) {
      const tl = gsap.timeline({ paused: true });
      items.forEach((el, idx) => {
        const rot = FALL_ROTATIONS[idx % FALL_ROTATIONS.length];
        const dx = FALL_DRIFT_X[idx % FALL_DRIFT_X.length];
        tl.to(
          el,
          {
            y: 280 + idx * 28,
            x: dx,
            rotation: rot,
            opacity: 0,
            duration: 0.5,
            ease: 'power2.in',
          },
          idx * 0.035
        );
      });
      newsThrowTlRef.current = tl;
    }

    if (!showNews) {
      newsThrowTlRef.current.play();
    } else {
      newsThrowTlRef.current.reverse();
    }
  }, [showNews, isOpen, isRendered]);

  // Clear cached throw timeline whenever overlay unmounts or news count changes
  useEffect(() => {
    if (!isRendered) {
      newsThrowTlRef.current?.kill();
      newsThrowTlRef.current = null;
      setShowNews(true);
      prevShowNewsRef.current = true;
    }
  }, [isRendered]);

  useEffect(() => {
    newsThrowTlRef.current?.kill();
    newsThrowTlRef.current = null;
  }, [showAllNews]);

  const visibleNews = showAllNews
    ? newsItems
    : newsItems.slice(0, initialNewsCount);
  const hasMoreNews = !showAllNews && newsItems.length > initialNewsCount;

  return (
    <header
      className={`pointer-events-none fixed inset-0 z-50 p-4 sm:p-6 md:p-8 ${className}`}
    >
      {/* Dimmed Backdrop */}
      {isRendered && (
        <div
          ref={backdropRef}
          onClick={() => setIsOpen(false)}
          className="pointer-events-auto fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        />
      )}

      {/* Shared relative frame so top-right button & drawer share the exact same top:0 right:0 anchor */}
      <div className="relative z-10 flex h-full w-full items-stretch justify-end gap-4">
        {/* Persistent Top-Right Sound Button sits behind the drawer (z-[5] < z-10) so the morph uncovers it naturally */}
        {showSoundToggle && (
          <button
            type="button"
            onClick={() => setSoundMuted((m) => !m)}
            aria-label={
              soundMuted ? 'Enable website sounds' : 'Disable website sounds'
            }
            style={NOTCH_SM_STYLE}
            className={`${isOpen ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'} absolute right-[52px] top-0 z-[5] flex h-11 w-11 cursor-pointer items-center justify-center bg-[#1e1e1e]/85 text-white backdrop-blur-md transition-[background-color,opacity] duration-200 hover:bg-[#1e1e1e]`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {soundMuted ? (
                <path d="M4 12h4l2-4 4 8 2-4h4M3 3l18 18" />
              ) : (
                <path d="M4 12h3l2.5-5 3.5 10 2.5-5H20" />
              )}
            </svg>
          </button>
        )}

        {/* Closed 44x44 dark notched box sits BEHIND the drawer (z-[5] < z-10) and fades in only at the end of close */}
        <div
          ref={closedBoxRef}
          aria-hidden="true"
          style={{ ...NOTCH_SM_STYLE, opacity: defaultOpen ? 0 : 1 }}
          className="pointer-events-none absolute right-0 top-0 z-[5] h-11 w-11 bg-[#1e1e1e]/85 backdrop-blur-md"
        />

        {/* Always-transparent clickable button (z-30) holding only the morphing "=" <-> "X" bars */}
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          className="pointer-events-auto absolute right-0 top-0 z-30 flex h-11 w-11 cursor-pointer items-center justify-center bg-transparent text-white"
        >
          {/* 2-line GSAP morph ("=" <-> "X") */}
          <span
            aria-hidden="true"
            className="relative flex h-4 w-4 items-center justify-center"
          >
            <span
              ref={barTopRef}
              style={{ transform: 'translateY(-3.5px)' }}
              className="absolute h-[1.5px] w-4 bg-white"
            />
            <span
              ref={barBottomRef}
              style={{ transform: 'translateY(3.5px)' }}
              className="absolute h-[1.5px] w-4 bg-white"
            />
          </span>
        </button>

        {/* Open Overlay Content: News Tickets (Left) + Menu Drawer (Right) */}
        {isRendered && (
          <div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label="Primary navigation and news"
            className="pointer-events-none relative z-10 flex h-full w-full items-stretch justify-end gap-4"
          >
            {/* Left: Collapsible News Ticket Stack (kept mounted while open so -> throws & <- reverses) */}
            {newsItems.length > 0 && (
              <div
                ref={newsPanelRef}
                aria-hidden={!showNews}
                className={`hidden h-full w-[clamp(22rem,36vw,35rem)] flex-col gap-3 pr-1 lg:flex ${
                  !showNews
                    ? 'pointer-events-none overflow-visible'
                    : isOpen && showAllNews
                      ? 'pointer-events-auto overflow-y-auto overscroll-contain'
                      : 'pointer-events-auto overflow-visible'
                }`}
              >
                {visibleNews.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    data-news-item="true"
                    style={NOTCH_LG_STYLE}
                    className="group flex shrink-0 justify-between gap-4 bg-[#1e1e1e]/85 p-5 text-white backdrop-blur-lg transition-colors duration-200 ease-out hover:bg-[#1e1e1e]/65"
                  >
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-baseline gap-1.5 text-[15px] font-medium tracking-tight text-white">
                          <span>{item.source}</span>
                          <span aria-hidden="true">→</span>
                          <span>{item.date}</span>
                          <span className="font-serif italic font-normal text-white/75 text-[13px]">
                            ({item.year})
                          </span>
                        </div>
                        <p className="line-clamp-2 text-[12px] leading-snug text-white/65">
                          {item.summary}
                        </p>
                      </div>

                      <span className="text-[11px] text-white/45">
                        {item.tag}
                      </span>
                    </div>

                    <img
                      src={item.imageSrc}
                      alt={item.source}
                      className="h-[74px] w-[74px] sm:h-[82px] sm:w-[82px] shrink-0 rounded-xl object-cover"
                    />
                  </a>
                ))}

                {hasMoreNews && (
                  <button
                    type="button"
                    data-news-item="true"
                    onClick={() => setShowAllNews(true)}
                    className="flex h-[52px] w-full shrink-0 cursor-pointer items-center justify-between rounded-2xl bg-white px-5 text-[15px] font-normal text-[#141414] transition-colors duration-200 hover:bg-white/90"
                  >
                    <span>More News</span>
                    <span aria-hidden="true" className="text-lg">
                      →
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Right: Primary Navigation Drawer — morphs directly from/to 44x44 */}
            <div
              ref={drawerRef}
              style={NOTCH_LG_STYLE}
              className="pointer-events-auto relative flex h-full w-full max-w-[440px] flex-col justify-between overflow-hidden bg-[#1e1e1e]/85 px-6 py-4 text-white backdrop-blur-lg sm:px-10 sm:py-5"
            >
              {/* Top-Left News Toggle (Top-Right is occupied by the persistent 44x44 button at top-0 right-0) */}
              <div className="flex h-11 items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowNews((s) => !s)}
                  aria-label={showNews ? 'Hide news panel' : 'Show news panel'}
                  title={showNews ? 'Hide news panel' : 'Show news panel'}
                  className="hidden h-9 w-9 cursor-pointer items-center justify-center text-white/75 transition-colors hover:text-white lg:flex"
                >
                  <span aria-hidden="true" className="text-base">
                    {showNews ? '→' : '←'}
                  </span>
                </button>
                <div className="h-9 w-9" />
              </div>

              {/* Navigation Links */}
              <nav aria-label="Main navigation" className="my-auto py-8">
                <ul className="flex flex-col">
                  {navItems.map((item) => {
                    const isActive = item.label === currentActive;
                    return (
                      <li key={item.label} className="relative">
                        <a
                          href={item.href}
                          data-nav-item="true"
                          onClick={(e) => {
                            setCurrentActive(item.label);
                            onNavigate?.(item);
                            if (item.href.startsWith('#')) {
                              e.preventDefault();
                            }
                          }}
                          className={`group flex items-center justify-between py-4 text-4xl font-normal tracking-tight transition-colors duration-200 ease-out sm:text-5xl md:text-[3.5rem] ${
                            isActive
                              ? 'text-white'
                              : 'text-[#5b5b5b] hover:text-white'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span
                            aria-hidden="true"
                            className="text-lg font-light transition-transform duration-200 group-hover:translate-x-1"
                          >
                            {isActive ? '↘' : '→'}
                          </span>
                        </a>
                        <div
                          data-nav-line="true"
                          className="h-px w-full bg-white/10"
                        />
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Bottom Media / Social Links */}
              <div className="pb-2">
                <p
                  data-social-item="true"
                  className="mb-3 text-xs tracking-wide text-[#b9b9b9]"
                >
                  Media
                </p>
                <ul className="flex flex-col gap-1.5">
                  {socialLinks.map((social) => (
                    <li key={social.label} data-social-item="true">
                      <a
                        href={social.href}
                        onClick={(e) => {
                          if (social.href.startsWith('#')) e.preventDefault();
                        }}
                        className="inline-block text-sm tracking-tight text-white/90 transition-opacity hover:opacity-65"
                      >
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
