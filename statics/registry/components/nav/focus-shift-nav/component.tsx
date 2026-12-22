'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import styles from './styles.module.css';
import {
  DEFAULT_COMPANY_LINKS,
  DEFAULT_EXPLORE_LINKS,
  DEFAULT_MARKETS,
  DEFAULT_SOCIAL_LINKS,
} from './parts/data';
import { MarketsPill } from './parts/markets-pill';
import { MenuButton } from './parts/menu-button';
import { DropdownOverlay } from './parts/dropdown-overlay';
import type { FocusMarket, FocusShiftNavProps } from './parts/types';

const DEFAULT_CONTACT_BLOCKS = [
  { heading: 'Studio North', detail: '100 Grid Way, Suite 4' },
  { heading: 'Inquiries', detail: 'hello@statics.dev' },
];

export default function FocusShiftNav({
  brandName = 'STATICS',
  showFocusPill = false,
  markets = DEFAULT_MARKETS,
  activeMarketId: controlledMarketId,
  onMarketChange,
  exploreLinks = DEFAULT_EXPLORE_LINKS,
  companyLinks = DEFAULT_COMPANY_LINKS,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  contactBlocks = DEFAULT_CONTACT_BLOCKS,
  onNavigate,
  contained = false,
  scrollContainerRef,
  className = '',
}: FocusShiftNavProps) {
  const [internalMarketId, setInternalMarketId] = useState<string>(
    markets[0]?.id ?? 'housing'
  );
  const [isOpen, setIsOpen] = useState(false);

  const logoRef = useRef<HTMLAnchorElement>(null);
  const marketsWrapRef = useRef<HTMLDivElement>(null);

  const activeMarketId = controlledMarketId ?? internalMarketId;
  const activeMarket =
    markets.find((m) => m.id === activeMarketId) ?? markets[0];

  const handleSelectMarket = (market: FocusMarket) => {
    if (controlledMarketId === undefined) {
      setInternalMarketId(market.id);
    }
    onMarketChange?.(market);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const target = scrollContainerRef?.current ?? window;
    const getScrollTop = () =>
      scrollContainerRef?.current
        ? scrollContainerRef.current.scrollTop
        : window.scrollY;

    const handleScroll = () => {
      if (isOpen) return;
      const scrolled = getScrollTop() > 10;
      if (logoRef.current) {
        gsap.to(logoRef.current, {
          opacity: scrolled ? 0 : 1,
          duration: 0.2,
          pointerEvents: scrolled ? 'none' : 'auto',
        });
      }
      if (marketsWrapRef.current) {
        gsap.to(marketsWrapRef.current, {
          opacity: scrolled ? 0 : 1,
          duration: 0.2,
          pointerEvents: scrolled ? 'none' : 'auto',
        });
      }
    };

    target.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', handleScroll);
    };
  }, [isOpen, scrollContainerRef]);

  useEffect(() => {
    if (logoRef.current) {
      gsap.to(logoRef.current, {
        opacity: 1,
        duration: 0.2,
        pointerEvents: 'auto',
      });
    }
    if (marketsWrapRef.current) {
      gsap.to(marketsWrapRef.current, {
        opacity: isOpen ? 0 : 1,
        duration: 0.25,
        pointerEvents: isOpen ? 'none' : 'auto',
      });
    }
  }, [isOpen]);

  return (
    <header
      className={`${styles.navRoot} ${contained ? styles.navRootContained : ''} ${className}`}
    >
      <div className={styles.topBar}>
        <a
          ref={logoRef}
          href="#top"
          className={styles.logoLink}
          style={{
            color: isOpen ? '#ffffff' : '#141414',
          }}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.('#top', 'Home');
          }}
        >
          <span className="text-xl font-semibold tracking-[0.18em] uppercase">
            {brandName}
          </span>
        </a>

        <div className={styles.topBarItems}>
          {showFocusPill ? (
            <div ref={marketsWrapRef}>
              <MarketsPill
                markets={markets}
                activeMarketId={activeMarketId}
                onSelect={handleSelectMarket}
                promptColor={activeMarket?.textColor}
              />
            </div>
          ) : null}
          <MenuButton isOpen={isOpen} onToggle={() => setIsOpen((v) => !v)} />
        </div>
      </div>

      <DropdownOverlay
        isOpen={isOpen}
        contained={contained}
        markets={markets}
        activeMarketId={activeMarketId}
        exploreLinks={exploreLinks}
        companyLinks={companyLinks}
        socialLinks={socialLinks}
        contactBlocks={contactBlocks}
        onSelectMarket={handleSelectMarket}
        onNavigate={onNavigate}
        onClose={() => setIsOpen(false)}
      />
    </header>
  );
}
