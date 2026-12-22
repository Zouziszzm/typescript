'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import styles from '../styles.module.css';
import type { FocusMarket } from './types';

interface MarketsPillProps {
  markets: FocusMarket[];
  activeMarketId: string;
  onSelect: (market: FocusMarket) => void;
  promptColor?: string;
}

function buildGridColumns(count: number, activeIndex: number): string {
  return Array.from({ length: count }, (_, idx) =>
    idx === activeIndex ? '130px' : '20px'
  ).join(' ');
}

export function MarketsPill({
  markets,
  activeMarketId,
  onSelect,
  promptColor,
}: MarketsPillProps) {
  const wrapperRef = useRef<HTMLUListElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const hoverBlockedRef = useRef<boolean>(false);
  const blockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedIndex = Math.max(
    0,
    markets.findIndex((m) => m.id === activeMarketId)
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const displayIndex = hoveredIndex ?? selectedIndex;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    gsap.set(wrapper, {
      gridTemplateColumns: buildGridColumns(markets.length, selectedIndex),
    });
    return () => {
      tweenRef.current?.kill();
      if (blockTimerRef.current) {
        clearTimeout(blockTimerRef.current);
      }
    };
  }, [markets.length, selectedIndex]);

  const animateToIndex = (index: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    tweenRef.current?.kill();
    tweenRef.current = gsap.to(wrapper, {
      gridTemplateColumns: buildGridColumns(markets.length, index),
      duration: 0.5,
      ease: 'power1.out',
    });
  };

  const handleMouseEnterItem = (index: number) => {
    if (hoverBlockedRef.current) {
      return;
    }
    setHoveredIndex(index);
    animateToIndex(index);
  };

  const handleMouseLeaveWrapper = () => {
    setHoveredIndex(null);
    animateToIndex(selectedIndex);
  };

  const handleClickItem = (
    e: React.MouseEvent,
    market: FocusMarket,
    index: number
  ) => {
    e.preventDefault();
    hoverBlockedRef.current = true;
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
    }
    blockTimerRef.current = setTimeout(() => {
      hoverBlockedRef.current = false;
    }, 350);
    setHoveredIndex(null);
    onSelect(market);
    animateToIndex(index);
  };

  return (
    <div className={styles.marketsMenu}>
      <span
        className={styles.marketsPrompt}
        style={promptColor ? { color: promptColor } : undefined}
      >
        Shift your focus
      </span>
      <nav aria-label="Markets navigation">
        <ul
          ref={wrapperRef}
          className={styles.marketsWrapper}
          onMouseLeave={handleMouseLeaveWrapper}
        >
          {markets.map((market, index) => {
            const isActive = index === displayIndex;
            return (
              <li
                key={market.id}
                className={styles.marketsItem}
                data-market-state={isActive ? 'active' : 'inactive'}
                style={{
                  backgroundColor: market.bgColor,
                  color: market.textColor,
                }}
                onMouseEnter={() => handleMouseEnterItem(index)}
                onClick={(e) => handleClickItem(e, market, index)}
              >
                <a
                  href={market.href}
                  className={styles.marketsItemLink}
                  aria-label={`Go to ${market.label}`}
                  onClick={(e) => e.preventDefault()}
                >
                  <span className={styles.marketsItemTitle}>{market.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
