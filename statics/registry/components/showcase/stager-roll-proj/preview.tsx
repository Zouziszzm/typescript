'use client';

import React, { useEffect, useRef, useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import StagerRollProj from './component';
import { DEFAULT_STAGER_CONFIG, DEFAULT_STAGER_ROLL_ITEMS } from './parts/data';
import { StagerRollTweakStation } from './parts/tweak-station';
import type { StagerRollConfig, StagerRollItem, StagerRollProjProps } from './parts/types';

export default function StagerRollProjPreview({
  items = DEFAULT_STAGER_ROLL_ITEMS,
  dateLabel = 'Project Date:',
  accentColor,
  defaultActiveId,
  className,
}: StagerRollProjProps) {
  const [previewItems, setPreviewItems] = useState<StagerRollItem[]>(items);
  const [config, setConfig] = useState<StagerRollConfig>(() => ({
    ...DEFAULT_STAGER_CONFIG,
    theme: {
      ...DEFAULT_STAGER_CONFIG.theme,
      ...(accentColor ? { accent: accentColor } : {}),
    },
  }));
  const [activeId, setActiveId] = useState<string | null>(defaultActiveId ?? null);
  const autoPinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const firstItemId = previewItems[0]?.id ?? null;
  const isFirstPinned = firstItemId !== null && activeId === firstItemId;

  useEffect(() => {
    const picked = pickRandomDotaHeroLines(items.length);
    setPreviewItems(
      items.map((item, idx) => ({
        ...item,
        title: picked[idx]?.line ?? item.title,
        date: picked[idx] ? `Dota 2 · ${picked[idx].hero}` : item.date,
      }))
    );
    return () => {
      if (autoPinTimerRef.current) clearTimeout(autoPinTimerRef.current);
    };
  }, [items]);

  const clearAutoPinTimer = () => {
    if (autoPinTimerRef.current) {
      clearTimeout(autoPinTimerRef.current);
      autoPinTimerRef.current = null;
    }
  };

  const handleAutoPin = () => {
    if (firstItemId === null) return;
    setActiveId(firstItemId);
    clearAutoPinTimer();
    autoPinTimerRef.current = setTimeout(() => {
      setActiveId(defaultActiveId ?? null);
      autoPinTimerRef.current = null;
    }, 2000);
  };

  return (
    <div className="w-full">
      <StagerRollProj
        items={previewItems}
        dateLabel={dateLabel}
        accentColor={accentColor}
        defaultActiveId={defaultActiveId}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        config={config}
        className={className}
      />

      <StagerRollTweakStation
        config={config}
        onChange={setConfig}
        isPinned={isFirstPinned}
        onTogglePin={() => {
          clearAutoPinTimer();
          setActiveId((prev) => (prev === firstItemId ? null : firstItemId));
        }}
        onAutoPin={handleAutoPin}
        onReset={() => {
          clearAutoPinTimer();
          setActiveId(defaultActiveId ?? null);
        }}
      />
    </div>
  );
}

