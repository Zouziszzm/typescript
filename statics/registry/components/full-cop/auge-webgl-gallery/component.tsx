'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  DEFAULT_AUGE_GALLERY_ITEMS,
  DEFAULT_FOOTER_META,
  DEFAULT_STUDIO_BIO,
  DEFAULT_STUDIO_HEADING,
  DEFAULT_STUDIO_WORDMARK,
} from './parts/data';
import { scrambleTextElement } from './parts/text-animations';
import type { AugeWebglGalleryProps } from './parts/types';
import { STRIP_GROUPS, useCarouselController } from './parts/use-carousel-controller';

export default function AugeWebglGallery({
  items = DEFAULT_AUGE_GALLERY_ITEMS,
  wordmark = DEFAULT_STUDIO_WORDMARK,
  studioHeading = DEFAULT_STUDIO_HEADING,
  studioBio = DEFAULT_STUDIO_BIO,
  footerMeta = DEFAULT_FOOTER_META,
  autoDrift = true,
  hoverDistortion = true,
  showBackButton = true,
  backButtonLabel = 'Back',
  onBackClick,
  className = '',
}: AugeWebglGalleryProps) {
  const headingRef = useRef<HTMLSpanElement | null>(null);
  const wordmarkRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bioWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const totalCards = STRIP_GROUPS * items.length;

  const {
    webglReady,
    stageRef,
    trackRef,
    canvasRef,
    cardRefs,
    clipRefs,
    mediaWrapRefs,
    imageRefs,
    titleLineRefs,
    categoryRefs,
  } = useCarouselController({ items, autoDrift, hoverDistortion });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letters = wordmarkRefs.current.filter(Boolean) as HTMLSpanElement[];
    const bioWords = bioWordRefs.current.filter(Boolean) as HTMLSpanElement[];
    const headingEl = headingRef.current;

    if (prefersReducedMotion) {
      gsap.set(letters, { yPercent: 0, opacity: 1 });
      gsap.set(bioWords, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      if (letters.length > 0) {
        gsap.fromTo(
          letters,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, stagger: 0.045, ease: 'expo.out', delay: 0.1 }
        );
      }
      if (bioWords.length > 0) {
        gsap.fromTo(
          bioWords,
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.018, ease: 'expo.out', delay: 0.22 }
        );
      }
    });

    const cancelScramble = headingEl
      ? scrambleTextElement(headingEl, studioHeading, 0.75, 0.15)
      : undefined;

    return () => {
      ctx.revert();
      cancelScramble?.();
    };
  }, [studioHeading, studioBio, wordmark]);

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      ref={stageRef}
      aria-label="Interactive WebGL Studio Home"
      className={`relative flex h-screen w-full touch-none flex-col overflow-hidden bg-[#f5f2eb] text-[#141414] select-none ${className}`}
    >
      {showBackButton && (
        <button
          type="button"
          data-back-button="true"
          onClick={handleBackClick}
          className="absolute top-5 right-6 z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#141414]/20 bg-[#fbf9f5]/90 px-4 py-2 font-mono text-xs tracking-widest text-[#141414] uppercase shadow-sm backdrop-blur-md transition-all hover:border-[#141414] hover:bg-[#141414] hover:text-[#fbf9f5] sm:right-10"
        >
          <span aria-hidden="true">↑</span>
          <span>{backButtonLabel}</span>
        </button>
      )}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      <div ref={trackRef} className="relative z-30 h-[60%] w-full">
        <div className="relative z-30 h-full w-full">
          {Array.from({ length: totalCards }, (_, index) => {
            const item = items[index % items.length];
            return (
              <div
                key={`${item.id}-${index}`}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className="pointer-events-none absolute top-0 left-0 flex h-full flex-col items-start"
              >
                <div
                  ref={(el) => {
                    clipRefs.current[index] = el;
                  }}
                  data-card-clip={index}
                  className="pointer-events-auto relative w-full shrink-0 cursor-grab overflow-hidden active:cursor-grabbing"
                >
                  <div
                    ref={(el) => {
                      mediaWrapRefs.current[index] = el;
                    }}
                    className="pointer-events-none absolute -inset-x-[15%]"
                  >
                    <img
                      ref={(el) => {
                        imageRefs.current[index] = el;
                      }}
                      src={item.imageUrl}
                      alt={item.imageAlt ?? item.titleLines.join(' ')}
                      loading="eager"
                      crossOrigin="anonymous"
                      draggable={false}
                      className={`h-full w-full object-cover transition-opacity duration-300 ${
                        webglReady ? 'opacity-0' : 'opacity-100'
                      }`}
                    />
                  </div>
                </div>

                <div className="pointer-events-none w-full pl-2 sm:pl-3">
                  <div className="mt-3">
                    <h3 className="flex flex-col text-xl leading-[0.85] font-semibold tracking-tight text-[#141414] uppercase sm:text-2xl lg:text-[28px]">
                      {item.titleLines.map((line, lineIdx) => (
                        <div key={lineIdx} className="-mt-[0.18em] -mb-[0.06em] overflow-hidden">
                          <span
                            ref={(el) => {
                              if (!titleLineRefs.current[index]) titleLineRefs.current[index] = [];
                              titleLineRefs.current[index][lineIdx] = el;
                            }}
                            data-gl-text="true"
                            data-gl-color="#141414"
                            className={`block pt-[0.18em] pb-[0.06em] whitespace-nowrap ${
                              webglReady ? 'text-transparent' : ''
                            }`}
                          >
                            {line}
                          </span>
                        </div>
                      ))}
                    </h3>
                    <div className="mt-1 overflow-hidden">
                      <span
                        ref={(el) => {
                          categoryRefs.current[index] = el;
                        }}
                        data-gl-text="true"
                        data-gl-color="#73706b"
                        className={`block font-mono text-[11px] tracking-[0.14em] uppercase whitespace-nowrap ${
                          webglReady ? 'text-transparent' : 'text-[#73706b]'
                        }`}
                      >
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 h-[40%] w-full px-4 pb-12 sm:px-6 lg:px-8 lg:pb-14">
        <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
          <div className="hidden h-full items-end lg:col-span-6 lg:flex">
            <div className="overflow-hidden">
              <span
                role="img"
                aria-label={wordmark}
                className={`block pt-[0.08em] pb-[0.12em] text-[clamp(72px,10.5vw,164px)] leading-[0.82] font-bold tracking-[-0.04em] uppercase whitespace-nowrap ${
                  webglReady ? 'text-transparent' : 'text-[#141414]'
                }`}
              >
                {wordmark.split('').map((char, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      wordmarkRefs.current[idx] = el;
                    }}
                    data-gl-text="true"
                    data-gl-color="#141414"
                    className="inline-block whitespace-pre"
                  >
                    {char}
                  </span>
                ))}
              </span>
            </div>
          </div>

          <div className="flex h-full flex-col justify-end gap-3 lg:col-span-4 lg:col-start-8 lg:gap-5">
            <h2
              className={`font-mono text-xs tracking-[0.16em] uppercase sm:text-sm ${
                webglReady ? 'text-transparent' : 'text-[#141414]'
              }`}
            >
              <span ref={headingRef} data-gl-text="true" data-gl-color="#141414">
                {studioHeading}
              </span>
            </h2>
            <p
              className={`max-w-md text-base leading-tight font-normal tracking-tight sm:text-lg lg:text-[21px] ${
                webglReady ? 'text-transparent' : 'text-[#141414]'
              }`}
            >
              {studioBio.split(' ').map((word, idx) => (
                <span key={idx} className="mr-[0.26em] inline-block overflow-hidden align-bottom">
                  <span
                    ref={(el) => {
                      bioWordRefs.current[idx] = el;
                    }}
                    data-gl-text="true"
                    data-gl-color="#141414"
                    className="inline-block"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`pointer-events-none absolute bottom-4 left-4 z-30 font-mono text-[10px] tracking-[0.14em] uppercase sm:left-6 lg:left-8 ${
          webglReady ? 'text-transparent' : 'text-[#73706b]'
        }`}
      >
        <span data-gl-text="true" data-gl-color="#73706b">
          {footerMeta}
        </span>
      </div>
    </section>
  );
}
