'use client';

import React, { useState } from 'react';
import AugeWorksCarousel from './component';

export default function AugeWorksCarouselPreview() {
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [hoverDistortion, setHoverDistortion] = useState(true);
  const [curtainWipe, setCurtainWipe] = useState(true);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <AugeWorksCarousel
        autoAdvance={autoAdvance}
        hoverDistortion={hoverDistortion}
        curtainWipe={curtainWipe}
        onProjectClick={(item) => {
          setSelectedTitle(item.titleLines.join(' '));
        }}
      />

      {/* Floating status + controls pill */}
      <div className="pointer-events-auto absolute right-4 bottom-4 z-50 flex flex-wrap items-center gap-3 rounded-full border border-white/20 bg-black/75 px-4 py-2 font-mono text-[10px] tracking-[0.14em] text-white uppercase backdrop-blur-md sm:right-6 lg:right-8">
        {selectedTitle && (
          <>
            <span className="text-white/80">Selected: {selectedTitle}</span>
            <span className="text-white/30" aria-hidden="true">
              |
            </span>
          </>
        )}

        <button
          type="button"
          onClick={() => setAutoAdvance((v) => !v)}
          aria-pressed={autoAdvance}
          className={`cursor-pointer transition-opacity ${
            autoAdvance ? 'opacity-100 underline underline-offset-4' : 'opacity-60 hover:opacity-100'
          }`}
        >
          Auto: {autoAdvance ? 'On' : 'Off'}
        </button>

        <span className="text-white/30" aria-hidden="true">
          |
        </span>

        <button
          type="button"
          onClick={() => setHoverDistortion((v) => !v)}
          aria-pressed={hoverDistortion}
          className={`cursor-pointer transition-opacity ${
            hoverDistortion
              ? 'opacity-100 underline underline-offset-4'
              : 'opacity-60 hover:opacity-100'
          }`}
        >
          Lens: {hoverDistortion ? 'On' : 'Off'}
        </button>

        <span className="text-white/30" aria-hidden="true">
          |
        </span>

        <button
          type="button"
          onClick={() => setCurtainWipe((v) => !v)}
          aria-pressed={curtainWipe}
          className={`cursor-pointer transition-opacity ${
            curtainWipe ? 'opacity-100 underline underline-offset-4' : 'opacity-60 hover:opacity-100'
          }`}
        >
          Curtain: {curtainWipe ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
