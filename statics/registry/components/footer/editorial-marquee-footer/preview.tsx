'use client';

import React, { useEffect, useRef, useState } from 'react';
import { pickRandomLolMarqueeLine } from '@/lib/preview-quotes';
import EditorialMarqueeFooter from './component';
import { DEFAULT_FOOTER_CONFIG } from './parts/data';
import { FooterTweakStation } from './parts/tweak-station';
import type { EditorialFooterConfig, EditorialMarqueeFooterProps } from './parts/types';

export default function EditorialMarqueeFooterPreview({
  className,
}: EditorialMarqueeFooterProps) {
  const [config, setConfig] = useState<EditorialFooterConfig>(DEFAULT_FOOTER_CONFIG);
  const footerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setConfig((prev) => ({ ...prev, marqueeText: pickRandomLolMarqueeLine() }));
  }, []);

  const jumpToFooter = () => {
    footerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  return (
    <div className="w-full">
      {/* Tweak Station placed above the page scroll & footer */}
      <FooterTweakStation config={config} onChange={setConfig} />

      {/* Page Scroll Spacer so the user scrolls down to see the full-page footer */}
      <div className="my-6 flex min-h-[55vh] flex-col items-center justify-center border border-dashed border-[#e8e4dc] px-6 py-16 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#73706b]">
          Scroll down to inspect full-page footer ↓
        </p>
        <button
          type="button"
          onClick={jumpToFooter}
          className="group mt-4 inline-flex items-center gap-1 bg-transparent px-1 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141414] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="inline-block opacity-0 -translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0"
          >
            [
          </span>
          <span>Jump to Footer</span>
          <span
            aria-hidden="true"
            className="inline-block opacity-0 translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0"
          >
            ]
          </span>
        </button>
      </div>

      {/* Full-viewport-width footer applied flush at the bottom of the page */}
      <div
        ref={footerRef}
        className="relative left-1/2 w-screen -translate-x-1/2 -mb-12 sm:-mb-20 border-t border-[#e8e4dc]"
      >
        <EditorialMarqueeFooter
          config={config}
          className={`min-h-[100dvh] ${className ?? ''}`}
        />
      </div>
    </div>
  );
}
