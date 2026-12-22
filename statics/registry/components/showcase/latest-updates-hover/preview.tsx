'use client';

import React, { useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import LatestUpdatesHover from './component';
import { DEFAULT_UPDATES } from './parts/data';
import type { UpdateItem } from './parts/types';

export default function LatestUpdatesHoverPreview() {
  const [items] = useState<UpdateItem[]>(() => {
    const picked = pickRandomDotaHeroLines(DEFAULT_UPDATES.length);
    return DEFAULT_UPDATES.map((item, idx) => ({
      ...item,
      title: picked[idx] ? `Dota 2 · ${picked[idx].hero}` : item.title,
      excerpt: picked[idx]?.line ?? item.excerpt,
    }));
  });

  const [selected, setSelected] = useState<UpdateItem | null>(null);

  return (
    <div className="w-full">
      <LatestUpdatesHover items={items} onItemClick={setSelected} />
      {selected ? (
        <div className="mx-auto max-w-6xl px-6 pb-8 text-xs text-neutral-600 md:px-12 lg:px-16">
          Selected: <span className="font-medium text-neutral-900">{selected.title}</span> — {selected.excerpt}
        </div>
      ) : null}
    </div>
  );
}
