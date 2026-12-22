'use client';

import React from 'react';
import { ABOUT_DATA } from './data';
import type { SpatialRouteId } from './types';

/** Vertical two-line text roll on hover, matching editorial micro-interactions */
export function RollLink({
  label,
  onClick,
  buttonRef,
  ariaExpanded,
  className = '',
}: {
  label: string;
  onClick: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  ariaExpanded?: boolean;
  className?: string;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={ariaExpanded}
      onClick={onClick}
      className={`group relative inline-block overflow-hidden leading-none cursor-pointer ${className}`}
    >
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="block absolute left-0 top-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
      >
        {label}
      </span>
    </button>
  );
}

export function PageMirrorView({
  route,
  inkColor,
  mutedColor,
  onBackClick,
}: {
  route: SpatialRouteId;
  inkColor: string;
  mutedColor: string;
  onBackClick?: () => void;
}) {
  const isAbout = route === 'about';

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-20">
      <div className="space-y-10 pt-12">
        <div className="flex items-center justify-between text-xs tracking-widest uppercase font-mono pb-6 border-b border-[#e8e4dc] whitespace-nowrap">
          {onBackClick && isAbout ? (
            <button
              type="button"
              onClick={onBackClick}
              className="hover:opacity-70 transition-opacity cursor-pointer"
              style={{ color: mutedColor }}
            >
              ← BACK / ABOUT
            </button>
          ) : (
            <span style={{ color: mutedColor }}>
              ← BACK / {isAbout ? 'ABOUT' : 'SPATIAL-TILE-NAV'}
            </span>
          )}
          <span className="text-[#a39e95]">/ NAV</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2
              className="text-3xl sm:text-5xl font-light uppercase tracking-tight whitespace-nowrap"
              style={{ color: inkColor }}
            >
              {isAbout ? 'ABOUT' : 'SPATIAL TILE NAV'}
            </h2>
            <p className="text-sm max-w-2xl leading-relaxed" style={{ color: mutedColor }}>
              {isAbout
                ? `${ABOUT_DATA.headline} ${ABOUT_DATA.bio[0]}`
                : 'Spatial page-tile navigation inspired by brandonyasin.com that scales and clips the active viewport into a live card while fanning out the sibling route preview tile over an olive-taupe backdrop.'}
            </p>
          </div>

          {isAbout ? (
            <span className="inline-flex items-center px-1.5 py-1 font-mono text-xs uppercase tracking-widest shrink-0 text-[#a39e95]">
              {ABOUT_DATA.location}
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-1.5 py-1 bg-transparent font-mono text-xs uppercase tracking-widest shrink-0"
              style={{ color: inkColor }}
            >
              <span aria-hidden="true" className="inline-block opacity-0 -translate-x-1.5">
                [
              </span>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M7 1.75V9.25M7 9.25L3.75 6M7 9.25L10.25 6M2.25 11.75H11.75"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="square"
                />
              </svg>
              <span>Download Code</span>
              <span aria-hidden="true" className="inline-block opacity-0 translate-x-1.5">
                ]
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface TileCardProps {
  route: SpatialRouteId;
  cardRef: (el: HTMLDivElement | null) => void;
  zIndex: number;
  initialCut: string;
  bgColor: string;
  inkColor: string;
  mutedColor: string;
  tabIndex?: number;
  onClick: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function TileCard({
  route,
  cardRef,
  zIndex,
  initialCut,
  bgColor,
  inkColor,
  mutedColor,
  tabIndex,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: TileCardProps) {
  return (
    <div
      ref={cardRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      role="button"
      tabIndex={tabIndex}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="fixed inset-0 w-full h-dvh overflow-hidden cursor-pointer shadow-[-16px_0_40px_rgba(0,0,0,0.12)]"
      style={
        {
          zIndex,
          backgroundColor: bgColor,
          '--cut': initialCut,
          clipPath: 'polygon(0 0, var(--cut) 0, var(--cut) 100%, 0 100%)',
        } as React.CSSProperties
      }
    >
      <div className="pointer-events-none">
        <PageMirrorView route={route} inkColor={inkColor} mutedColor={mutedColor} />
      </div>
    </div>
  );
}
