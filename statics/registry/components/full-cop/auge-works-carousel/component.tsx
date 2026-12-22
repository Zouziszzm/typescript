'use client';

import React, { Fragment } from 'react';
import { DEFAULT_AUGE_WORKS_ITEMS } from './parts/data';
import type { AugeWorksCarouselProps } from './parts/types';
import {
  HERO_SLOT_COUNT,
  WORKS_STRIP_GROUPS,
  useWorksController,
} from './parts/use-works-controller';

export default function AugeWorksCarousel({
  items = DEFAULT_AUGE_WORKS_ITEMS,
  viewProjectLabel = 'View Project',
  autoAdvance = true,
  hoverDistortion = true,
  curtainWipe = true,
  onProjectClick,
  className = '',
}: AugeWorksCarouselProps) {
  const count = items.length;
  const totalRows = WORKS_STRIP_GROUPS * count;

  const {
    webglReady,
    stageRef,
    canvasRef,
    curtainDarkRef,
    curtainLightRef,
    heroSlotRefs,
    heroCounterScaleRefs,
    heroZoomWrapRefs,
    heroCoverRefs,
    heroImageRefs,
    rowHitRefs,
    rowThumbRefs,
    rowThumbImageRefs,
    rowIndexRefs,
    rowTitleWrapRefs,
    rowTitleLineRefs,
    rowCategoryWrapRefs,
    rowCategoryTextRefs,
  } = useWorksController({
    items,
    autoAdvance,
    hoverDistortion,
    curtainWipe,
    onProjectClick,
  });

  return (
    <section
      ref={stageRef}
      aria-label="Interactive WebGL Works Index"
      className={`relative h-screen w-full touch-none overflow-hidden bg-[#f5f2eb] select-none ${className}`}
    >
      {/* Full-screen WebGL2 warped surface */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* DOM Layer (interactive hit targets + reduced-motion/no-WebGL fallback) */}
      <div
        className={`relative isolate h-full w-full overflow-hidden ${
          webglReady ? 'z-20 opacity-0' : 'z-20 opacity-100'
        }`}
      >
        {/* Alternating dark / light curtain backgrounds */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div
            ref={curtainDarkRef}
            className="absolute inset-x-0 -top-[2px] bottom-0 hidden bg-[#141414] lg:block"
            style={{ transform: 'scaleY(0)', transformOrigin: 'bottom' }}
          />
          <div
            ref={curtainLightRef}
            className="absolute inset-x-0 -top-[2px] bottom-0 hidden bg-[#f5f2eb] lg:block"
            style={{ transform: 'scaleY(1)', transformOrigin: 'bottom' }}
          />
        </div>

        {/* 2-slot center hero media reveal stack */}
        <div className="pointer-events-none absolute top-0 left-0 z-0">
          {Array.from({ length: HERO_SLOT_COUNT }, (_, slot) => (
            <div
              key={slot}
              ref={(el) => {
                heroSlotRefs.current[slot] = el;
              }}
              data-hover-target="media"
              aria-label={viewProjectLabel}
              className="pointer-events-auto absolute top-0 left-0 cursor-pointer overflow-hidden"
              style={{ transform: 'scaleY(0)' }}
            >
              <div
                ref={(el) => {
                  heroCounterScaleRefs.current[slot] = el;
                }}
                className="h-full w-full"
              >
                <div
                  ref={(el) => {
                    heroZoomWrapRefs.current[slot] = el;
                  }}
                  className="relative h-full w-full"
                >
                  <img
                    ref={(el) => {
                      heroImageRefs.current[slot] = el;
                    }}
                    alt=""
                    crossOrigin="anonymous"
                    className="h-full w-full object-cover"
                  />
                  <div
                    ref={(el) => {
                      heroCoverRefs.current[slot] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black"
                    style={{ visibility: 'hidden', opacity: 0 }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Wrapped project rows */}
        {Array.from({ length: totalRows }, (_, rowIdx) => {
          const item = items[rowIdx % count];
          const displayNum = (rowIdx % count) + 1;
          const key = `${Math.floor(rowIdx / count)}-${item.id}`;

          return (
            <Fragment key={key}>
              {/* Full-width row hit target */}
              <div
                ref={(el) => {
                  rowHitRefs.current[rowIdx] = el;
                }}
                data-display-index={rowIdx}
                aria-hidden="true"
                className="absolute inset-x-0 top-0 -z-[1] hidden cursor-pointer lg:block"
              />

              {/* Left curved thumbnail */}
              <div
                ref={(el) => {
                  rowThumbRefs.current[rowIdx] = el;
                }}
                data-display-index={rowIdx}
                className="absolute top-0 left-0 isolate z-0 hidden cursor-pointer overflow-hidden lg:block"
              >
                <img
                  ref={(el) => {
                    rowThumbImageRefs.current[rowIdx] = el;
                  }}
                  src={item.imageUrl}
                  alt={item.imageAlt ?? item.titleLines.join(' ')}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Project index (001) */}
              <div
                ref={(el) => {
                  rowIndexRefs.current[rowIdx] = el;
                }}
                data-display-index={rowIdx}
                className="absolute top-0 left-0 z-[3] cursor-pointer text-left font-mono text-xs leading-none tracking-[0.06em] text-white mix-blend-difference lg:z-0 lg:text-right"
              >
                ({String(displayNum).padStart(3, '0')})
              </div>

              {/* Project multi-line title */}
              <div
                ref={(el) => {
                  rowTitleWrapRefs.current[rowIdx] = el;
                }}
                data-display-index={rowIdx}
                className="absolute top-0 right-0 left-auto z-[3] cursor-pointer text-right leading-none whitespace-nowrap text-white mix-blend-difference lg:right-auto lg:left-0 lg:z-0 lg:text-left"
              >
                <h3 className="font-sans font-extrabold tracking-[-0.03em] uppercase leading-[0.85]">
                  {item.titleLines.map((line, lIdx) => (
                    <span
                      key={lIdx}
                      ref={(el) => {
                        if (!rowTitleLineRefs.current[rowIdx]) {
                          rowTitleLineRefs.current[rowIdx] = [];
                        }
                        rowTitleLineRefs.current[rowIdx][lIdx] = el;
                      }}
                      className="block"
                    >
                      {line}
                    </span>
                  ))}
                </h3>
              </div>

              {/* Active project category reveal */}
              <div
                ref={(el) => {
                  rowCategoryWrapRefs.current[rowIdx] = el;
                }}
                data-display-index={rowIdx}
                className="absolute top-0 right-0 left-auto z-[3] overflow-hidden text-left font-mono text-xs tracking-[0.14em] whitespace-nowrap text-white uppercase opacity-0 mix-blend-difference lg:right-auto lg:left-0 lg:z-0"
              >
                <span
                  ref={(el) => {
                    rowCategoryTextRefs.current[rowIdx] = el;
                  }}
                  className="block"
                >
                  {item.category}
                </span>
              </div>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
