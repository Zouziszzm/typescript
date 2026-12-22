import React from 'react';
import type { CaseStudyItem, CaseStudyRevealConfig } from './types';

interface CaseDetailViewProps {
  selectedCase: CaseStudyItem;
  config: CaseStudyRevealConfig;
  hasScrolledBrief: boolean;
  heroLeftRef: React.RefObject<HTMLDivElement | null>;
  heroImgFrameRef: React.RefObject<HTMLDivElement | null>;
  heroImgElRef: React.RefObject<HTMLImageElement | null>;
  descSectionRef: React.RefObject<HTMLDivElement | null>;
  descTextRef: React.RefObject<HTMLParagraphElement | null>;
}

export function CaseDetailView({
  selectedCase,
  config,
  hasScrolledBrief,
  heroLeftRef,
  heroImgFrameRef,
  heroImgElRef,
  descSectionRef,
  descTextRef,
}: CaseDetailViewProps) {
  return (
    <article className="px-4 pt-2 pb-28 lg:px-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-14 lg:gap-2">
        {/* .left (columns 1–8): Sticky at bottom-left while .right scrolls */}
        <div
          ref={heroLeftRef}
          className="flex flex-col justify-end pb-4 lg:sticky lg:top-20 lg:col-span-8 lg:h-[calc(100vh-5.5rem)] lg:pb-0"
        >
          <h1
            data-hero-reveal
            className="max-w-[14ch] text-[clamp(2.8rem,6.2vw,5.6rem)] leading-[1.08] font-normal tracking-[-0.04em] lowercase"
          >
            {selectedCase.title}
          </h1>

          <div className="grid grid-cols-2 gap-2 pt-9 pb-4 text-[11px] leading-[1.18] tracking-[0.03em] uppercase">
            <div data-hero-reveal className="flex flex-col gap-0.5">
              <span>{selectedCase.client}</span>
              <span style={{ color: config.mutedColor }}>{selectedCase.year}</span>
            </div>

            <div data-hero-reveal className="flex flex-col gap-0.5">
              <span>{selectedCase.category}</span>
              <span style={{ color: config.mutedColor }}>
                {selectedCase.tags.join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* .right (columns 9–14): Hero image-wrapper + .desc__text directly below */}
        <div className="pb-4 lg:col-span-6">
          <div className="flex items-end pb-4 lg:h-[calc(100vh-4.5rem)]">
            <div
              ref={heroImgFrameRef}
              className="relative aspect-[396/496] w-full overflow-hidden lg:aspect-auto lg:h-full"
              style={{ backgroundColor: config.borderColor }}
            >
              <img
                ref={heroImgElRef}
                src={selectedCase.image}
                alt={selectedCase.imageAlt}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div
            className={`flex items-center gap-2 pt-2 text-[10px] tracking-[0.08em] uppercase transition-opacity duration-500 ${
              hasScrolledBrief ? 'opacity-0' : 'opacity-65'
            }`}
            style={{ color: config.mutedColor }}
          >
            <span>Scroll</span>
            <span aria-hidden="true">↓</span>
          </div>

          <div ref={descSectionRef} className="pt-14 pb-16 lg:pt-16">
            <p
              ref={descTextRef}
              className="text-[clamp(1.5rem,2.78vw,2.5rem)] leading-[1.22] font-normal tracking-[-0.04em]"
            >
              {selectedCase.description}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
