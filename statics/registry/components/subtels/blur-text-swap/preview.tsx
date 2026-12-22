'use client';

import React, { useState } from 'react';
import BlurTextSwap from './component';
import { BLUR_SLIDE_ITEMS, DEFAULT_BLUR_SWAP_CONFIG } from './parts/data';
import { BlurTextSwapTweakStation } from './parts/tweak-station';
import type { BlurTextSwapConfig, BlurTextSwapProps } from './parts/types';

export default function BlurTextSwapPreview({ className }: BlurTextSwapProps) {
  const [config, setConfig] = useState<BlurTextSwapConfig>(DEFAULT_BLUR_SWAP_CONFIG);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="w-full">
      <BlurTextSwap
        items={BLUR_SLIDE_ITEMS}
        activeIndex={activeIndex}
        onIndexChange={setActiveIndex}
        config={config}
        className={className}
      />

      <BlurTextSwapTweakStation
        config={config}
        onChange={setConfig}
        onNextSlide={() => setActiveIndex((prev) => (prev + 1) % BLUR_SLIDE_ITEMS.length)}
        onReset={() => setActiveIndex(0)}
      />
    </div>
  );
}
