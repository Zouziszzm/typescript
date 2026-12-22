'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { DEFAULT_CURTAIN_CONFIG, DEFAULT_CURTAIN_ITEMS } from './parts/data';
import type {
  CurtainHoverRevealConfig,
  CurtainHoverRevealProps,
  RevealClipDirection,
} from './parts/types';

function getHiddenClipPath(direction: RevealClipDirection): string {
  switch (direction) {
    case 'top-down':
      return 'inset(0 0 100% 0)';
    case 'left-right':
      return 'inset(0 100% 0 0)';
    case 'center-split':
      return 'inset(50% 0 50% 0)';
    case 'bottom-up':
    default:
      return 'inset(100% 0 0 0)';
  }
}

function SkewStripeClipPath({
  clipId,
  hovered,
  stripes,
  skew,
  duration,
}: {
  clipId: string;
  hovered: boolean;
  stripes: number;
  skew: number;
  duration: number;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Overscan horizontally so skewed edges never clip corners
  const totalCols = stripes + 4;
  const stripeW = 1 / stripes;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const rects = Array.from(svg.querySelectorAll<SVGRectElement>('rect'));
    if (rects.length === 0) return;

    tlRef.current?.kill();
    rects.forEach((rect, idx) => {
      rect.setAttribute('y', idx % 2 === 0 ? '-1.1' : '1.1');
    });

    const tl = gsap.timeline({ paused: true });
    tl.to(rects, {
      attr: { y: 0 },
      duration,
      stagger: { each: 0.045, from: 'start' },
      ease: 'power2.inOut',
    });

    tlRef.current = tl;
    if (hovered) {
      tl.progress(1);
    }

    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, [stripes, skew, duration]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (hovered) {
      tl.play();
    } else {
      tl.reverse();
    }
  }, [hovered]);

  return (
    <svg ref={svgRef} width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          {Array.from({ length: totalCols }).map((_, idx) => {
            const colIndex = idx - 2;
            return (
              <rect
                key={idx}
                x={colIndex * stripeW}
                width={stripeW + 0.005}
                y={idx % 2 === 0 ? -1.1 : 1.1}
                height="1.05"
                shapeRendering="crispEdges"
                transform={`skewX(${skew})`}
              />
            );
          })}
        </clipPath>
      </defs>
    </svg>
  );
}

