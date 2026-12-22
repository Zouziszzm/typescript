'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import CurtainHoverReveal from './component';
import { DEFAULT_CURTAIN_CONFIG, DEFAULT_CURTAIN_ITEMS } from './parts/data';
import { CurtainTweakStation } from './parts/tweak-station';
import type {
  CurtainHoverRevealConfig,
  CurtainHoverRevealProps,
  CurtainRevealItem,
} from './parts/types';

export default function CurtainHoverRevealPreview({
  items = DEFAULT_CURTAIN_ITEMS,
  className,
}: CurtainHoverRevealProps) {
  const [previewItems, setPreviewItems] = useState<CurtainRevealItem[]>(items);
  const [config, setConfig] = useState<CurtainHoverRevealConfig>(DEFAULT_CURTAIN_CONFIG);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const picked = pickRandomDotaHeroLines(items.length);
    setPreviewItems(
      items.map((item, idx) => ({
        ...item,
        title: picked[idx]?.line ?? item.title,
        category: picked[idx] ? `Dota 2 · ${picked[idx].hero}` : item.category,
      }))
    );
  }, [items]);

  return (
    <div className="w-full">
      <CurtainHoverReveal
        items={previewItems}
        config={config}
        replayKey={replayKey}
        className={className}
      />

      <CurtainTweakStation
        config={config}
        onChange={setConfig}
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => setReplayKey((k) => k + 1)}
      />
    </div>
  );
}
