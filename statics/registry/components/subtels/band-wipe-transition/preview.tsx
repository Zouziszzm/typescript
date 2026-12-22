'use client';

import React, { useState } from 'react';
import { pickRandomTextRevealPreset } from '@/lib/preview-quotes';
import BandWipeTransition from './component';
import {
  DEFAULT_BAND_WIPE_CONFIG,
  DEFAULT_TEXT_UI_COPY,
} from './parts/data';
import { BandWipeTweakStation } from './parts/tweak-station';
import type {
  BandWipeTransitionConfig,
  BandWipeTransitionProps,
  TextUiCopy,
} from './parts/types';

export default function BandWipeTransitionPreview({
  className,
}: BandWipeTransitionProps) {
  const [config, setConfig] = useState<BandWipeTransitionConfig>(
    DEFAULT_BAND_WIPE_CONFIG
  );
  const [replayKey, setReplayKey] = useState(0);
  const [copy, setCopy] = useState<TextUiCopy>(DEFAULT_TEXT_UI_COPY);

  const handleRandomizeCopy = () => {
    const preset = pickRandomTextRevealPreset();
    setCopy({
      eyebrow: `01 · ${preset.eyebrow}`,
      headline: preset.headline,
      body: preset.body,
      ctaLabel: preset.ctaLabel,
    });
  };

  return (
    <div className="min-h-screen w-full">
      <BandWipeTransition
        copy={copy}
        config={config}
        replayKey={replayKey}
        onRandomizeCopy={handleRandomizeCopy}
        className={className}
        controlsSlot={
          <BandWipeTweakStation
            config={config}
            onChange={setConfig}
            onReset={() => {
              setCopy(DEFAULT_TEXT_UI_COPY);
              setReplayKey((k) => k + 1);
            }}
          />
        }
      />
    </div>
  );
}
