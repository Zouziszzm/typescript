'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PINNED_GALLERY_IMAGES } from './parts/data';
import { GalleryImage } from './parts/gallery-image';
import type { PinnedGalleryVariant, PinnedSplitGalleryProps } from './parts/types';

export default function PinnedSplitGallery({
  title = 'Pinned Split Gallery',
  description = 'A space where visual directions, interactions, and varied-aspect studies live side by side with a pinned index and description.',
  images = PINNED_GALLERY_IMAGES,
  variant: initialVariant = 'masonry',
  showVariantToggle = true,
  className = '',
}: PinnedSplitGalleryProps) {
  const [variant, setVariant] = useState<PinnedGalleryVariant>(initialVariant);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const resolveTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  const totalCount = images.length;

  useEffect(() => {
    if (variant !== 'stack') return;
    const el = counterRef.current;
    if (!el) return;

    const clearTimers = () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = null;
      }
      if (resolveTimerRef.current !== null) {
        window.clearTimeout(resolveTimerRef.current);
        resolveTimerRef.current = null;
      }
    };

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      gsap.set(el, { filter: 'blur(0px)', WebkitFilter: 'blur(0px)' });
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      tweenRef.current?.kill();
      clearTimers();
      swapTimerRef.current = window.setTimeout(() => {
        setDisplayIndex(activeIndex);
      }, 0);
      return () => clearTimers();
    }

    tweenRef.current?.kill();
    clearTimers();

    tweenRef.current = gsap.to(el, {
      filter: 'blur(8px)',
      WebkitFilter: 'blur(8px)',
      duration: 0.16,
      ease: 'power2.out',
    });

    swapTimerRef.current = window.setTimeout(() => {
      setDisplayIndex(activeIndex);
    }, 90);

    resolveTimerRef.current = window.setTimeout(() => {
      tweenRef.current?.kill();
      tweenRef.current = gsap.to(el, {
        filter: 'blur(0px)',
        WebkitFilter: 'blur(0px)',
        duration: 0.72,
        ease: 'power2.out',
      });
    }, 120);

    return () => {
      tweenRef.current?.kill();
      clearTimers();
    };
  }, [activeIndex, variant]);

  const handleBecomeActive = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const scrollToImage = useCallback((index: number) => {
    const target = document.getElementById(`gallery-item-${index}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const currentLabel = String(displayIndex + 1).padStart(2, '0');
  const totalLabel = String(totalCount).padStart(2, '0');

  const variantSwitcher = showVariantToggle ? (
    <div className="flex items-center gap-3 px-5 pt-4 sm:px-8">
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#73706b]">
        Variant
      </span>
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
        <button
          type="button"
          onClick={() => setVariant('masonry')}
          className={`cursor-pointer transition-colors ${
            variant === 'masonry'
              ? 'text-[#141414] underline underline-offset-4'
              : 'text-[#8c8880] hover:text-[#141414]'
          }`}
        >
          [ 1:1 Masonry ]
        </button>
        <button
          type="button"
          onClick={() => setVariant('stack')}
          className={`cursor-pointer transition-colors ${
            variant === 'stack'
              ? 'text-[#141414] underline underline-offset-4'
              : 'text-[#8c8880] hover:text-[#141414]'
          }`}
        >
          [ Editorial Stack ]
        </button>
      </div>
    </div>
  ) : null;

  if (variant === 'masonry') {
    return (
      <section className={`w-full bg-[#eaeae8] text-[#141414] ${className}`}>
        {variantSwitcher}
        <div className="grid w-full grid-cols-1 gap-8 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-8">
          {/* Pinned left column: giant image count + bottom component name & description */}
          <aside className="lg:col-span-3">
            <div className="flex flex-col justify-between gap-10 lg:sticky lg:top-0 lg:h-[calc(100vh-3rem)] lg:pt-28 lg:pb-6">
              <div className="select-none font-sans text-[104px] font-bold leading-[0.86] tracking-[-0.06em] text-white/95 sm:text-[132px] xl:text-[152px]">
                {totalCount}
              </div>

              <div className="max-w-[260px] space-y-1.5">
                <h1 className="text-xs font-medium tracking-[-0.01em] text-[#141414]">
                  {title}
                </h1>
                <p className="text-[12px] leading-[1.45] text-[#3a3936]">
                  {description}
                </p>
              </div>
            </div>
          </aside>

          {/* Right column: 4-column varied-size masonry */}
          <div className="lg:col-span-9">
            <div className="columns-1 gap-3 sm:columns-2 md:columns-3 xl:columns-4">
              {images.map((item, idx) => (
                <GalleryImage
                  key={item.id}
                  item={item}
                  index={idx}
                  mode="masonry"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`w-full bg-[#fbf9f5] text-[#141414] ${className}`}>
      {variantSwitcher}
      <div className="grid w-full grid-cols-1 gap-10 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
        {/* Pinned left column: live image count + component name & description */}
        <aside className="lg:col-span-4">
          <div className="flex flex-col justify-between gap-10 lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:py-8">
            <div className="space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#73706b]">
                Images ({totalLabel})
              </div>

              <div className="flex items-baseline gap-2 font-mono text-4xl font-light tracking-tight sm:text-5xl">
                <span
                  ref={counterRef}
                  style={{
                    padding: '12px',
                    margin: '-12px',
                    overflow: 'visible',
                    display: 'inline-block',
                    willChange: 'filter',
                  }}
                >
                  {currentLabel}
                </span>
                <span className="text-lg text-[#a39e95]">/ {totalLabel}</span>
              </div>

              <div className="space-y-3 pt-4">
                <h1 className="text-2xl font-normal tracking-[-0.025em] text-[#141414] sm:text-3xl">
                  {title}
                </h1>
                <p className="max-w-sm text-sm leading-relaxed text-[#6f6b64]">
                  {description}
                </p>
              </div>
            </div>

            <div className="hidden flex-wrap items-center gap-2 border-t border-[#e8e4dc] pt-4 lg:flex">
              {images.map((img, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => scrollToImage(idx)}
                    className={`cursor-pointer font-mono text-[11px] tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'text-[#141414] underline underline-offset-4'
                        : 'text-[#a39e95] hover:text-[#141414]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Scrolling right-hand image stack */}
        <div className="space-y-8 sm:space-y-12 lg:col-span-8">
          {images.map((item, idx) => (
            <GalleryImage
              key={item.id}
              item={item}
              index={idx}
              mode="stack"
              onBecomeActive={handleBecomeActive}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
