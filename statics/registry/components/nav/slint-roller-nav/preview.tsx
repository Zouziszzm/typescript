'use client';

import React, { useState } from 'react';
import SlintRollerNav from './component';
import { DEFAULT_SLINT_CONFIG } from './parts/data';
import { SlintRollerTweakStation } from './parts/tweak-station';
import type { ActiveDrawer, SlintNavConfig } from './parts/types';

export default function SlintRollerNavPreview() {
  const [config, setConfig] = useState<SlintNavConfig>(DEFAULT_SLINT_CONFIG);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [pinnedByClick, setPinnedByClick] = useState<boolean>(false);

  const isAnyOpen = activeDrawer !== 'none';

  return (
    <div className="w-full">
      <SlintRollerNav
        config={config}
        activeDrawer={activeDrawer}
        onActiveDrawerChange={setActiveDrawer}
        pinnedByClick={pinnedByClick}
        onPinnedByClickChange={setPinnedByClick}
      />

      <SlintRollerTweakStation
        config={config}
        onChange={setConfig}
        isOpen={isAnyOpen}
        onToggleMenu={() => {
          setPinnedByClick(!isAnyOpen);
          setActiveDrawer(isAnyOpen ? 'none' : 'menu');
        }}
      />
    </div>
  );
}

