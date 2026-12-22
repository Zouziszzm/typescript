'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { AWARD_ITEMS, DEFAULT_AWARDS_CONFIG } from './parts/data';
import type { AwardsRecognitionsConfig, AwardsRecognitionsProps } from './parts/types';

gsap.registerPlugin(CustomEase);

function ensureOutEase() {
  try {
    if (!CustomEase.get('Out')) {
      CustomEase.create('Out', '0.25,1,0.5,1');
    }
  } catch {
    // Already registered
  }
}

export default function AwardsRecognitions({
  items = AWARD_ITEMS,
  config: configOverrides,
  className = '',
}: AwardsRecognitionsProps) {
  const certRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const zIndexRef = useRef(10);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const config: AwardsRecognitionsConfig = {
    ...DEFAULT_AWARDS_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_AWARDS_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const { duration, initialScale, tiltDeg, ease, theme } = config;

  useEffect(() => {
    ensureOutEase();
    const certs = Object.values(certRefs.current).filter(Boolean) as HTMLImageElement[];
    if (!certs.length) return;

    gsap.set(certs, {
      clipPath: 'inset(100% 0% 0% 0%)',
      scale: initialScale,
      rotate: tiltDeg,
    });

    return () => {
      gsap.killTweensOf(certs);
    };
  }, [initialScale, tiltDeg, items]);

  const handleEnter = (id: string) => {
    setHoveredId(id);
    const cert = certRefs.current[id];
    if (!cert) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    zIndexRef.current += 1;
    gsap.set(cert, { zIndex: zIndexRef.current });
    gsap.killTweensOf(cert);

    if (reducedMotion) {
      gsap.set(cert, {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        rotate: 0,
      });
      return;
    }

    ensureOutEase();
    gsap.fromTo(
      cert,
      {
        clipPath: 'inset(100% 0% 0% 0%)',
        scale: initialScale,
        rotate: tiltDeg,
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        rotate: 0,
        duration,
        ease,
        overwrite: 'auto',
      }
    );
  };

  const handleLeave = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev));
    const cert = certRefs.current[id];
    if (!cert) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.killTweensOf(cert);

    if (reducedMotion) {
      gsap.set(cert, {
        clipPath: 'inset(0% 0% 100% 0%)',
        scale: initialScale,
      });
      return;
    }

    ensureOutEase();
    gsap.to(cert, {
      clipPath: 'inset(0% 0% 100% 0%)',
      scale: initialScale,
      rotate: -tiltDeg,
      duration,
      ease,
      overwrite: 'auto',
    });
  };

  return (
    <section
      className={`relative w-full overflow-visible transition-colors duration-300 ${className}`}
      style={{ color: theme.text }}
    >
      <div className="w-full py-4">
        {/* Table + Floating Certificate Stack */}
        <div className="relative">
          {/* Award rows */}
          <div className="divide-y" style={{ borderColor: theme.border }}>
            {items.map((item) => {
              const isHovered = hoveredId === item.id;
              return (
                <div
                  key={item.id}
                  data-award="item"
                  tabIndex={0}
                  onMouseEnter={() => handleEnter(item.id)}
                  onMouseLeave={() => handleLeave(item.id)}
                  onFocus={() => handleEnter(item.id)}
                  onBlur={() => handleLeave(item.id)}
                  className="group relative grid cursor-pointer grid-cols-12 items-center gap-4 px-2 py-2.5 text-xs outline-none transition-colors duration-150 sm:text-sm"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: isHovered ? theme.surface : 'transparent',
                  }}
                >
                  <div className="col-span-2 font-medium sm:col-span-2">
                    {item.year}
                  </div>

                  <div className="col-span-4 font-medium sm:col-span-4">
                    {item.project}
                  </div>

                  <div className="col-span-3 font-medium sm:col-span-3">
                    {item.organization}
                  </div>

                  <div className="col-span-3 text-right font-medium sm:col-span-3 sm:text-left">
                    {item.recognition}
                  </div>

                  {/* Floating Abstract Image (100x130 matching original proportion, no card) */}
                  <img
                    ref={(el) => {
                      certRefs.current[item.id] = el;
                    }}
                    src={item.imageUrl}
                    alt={`${item.organization} — ${item.recognition}`}
                    width={100}
                    height={130}
                    data-award="certificate"
                    className="pointer-events-none absolute left-[68%] top-1/2 hidden h-[130px] w-[100px] -translate-x-1/2 -translate-y-1/2 object-cover md:block"
                    style={{
                      clipPath: 'inset(100% 0% 0% 0%)',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
