import React from 'react';
import type { CaseStudyItem, CaseStudyRevealConfig } from './types';

interface GalleryViewProps {
  cases: CaseStudyItem[];
  config: CaseStudyRevealConfig;
  fullPage: boolean;
  trackRef: React.RefObject<HTMLDivElement | null>;
  cardRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  cardWrapperRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  cardImgRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  onSelectCase: (item: CaseStudyItem, slotKey: string) => void;
}

export function GalleryView({
  cases,
  config,
  fullPage,
  trackRef,
  cardRefs,
  cardWrapperRefs,
  cardImgRefs,
  onSelectCase,
}: GalleryViewProps) {
  const slots = React.useMemo(
    () =>
      [0, 1].flatMap((copyIdx) =>
        cases.map((item) => ({ item, slotKey: `${item.id}__${copyIdx}` }))
      ),
    [cases]
  );

  return (
    <section
      aria-label="Case studies gallery"
      className={`flex flex-col justify-end overflow-x-clip overflow-y-visible px-4 pt-0 pb-3 lg:px-6 ${
        fullPage ? 'min-h-[calc(100vh-3.25rem)] pb-5' : 'min-h-[calc(100vh-24.5rem)]'
      }`}
    >
      <div
        ref={trackRef}
        className="relative h-[320px] w-full cursor-grab active:cursor-grabbing sm:h-[350px] lg:h-[370px]"
      >
        {slots.map(({ item, slotKey }, idx) => (
          <button
            key={slotKey}
            data-case-card
            data-slot-key={slotKey}
            ref={(el) => {
              cardRefs.current[slotKey] = el;
            }}
            type="button"
            onClick={() => onSelectCase(item, slotKey)}
            style={{ zIndex: slots.length - idx }}
            className="group absolute bottom-0 left-0 flex w-[56%] origin-bottom flex-col text-left will-change-transform focus:outline-none sm:w-[27%] lg:w-[calc(18.5%-0.5rem)]"
          >
            <div
              ref={(el) => {
                cardWrapperRefs.current[slotKey] = el;
              }}
              className="flex w-full origin-center flex-col will-change-transform"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2 overflow-hidden text-[11px] font-normal tracking-[0.04em] uppercase lg:mb-4">
                <div className="case-card-name relative h-[1.15em] overflow-hidden">
                  <span className="block transition-transform duration-500 ease-[cubic-bezier(0.496,0.004,0,1)] group-hover:-translate-y-full">
                    {item.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute top-full left-0 block transition-transform duration-500 ease-[cubic-bezier(0.496,0.004,0,1)] group-hover:-translate-y-full"
                  >
                    {item.title}
                  </span>
                </div>
              </div>

              <div
                ref={(el) => {
                  cardImgRefs.current[slotKey] = el;
                }}
                className="case-img-box relative aspect-[396/496] w-full overflow-hidden"
                style={{ backgroundColor: config.borderColor }}
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  draggable={false}
                  className="case-img-inner h-full w-full scale-[1.15] object-cover transition-transform duration-700 ease-[cubic-bezier(0.496,0.004,0,1)] group-hover:scale-[1.06]"
                />
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
