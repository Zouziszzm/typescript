'use client';

import React, { useState } from 'react';
import EdgeStaggerNav from './component';
import { DEFAULT_EDGE_NAV_CONFIG, EDGE_NAV_SECTIONS } from './parts/data';
import { EdgeStaggerNavTweakStation } from './parts/tweak-station';
import type { EdgeStaggerNavConfig, EdgeStaggerNavProps } from './parts/types';

export default function EdgeStaggerNavPreview({
  className,
}: EdgeStaggerNavProps) {
  const [config, setConfig] = useState<EdgeStaggerNavConfig>(DEFAULT_EDGE_NAV_CONFIG);
  const [isOpen, setIsOpen] = useState(true);
  const [activeId, setActiveId] = useState('index');

  return (
    <div className="min-h-screen w-full bg-[#fbf9f5]">
      {/* Real top-of-page edge-to-edge navbar */}
      <header className="sticky top-0 z-40 w-full">
        <EdgeStaggerNav
          sections={EDGE_NAV_SECTIONS}
          activeId={activeId}
          open={isOpen}
          onOpenChange={setIsOpen}
          onSelect={(section) => setActiveId(section.id)}
          config={config}
          className={className}
        />
      </header>

      {/* Page body below navbar */}
      <main className="mx-auto max-w-5xl px-6 py-12 pb-24 sm:px-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#73706b]">
            Active Section: <span className="text-[#141414]">{activeId}</span>
          </p>
        </div>

        <EdgeStaggerNavTweakStation
          config={config}
          isOpen={isOpen}
          onToggleOpen={() => setIsOpen((o) => !o)}
          onChange={setConfig}
        />
      </main>
    </div>
  );
}
