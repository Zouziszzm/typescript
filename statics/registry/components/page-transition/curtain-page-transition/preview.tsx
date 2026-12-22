'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomTextRevealPreset } from '@/lib/preview-quotes';
import CurtainPageTransition from './component';
import { DEFAULT_TRANSITION_CONFIG, DEFAULT_TRANSITION_SCENES } from './parts/data';
import { PageTransitionTweakStation } from './parts/tweak-station';
import type {
  CurtainPageTransitionConfig,
  CurtainPageTransitionProps,
  PageSceneData,
} from './parts/types';

export default function CurtainPageTransitionPreview({
  className,
}: CurtainPageTransitionProps) {
  const [config, setConfig] = useState<CurtainPageTransitionConfig>(DEFAULT_TRANSITION_CONFIG);
  const [scenes, setScenes] = useState<[PageSceneData, PageSceneData]>(DEFAULT_TRANSITION_SCENES);

  useEffect(() => {
    const a = pickRandomTextRevealPreset();
    const b = pickRandomTextRevealPreset();
    setScenes([
      {
        id: 'route-a',
        eyebrow: a.eyebrow,
        title: a.headline,
        body: a.body,
        ctaLabel: 'Navigate to Route 02 →',
      },
      {
        id: 'route-b',
        eyebrow: b.eyebrow,
        title: b.headline,
        body: b.body,
        ctaLabel: 'Return to Route 01 ←',
      },
    ]);
  }, []);

  return (
    <div className="w-full">
      <CurtainPageTransition
        scenes={scenes}
        config={config}
        className={className}
      />
      <PageTransitionTweakStation config={config} onChange={setConfig} />
    </div>
  );
}
