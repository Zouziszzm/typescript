'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { RollLink } from './icons';
import type { SpatialTileNavConfig } from './types';

interface HeaderBarProps {
  config: SpatialTileNavConfig;
  headerColor: string;
  isMenuOpen: boolean;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  onLogoClick: () => void;
  onToggleMenu: () => void;
}

export function HeaderBar({
  config,
  headerColor,
  isMenuOpen,
  menuButtonRef,
  onLogoClick,
  onToggleMenu,
}: HeaderBarProps) {
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const brandRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const badgeEl = badgeRef.current;
    const brandEl = brandRef.current;
    if (!badgeEl || !brandEl) return;

    gsap.set(brandEl, { yPercent: 110, autoAlpha: 0 });
    const tl = gsap.timeline({ delay: 2.0 });
    tl.to(badgeEl, { yPercent: -110, autoAlpha: 0, duration: 0.55, ease: 'power3.inOut' }).to(
      brandEl,
      { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' },
      '-=0.35'
    );
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[520] px-5 md:px-10 pt-5 md:pt-7 pointer-events-none transition-colors duration-300"
      style={{ color: headerColor }}
    >
      <div className="flex items-start justify-between text-[12px] uppercase leading-none">
        <button
          type="button"
          onClick={onLogoClick}
          className="relative block h-[28px] w-[140px] overflow-hidden text-left cursor-pointer pointer-events-auto"
        >
          <span ref={badgeRef} className="absolute inset-0 flex flex-col items-start gap-[3px]">
            <span>{config.badgeTop}</span>
            <span>{config.badgeBottom}</span>
          </span>
          <span ref={brandRef} className="absolute inset-0 flex flex-col items-start gap-[3px]">
            <span>{config.brandTop}</span>
            <span>{config.brandBottom}</span>
          </span>
        </button>

        <div className="pointer-events-auto">
          <RollLink
            buttonRef={menuButtonRef}
            ariaExpanded={isMenuOpen}
            label={isMenuOpen ? 'CLOSE' : 'MENU'}
            onClick={onToggleMenu}
            className="uppercase tracking-[0.02em]"
          />
        </div>
      </div>
    </header>
  );
}
