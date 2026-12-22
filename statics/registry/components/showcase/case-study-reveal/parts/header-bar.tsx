import React from 'react';
import type { CaseStudyItem, CaseStudyRevealConfig } from './types';

interface CaseHeaderBarProps {
  selectedCase: CaseStudyItem | null;
  totalCases: number;
  brandLabel: string;
  fullPage: boolean;
  config: CaseStudyRevealConfig;
  onBack: () => void;
  onExitFullPage?: () => void;
}

export function CaseHeaderBar({
  selectedCase,
  totalCases,
  brandLabel,
  fullPage,
  config,
  onBack,
  onExitFullPage,
}: CaseHeaderBarProps) {
  return (
    <header
      className={`${
        selectedCase ? 'sticky top-0 backdrop-blur-[2px]' : 'relative'
      } z-30 flex items-center justify-between px-4 py-3 text-[11px] font-normal tracking-[0.06em] uppercase lg:px-6`}
      style={{ backgroundColor: selectedCase ? `${config.bgColor}e6` : 'transparent' }}
    >
      <div className="flex items-center gap-3">
        {selectedCase ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 transition-opacity hover:opacity-60"
          >
            <span aria-hidden="true">←</span>
            <span>ALL CASES</span>
          </button>
        ) : (
          brandLabel && <span>{brandLabel}</span>
        )}
      </div>

      <div className="flex items-center gap-5" style={{ color: config.mutedColor }}>
        {selectedCase ? (
          <span>
            CASE {selectedCase.indexLabel} / {String(totalCases).padStart(2, '0')}
          </span>
        ) : (
          <span>SELECTED WORKS ({String(totalCases).padStart(2, '0')})</span>
        )}

        {fullPage && onExitFullPage && (
          <button
            type="button"
            onClick={onExitFullPage}
            className="cursor-pointer border px-2.5 py-1 text-[10px] tracking-[0.08em] uppercase transition-opacity hover:opacity-65"
            style={{ borderColor: config.borderColor, color: config.inkColor }}
          >
            CLOSE PREVIEW ×
          </button>
        )}
      </div>
    </header>
  );
}
