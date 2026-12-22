'use client';

import React, { useRef, useState } from 'react';
import TornPaperVeilPreloader, {
  type TornPaperVeilHandle,
} from './component';
import { DEFAULT_VEIL_CONFIG } from './parts/data';
import { TornPaperVeilTweakStation } from './parts/tweak-station';
import type {
  TornPaperVeilConfig,
  TornPaperVeilPreloaderProps,
} from './parts/types';

export default function TornPaperVeilPreloaderPreview({
  className = '',
}: TornPaperVeilPreloaderProps) {
  const [config, setConfig] = useState<TornPaperVeilConfig>(DEFAULT_VEIL_CONFIG);
  const [replayKey, setReplayKey] = useState(0);
  const veilRef = useRef<TornPaperVeilHandle | null>(null);

  return (
    <div className="w-full space-y-4">
      <TornPaperVeilPreloader
        ref={veilRef}
        config={config}
        replayKey={replayKey}
        className={className}
      />
      <TornPaperVeilTweakStation
        config={config}
        onChange={setConfig}
        onReplayBoot={() => {
          if (config.holdMidFlight) {
            setConfig((prev) => ({ ...prev, holdMidFlight: false }));
          }
          setReplayKey((prev) => prev + 1);
        }}
        onSweepTear={() => {
          if (config.holdMidFlight) {
            setConfig((prev) => ({ ...prev, holdMidFlight: false }));
          }
          veilRef.current?.sweepTear();
        }}
      />
    </div>
  );
}
