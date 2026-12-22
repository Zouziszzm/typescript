'use client';

import React, { useRef, useState } from 'react';
import StippleClickRipple, {
  type StippleClickRippleHandle,
} from './component';
import { DEFAULT_STIPPLE_RIPPLE_CONFIG } from './parts/data';
import { StippleClickRippleTweakStation } from './parts/tweak-station';
import type {
  StippleClickRippleConfig,
  StippleClickRippleProps,
} from './parts/types';

export default function StippleClickRipplePreview({
  className = '',
}: StippleClickRippleProps) {
  const [config, setConfig] = useState<StippleClickRippleConfig>(
    DEFAULT_STIPPLE_RIPPLE_CONFIG
  );
  const [replayKey, setReplayKey] = useState(0);
  const rippleRef = useRef<StippleClickRippleHandle | null>(null);

  return (
    <div className="w-full space-y-4">
      <StippleClickRipple
        ref={rippleRef}
        config={config}
        replayKey={replayKey}
        className={className}
      />
      <StippleClickRippleTweakStation
        config={config}
        onChange={setConfig}
        onPulseCenter={() => {
          setReplayKey((prev) => prev + 1);
          rippleRef.current?.pulseCenter();
        }}
      />
    </div>
  );
}
