'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BuildGraphic, I_STEM_SLOT } from './parts/build-graphic';
import type { BuildContactFooterProps } from './parts/types';

gsap.registerPlugin(ScrollTrigger);

function findScrollableAncestor(el: HTMLElement | null): HTMLElement | Window {
  let current = el?.parentElement ?? null;
  while (current && current !== document.body && current !== document.documentElement) {
    const style = window.getComputedStyle(current);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      current.scrollHeight > current.clientHeight + 2
    ) {
      return current;
    }
    current = current.parentElement;
  }
  return window;
}

export default function BuildContactFooter({
  eyebrowLeft = 'Contact',
  eyebrowRight = '2026',
  ctaLabel = 'CONTACT US',
  ctaHref = '#contact',
  onCtaClick,
  backgroundColor = '#f4f4f2',
  foregroundColor = '#434343',
  className = '',
}: BuildContactFooterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const stemRef = useRef<HTMLAnchorElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const triggerEl = triggerRef.current;
    const stem = stemRef.current;
    const label = labelRef.current;
    if (!section || !triggerEl || !stem || !label) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(stem, {
        xPercent: -5,
        yPercent: 142,
        rotation: 90,
        scale: 0.86,
      });
      gsap.set(label, { opacity: 1 });
      setIsInteractive(true);
      return;
    }

    const scroller = findScrollableAncestor(section);

    const ctx = gsap.context(() => {
      const echoEls = Array.from(
        section.querySelectorAll<SVGElement>('[data-echo-step]')
      );

      // Start collapsed behind the front "BUILD" wordmark (solid color, hidden only at rest)
      echoEls.forEach((el) => {
        const cx = Number(el.getAttribute('data-collapse-x') ?? 0);
        const cy = Number(el.getAttribute('data-collapse-y') ?? 0);
        gsap.set(el, {
          x: cx,
          y: cy,
          opacity: 0,
        });
      });

      gsap.set(stem, {
        xPercent: 0,
        yPercent: 0,
        rotation: 0,
        scale: 1,
        transformOrigin: '50% 50%',
      });
      gsap.set(label, { opacity: 0 });

      const isNearTop = triggerEl.offsetTop < window.innerHeight * 0.4;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          scroller: scroller === window ? undefined : scroller,
          start: isNearTop ? 'top top' : 'top 70%',
          end: 'bottom 88%',
          scrub: 0.6,
          onUpdate: (self) => {
            setIsInteractive(self.progress >= 0.72);
          },
        },
      });

      // Phase 1: Snap echo layers to full solid ink immediately as scroll begins,
      // and fan all 5 layers outward in unison so spacing stays uniform at every frame
      tl.to(
        echoEls,
        {
          opacity: 1,
          duration: 0.04,
          ease: 'none',
        },
        0
      ).to(
        echoEls,
        {
          x: 0,
          y: 0,
          ease: 'power2.out',
          duration: 0.44,
        },
        0
      );

      // Phase 2: Detach "I", drop down, rotate 90deg, and reveal "CONTACT US"
      tl.to(
        stem,
        {
          xPercent: -5,
          yPercent: 142,
          rotation: 90,
          scale: 0.86,
          ease: 'power2.inOut',
          duration: 0.55,
        },
        0.42
      ).to(
        label,
        {
          opacity: 1,
          ease: 'power2.out',
          duration: 0.25,
        },
        0.72
      );
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{ backgroundColor, color: foregroundColor }}
      className={`relative w-full select-none ${className}`}
    >
      <div
        ref={triggerRef}
        className="mx-auto flex min-h-[130vh] w-full flex-col justify-start px-5 pt-8 pb-24 sm:px-8 md:px-10 md:pt-10"
      >
        {/* Top Eyebrow Row */}
        <header className="w-full">
          <div className="flex items-baseline justify-between pb-3 text-[13px] sm:text-sm font-normal tracking-tight">
            <span>{eyebrowLeft}</span>
            <span className="tracking-[-0.06em]">{eyebrowRight}</span>
          </div>
          <div
            className="h-px w-full opacity-20"
            style={{ backgroundColor: foregroundColor }}
          />
        </header>

        {/* Giant Stacked-Perspective "BUILD" Graphic + Morphing "I" CTA */}
        <div className="relative mt-6 sm:mt-8 w-full">
          <BuildGraphic
            foregroundColor={foregroundColor}
            backgroundColor={backgroundColor}
            className="block h-auto w-full"
          />

          {/* Interactive "I" Stem -> "CONTACT US" Button */}
          <a
            ref={stemRef}
            href={ctaHref}
            onClick={(e) => {
              if (!isInteractive) {
                e.preventDefault();
                return;
              }
              onCtaClick?.(e);
            }}
            aria-label={ctaLabel}
            tabIndex={isInteractive ? 0 : -1}
            style={{
              left: `${I_STEM_SLOT.leftPct}%`,
              top: `${I_STEM_SLOT.topPct}%`,
              width: `${I_STEM_SLOT.widthPct}%`,
              height: `${I_STEM_SLOT.heightPct}%`,
              backgroundColor: foregroundColor,
              pointerEvents: isInteractive ? 'auto' : 'none',
            }}
            className="group absolute z-20 flex items-center justify-center text-white transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#434343]"
          >
            <span
              ref={labelRef}
              className="inline-block -rotate-90 whitespace-nowrap text-[clamp(10px,1.25vw,18px)] font-normal uppercase tracking-[0.06em] opacity-0 transition-transform duration-300 group-hover:scale-[1.03]"
            >
              {ctaLabel}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
