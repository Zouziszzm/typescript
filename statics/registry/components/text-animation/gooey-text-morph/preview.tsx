'use client';

import React, { useState } from 'react';
import GooeyTextMorph from './component';
import { DEFAULT_GOOEY_CONFIG, GOOEY_PHRASE_TABS } from './parts/data';
import { GooeyTextMorphTweakStation } from './parts/tweak-station';
import type { GooeyTextMorphConfig, GooeyTextMorphProps } from './parts/types';

export default function GooeyTextMorphPreview({ className }: GooeyTextMorphProps) {
  const [config, setConfig] = useState<GooeyTextMorphConfig>(DEFAULT_GOOEY_CONFIG);
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="w-full">
      <GooeyTextMorph
        phrases={GOOEY_PHRASE_TABS}
        config={config}
        replayKey={replayKey}
        className={className}
      />

      <GooeyTextMorphTweakStation
        config={config}
        onChange={setConfig}
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => setReplayKey((k) => k + 1)}
      />
    </div>
  );
}