export default function CurtainHoverReveal({
  items = DEFAULT_CURTAIN_ITEMS,
  config: configOverrides,
  replayKey = 0,
  className = '',
}: CurtainHoverRevealProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const config: CurtainHoverRevealConfig = {
    ...DEFAULT_CURTAIN_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_CURTAIN_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    theme,
    variant,
    clipDirection,
    stripes,
    skew,
    curtainDuration,
    curtainStagger,
    hoverScale,
    hoverDuration,
    showSecondaryClip,
  } = config;

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const curtains = gsap.utils.toArray<HTMLElement>('[data-curtain-mask]', root);
      const images = gsap.utils.toArray<HTMLElement>('[data-curtain-image]', root);

      gsap.set(curtains, { yPercent: 0 });
      gsap.set(images, { scale: 1.08 });

      gsap.to(curtains, {
        yPercent: 101,
        duration: curtainDuration,
        stagger: curtainStagger,
        ease: 'expo.out',
        overwrite: true,
      });

      gsap.to(images, {
        scale: 1,
        duration: curtainDuration * 1.05,
        stagger: curtainStagger,
        ease: 'expo.out',
        overwrite: true,
      });
    }, root);

    return () => ctx.revert();
  }, [replayKey, curtainDuration, curtainStagger, items.length]);

  const hiddenClip = getHiddenClipPath(clipDirection);

  return (
    <div
      ref={containerRef}
      className={`w-full transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.ink,
      }}
    >
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3 sm:gap-4 sm:p-6">
        {items.map((item, idx) => {
          const isHovered = hoveredId === item.id;
          const clipId = `skew-stripe-clip-${uid}-${idx}`;

          return (
            <article
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              tabIndex={0}
              className="group relative flex flex-col cursor-pointer outline-none"
            >
              {/* Top Meta Row */}
              <div
                className="mb-2.5 flex items-center justify-between border-b pb-2 font-mono text-[11px] uppercase tracking-[0.06em]"
                style={{ borderColor: theme.border, color: theme.muted }}
              >
                <span>{item.index}</span>
                <span>{item.category}</span>
                <span>{item.year}</span>
              </div>

              {/* Primary Image Frame with Curtain Wipe + Hover Shape/Scale Reveal */}
              <div
                className="relative aspect-[4/5] w-full overflow-hidden"
                style={{ backgroundColor: theme.border }}
              >
                {/* Base Photograph */}
                <img
                  data-curtain-image
                  src={item.imageUrl}
                  alt={item.alt}
                  className="h-full w-full object-cover will-change-transform"
                  style={{
                    transform: isHovered ? `scale(${hoverScale})` : 'scale(1)',
                    transition: `transform ${hoverDuration}s cubic-bezier(0.455, 0.03, 0.515, 0.955)`,
                  }}
                />

                {/* Variant 1: Skewed Diagonal Stripe Shape Reveal on Hover */}
                {variant === 'skew-stripes' && (
                  <>
                    <SkewStripeClipPath
                      clipId={clipId}
                      hovered={isHovered}
                      stripes={stripes}
                      skew={skew}
                      duration={hoverDuration}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      style={{ clipPath: `url(#${clipId})` }}
                    >
                      <img
                        src={item.detailUrl}
                        alt=""
                        className="h-full w-full object-cover will-change-transform"
                        style={{
                          transform: isHovered ? 'scale(1)' : 'scale(1.06)',
                          transition: `transform ${hoverDuration * 1.15}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
                        }}
                      />
                    </div>
                  </>
                )}

                {/* Subtle Dark Scrim on Hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: 'rgba(12, 12, 12, 0.18)',
                    opacity: isHovered ? 1 : 0,
                    transition: `opacity ${hoverDuration}s cubic-bezier(0.455, 0.03, 0.515, 0.955)`,
                  }}
                />

                {/* Variant 2: Secondary Clip-Path Inset Detail Frame on Hover */}
                {variant === 'curtain-inset' && showSecondaryClip && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 w-[44%] aspect-[4/3] overflow-hidden border shadow-lg"
                    style={{
                      borderColor: 'rgba(255,255,255,0.28)',
                      clipPath: isHovered ? 'inset(0 0 0 0)' : hiddenClip,
                      transition: `clip-path ${Math.max(0.2, hoverDuration * 0.9)}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
                    }}
                  >
                    <img
                      src={item.detailUrl}
                      alt=""
                      className="h-full w-full object-cover"
                      style={{
                        transform: isHovered ? 'scale(1)' : 'scale(1.08)',
                        transition: `transform ${hoverDuration * 1.1}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
                      }}
                    />
                  </div>
                )}

                {/* Corner Index Tag Revealed via Clip-Path */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white"
                  style={{
                    backgroundColor: theme.accent,
                    clipPath: isHovered ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
                    transition: `clip-path ${Math.max(0.2, hoverDuration * 0.85)}s cubic-bezier(0.16, 1, 0.3, 1)`,
                  }}
                >
                  VIEW STUDY
                </div>

                {/* Entrance Curtain Wipe Mask */}
                <span
                  data-curtain-mask
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 block will-change-transform"
                  style={{ backgroundColor: theme.curtainColor }}
                />
              </div>

              {/* Dual-Layer Rolling Hover Caption */}
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="relative h-6 flex-1 overflow-hidden">
                  <div
                    className="flex h-6 items-center text-base font-medium tracking-tight"
                    style={{
                      transform: isHovered ? 'translateY(-100%)' : 'translateY(0)',
                      transition:
                        'transform 0.28s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    aria-hidden="true"
                    className="flex h-6 items-center text-base font-medium tracking-tight"
                    style={{
                      color: theme.accent,
                      transform: isHovered ? 'translateY(-100%)' : 'translateY(0)',
                      transition:
                        'transform 0.28s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
                    }}
                  >
                    {item.title} →
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
