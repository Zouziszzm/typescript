'use client';

import React, { useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import StaffStripCarousel from './component';
import { DEFAULT_STRIP_PROJECTS } from './parts/data';
import type { StripProject } from './parts/types';

export default function StaffStripCarouselPreview() {
  const [projects] = useState<StripProject[]>(() => {
    const picked = pickRandomDotaHeroLines(DEFAULT_STRIP_PROJECTS.length);
    return DEFAULT_STRIP_PROJECTS.map((proj, idx) => ({
      ...proj,
      title: picked[idx]?.hero ?? proj.title,
    }));
  });

  const [selected, setSelected] = useState<StripProject | null>(null);

  return (
    <div className="relative h-screen max-h-screen w-full overflow-hidden">
      <StaffStripCarousel
        projects={projects}
        onSelectProject={setSelected}
      />
      {selected ? (
        <div className="pointer-events-none fixed left-6 top-6 z-40 bg-[#131313] px-3 py-1.5 text-xs text-[#f9f9f9]">
          Selected: {selected.title}
        </div>
      ) : null}
    </div>
  );
}
