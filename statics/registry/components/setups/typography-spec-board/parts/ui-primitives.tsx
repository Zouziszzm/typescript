"use client";

import React, { useRef, useCallback } from "react";
import type { TypographyToken } from "./tokens";

export interface BracketButtonProps {
  label: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}

export function BracketButton({ label, active = false, onClick }: BracketButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-0.5 bg-transparent p-0 m-0 border-0 font-mono text-xs uppercase tracking-wider cursor-pointer select-none ${
        active ? "text-[#141414] font-semibold" : "text-[#73706b]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? "opacity-100 translate-x-0"
            : "opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
        }`}
      >
        [
      </span>
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
        }`}
      >
        ]
      </span>
    </button>
  );
}

export interface BrutalistScrubberProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  formatValue?: (val: number) => string;
  widthClass?: string;
}

export function BrutalistScrubber({
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  widthClass = "w-28",
}: BrutalistScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const clampAndSnap = useCallback(
    (raw: number) => {
      const clamped = Math.min(Math.max(raw, min), max);
      const snapped = Math.round((clamped - min) / step) * step + min;
      const decimals = step < 0.01 ? 3 : step < 1 ? 2 : 0;
      return Number(snapped.toFixed(decimals));
    },
    [min, max, step]
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      onChange(clampAndSnap(min + ratio * (max - min)));
    },
    [min, max, clampAndSnap, onChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  };

  const progressPercent = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);

  return (
    <div className="inline-flex items-center gap-2 select-none font-mono text-xs">
      <BracketButton label="-" onClick={() => onChange(clampAndSnap(value - step))} />

      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className={`relative ${widthClass} h-4 flex items-center cursor-ew-resize touch-none`}
      >
        <div className="w-full h-[1px] bg-[#d3cdc3] relative">
          <div
            className="absolute left-0 top-0 h-[1px] bg-[#141414]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div
          className="absolute w-[3px] h-3 bg-[#141414] -translate-x-1/2 pointer-events-none"
          style={{ left: `${progressPercent}%` }}
        />
      </div>

      <BracketButton label="+" onClick={() => onChange(clampAndSnap(value + step))} />

      <span className="font-semibold text-[#141414] min-w-[44px] text-right">
        {formatValue ? formatValue(value) : value}
      </span>
    </div>
  );
}

export interface SpecCardProps {
  title: string;
  fontLabel: string;
  tokens: TypographyToken[];
  isHeadingCard?: boolean;
  customSampleText: string;
  getFontFamily: (token: TypographyToken) => string;
  getRenderPx: (token: TypographyToken) => number;
  getRenderLhPx: (token: TypographyToken, px: number) => number;
  getSizeLabel: (token: TypographyToken) => string;
  getLhLabel: (token: TypographyToken) => string;
}

export function SpecCard({
  title,
  fontLabel,
  tokens,
  isHeadingCard = false,
  customSampleText,
  getFontFamily,
  getRenderPx,
  getRenderLhPx,
  getSizeLabel,
  getLhLabel,
}: SpecCardProps) {
  return (
    <div className="bg-white border border-[#e8e4dc] p-6">
      <div className="flex items-center justify-between border-b border-[#e8e4dc] pb-3.5">
        <h2 className="text-base font-medium text-[#141414]">{title}</h2>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#a39e95]">
          {fontLabel}
        </span>
      </div>

      <div>
        {tokens.map((token) => {
          const renderPx = getRenderPx(token);
          const renderLhPx = getRenderLhPx(token, renderPx);
          const sizeLabel = getSizeLabel(token);
          const lhLabel = getLhLabel(token);
          const sample = customSampleText.trim() ? customSampleText : token.displayGlyph;

          return (
            <div
              key={token.id}
              className="grid grid-cols-12 border-b border-[#e8e4dc] last:border-b-0"
            >
              {/* Left Cell: Live Visual Specimen */}
              <div
                className={`${
                  isHeadingCard ? "col-span-6" : "col-span-5"
                } pr-4 py-5 flex items-start overflow-hidden border-r border-[#e8e4dc]`}
              >
                <span
                  className="text-[#141414] truncate select-all"
                  style={{
                    fontFamily: getFontFamily(token),
                    fontSize: `${renderPx}px`,
                    fontWeight: token.weightNumber,
                    lineHeight: isHeadingCard ? 1.05 : `${renderLhPx}px`,
                    letterSpacing: token.tracking,
                  }}
                >
                  {sample}
                </span>
              </div>

              {/* Right Cell: Size / Weight / Line Height Spec Stack */}
              <div
                className={`${
                  isHeadingCard ? "col-span-6" : "col-span-7"
                } pl-4 py-5 flex flex-col justify-between gap-2.5 text-xs`}
              >
                <div className="truncate" title={`Size: ${sizeLabel}`}>
                  <span className="text-[#73706b]">Size: </span>
                  <span className="font-mono font-medium text-[#141414]">{sizeLabel}</span>
                </div>
                <div>
                  <span className="text-[#73706b]">Weight: </span>
                  <span className="font-mono font-medium text-[#141414]">{token.weightName}</span>
                </div>
                <div>
                  <span className="text-[#73706b]">Line Height: </span>
                  <span className="font-mono font-medium text-[#141414]">{lhLabel}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
