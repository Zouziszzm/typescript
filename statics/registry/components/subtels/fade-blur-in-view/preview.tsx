'use client';

import React, { useState } from 'react';
import FadeBlurInView from './component';
import { DEFAULT_FADE_BLUR_CONFIG, FADE_BLUR_SECTIONS } from './parts/data';
import { FadeBlurInViewTweakStation } from './parts/tweak-station';
import type { FadeBlurInViewConfig, FadeBlurInViewProps } from './parts/types';

export default function FadeBlurInViewPreview({ className }: FadeBlurInViewProps) {
  const [config, setConfig] = useState<FadeBlurInViewConfig>(DEFAULT_FADE_BLUR_CONFIG);
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="w-full">
      <FadeBlurInView
        sections={FADE_BLUR_SECTIONS}
        config={config}
        replayKey={replayKey}
        className={className}
      />

      <FadeBlurInViewTweakStation
        config={config}
        onChange={setConfig}
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => setReplayKey((k) => k + 1)}
      />
    </div>
  );
}
