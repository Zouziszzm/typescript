'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomTextRevealPreset } from '@/lib/preview-quotes';
import MaskedSplitReveal from './component';
import { DEFAULT_TEXT_REVEAL_CONFIG, TEXT_COPY_PRESETS } from './parts/data';
import { MaskedSplitTweakStation } from './parts/tweak-station';
import type { MaskedSplitRevealConfig, MaskedSplitRevealProps } from './parts/types';

export default function MaskedSplitRevealPreview({
  className,
}: MaskedSplitRevealProps) {
  const [config, setConfig] = useState<MaskedSplitRevealConfig>(DEFAULT_TEXT_REVEAL_CONFIG);
  const [replayKey, setReplayKey] = useState(0);
  const [copy, setCopy] = useState(() => ({
    eyebrow: TEXT_COPY_PRESETS[0].eyebrow,
    headline: TEXT_COPY_PRESETS[0].headline,
    body: TEXT_COPY_PRESETS[0].body,
    ctaLabel: TEXT_COPY_PRESETS[0].ctaLabel,
  }));

  useEffect(() => {
    setCopy(pickRandomTextRevealPreset());
    setReplayKey((k) => k + 1);
  }, []);

  return (
    <div className="w-full">
      <MaskedSplitReveal
        key={`${copy.eyebrow}-${copy.headline}`}
        eyebrow={copy.eyebrow}
        headline={copy.headline}
        body={copy.body}
        ctaLabel={copy.ctaLabel}
        config={config}
        replayKey={replayKey}
        className={className}
      />

      <MaskedSplitTweakStation
        config={config}
        onChange={setConfig}
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => setReplayKey((k) => k + 1)}
      />
    </div>
  );
}
