'use client';

import React, { useState } from 'react';
import BlurHoverMenu from './component';
import { BLUR_MENU_ITEMS, DEFAULT_BLUR_MENU_CONFIG } from './parts/data';
import { BlurHoverMenuTweakStation } from './parts/tweak-station';
import type { BlurHoverMenuConfig, BlurHoverMenuProps } from './parts/types';

export default function BlurHoverMenuPreview({ className }: BlurHoverMenuProps) {
  const [config, setConfig] = useState<BlurHoverMenuConfig>(DEFAULT_BLUR_MENU_CONFIG);
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <div className="w-full">
      <BlurHoverMenu
        items={BLUR_MENU_ITEMS}
        activeIndex={activeIndex}
        onSelect={(idx) => setActiveIndex(idx)}
        config={config}
        className={className}
      />

      <BlurHoverMenuTweakStation
        config={config}
        onChange={setConfig}
        onReset={() => setActiveIndex(1)}
      />
    </div>
  );
}
