'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ASPECT_CLASS } from './data';
import type { PinnedGalleryImage } from './types';

interface GalleryImageProps {
  item: PinnedGalleryImage;
  index: number;
  mode?: 'stack' | 'masonry';
  onBecomeActive?: (index: number) => void;
}

export function GalleryImage({
  item,
  index,
  mode = 'stack',
  onBecomeActive,
}: GalleryImageProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            revealObserver.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06 }
    );

    revealObserver.observe(el);

    let activeObserver: IntersectionObserver | null = null;
    if (onBecomeActive) {
      activeObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              onBecomeActive(index);
            }
          }
        },
        {
          rootMargin: '-38% 0px -38% 0px',
          threshold: 0,
        }
      );
      activeObserver.observe(el);
    }

    return () => {
      revealObserver.disconnect();
      activeObserver?.disconnect();
    };
  }, [index, onBecomeActive]);

  const revealStyle: React.CSSProperties = {
    opacity: revealed ? 1 : 0,
    filter: revealed ? 'blur(0px)' : 'blur(7px)',
    transform: revealed ? 'scale(1)' : 'scale(0.975)',
    transition:
      'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  if (mode === 'masonry') {
    return (
      <figure
        ref={containerRef}
        className="mb-3 break-inside-avoid overflow-hidden bg-[#dfdfd9]"
        style={revealStyle}
      >
        <img
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={index < 4 ? 'eager' : 'lazy'}
          draggable={false}
          className="block h-auto w-full object-cover"
        />
      </figure>
    );
  }

  const aspectClass = ASPECT_CLASS[item.aspect ?? 'landscape'];

  return (
    <figure
      ref={containerRef}
      id={`gallery-item-${index}`}
      className="w-full"
    >
      <div
        className={`relative w-full overflow-hidden rounded-sm bg-[#e8e4dc] ${aspectClass}`}
        style={revealStyle}
      >
        <img
          src={item.src}
          alt={item.alt}
          loading={index < 2 ? 'eager' : 'lazy'}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>
      {item.caption && (
        <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.1em] text-[#73706b]">
          <span>{item.caption}</span>
          <span>{String(index + 1).padStart(2, '0')}</span>
        </figcaption>
      )}
    </figure>
  );
}
