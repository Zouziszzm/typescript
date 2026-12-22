'use client';

import React, { useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import CipherImageRoller from './component';
import { DEFAULT_CIPHER_CONFIG, DEFAULT_CIPHER_ITEMS } from './parts/data';
import { CipherRollerTweakStation } from './parts/tweak-station';
import type {
  CipherImageRollerProps,
  CipherRollerConfig,
  CipherRollerItem,
} from './parts/types';

export default function CipherImageRollerPreview({
  items = DEFAULT_CIPHER_ITEMS,
  className,
}: CipherImageRollerProps) {
  const [previewItems, setPreviewItems] = useState<CipherRollerItem[]>(items);
  const [config, setConfig] = useState<CipherRollerConfig>(
    DEFAULT_CIPHER_CONFIG
  );
  const [replayKey, setReplayKey] = useState(0);

  const handleRandomizeQuotes = () => {
    const picked = pickRandomDotaHeroLines(items.length);
    setPreviewItems(
      items.map((item, idx) => ({
        ...item,
        title: picked[idx]?.line.slice(0, 32) ?? item.title,
        category: picked[idx]
          ? `DOTA 2 · ${picked[idx].hero.toUpperCase()}`
          : item.category,
      }))
    );
  };

  return (
    <div className="relative w-full">
      {/* Full-viewport WebGL roller sitting at z-30 so images can overlap page text (z-10) */}
      <div className="relative left-1/2 z-30 -mt-36 w-screen -translate-x-1/2 sm:-mt-44">
        <CipherImageRoller
          items={previewItems}
          config={config}
          replayKey={replayKey}
          className={className}
        />
      </div>

      {/* Topmost Tweak Station at z-50 */}
      <div className="relative z-50 -mt-12">
        <CipherRollerTweakStation
          config={config}
          onChange={setConfig}
          onReplay={() => setReplayKey((k) => k + 1)}
          onRandomizeQuotes={handleRandomizeQuotes}
          onReset={() => {
            setPreviewItems(items);
            setReplayKey((k) => k + 1);
          }}
        />
      </div>
    </div>
  );
}
