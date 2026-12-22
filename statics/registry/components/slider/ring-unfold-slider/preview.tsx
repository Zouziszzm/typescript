'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import RingUnfoldSlider from './component';
import { DEFAULT_RING_CONFIG, DEFAULT_RING_ITEMS } from './parts/data';
import { RingUnfoldTweakStation } from './parts/tweak-station';
import type {
  RingSlideItem,
  RingUnfoldSliderConfig,
  RingUnfoldSliderProps,
} from './parts/types';

export default function RingUnfoldSliderPreview({
  items = DEFAULT_RING_ITEMS,
  className,
}: RingUnfoldSliderProps) {
  const [previewItems, setPreviewItems] = useState<RingSlideItem[]>(items);
  const [config, setConfig] = useState<RingUnfoldSliderConfig>(
    DEFAULT_RING_CONFIG
  );
  const [replayKey, setReplayKey] = useState(0);

  const applyRandomQuotes = (baseItems: RingSlideItem[]) => {
    const picked = pickRandomDotaHeroLines(baseItems.length);
    return baseItems.map((item, idx) => ({
      ...item,
      title: (picked[idx]?.line.slice(0, 28) ?? item.title).toUpperCase(),
      category: picked[idx]
        ? `DOTA 2 · ${picked[idx].hero.toUpperCase()}`
        : item.category,
    }));
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setPreviewItems(applyRandomQuotes(items));
    });
    return () => cancelAnimationFrame(id);
  }, [items]);

  return (
    <div className="relative w-full">
      {/* Full-width 3D Ring & Slider stage sized to stay cleanly within the first fold */}
      <div className="relative left-1/2 z-30 -mt-6 w-screen -translate-x-1/2 sm:-mt-8">
        <RingUnfoldSlider
          items={previewItems}
          config={config}
          replayKey={replayKey}
          className={className}
        />
      </div>

      {/* Topmost Tweak Station at z-50 */}
      <div className="relative z-50">
        <RingUnfoldTweakStation
          config={config}
          onChange={setConfig}
          onReplay={() => setReplayKey((k) => k + 1)}
          onRandomizeQuotes={() => setPreviewItems(applyRandomQuotes(items))}
          onReset={() => {
            setPreviewItems(applyRandomQuotes(items));
            setReplayKey((k) => k + 1);
          }}
        />
      </div>
    </div>
  );
}
