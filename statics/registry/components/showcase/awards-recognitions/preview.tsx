'use client';

import React, { useState } from 'react';
import AwardsRecognitions from './component';
import { AWARD_ITEMS, DEFAULT_AWARDS_CONFIG } from './parts/data';
import { AwardsRecognitionsTweakStation } from './parts/tweak-station';
import type { AwardsRecognitionsConfig, AwardsRecognitionsProps } from './parts/types';

export default function AwardsRecognitionsPreview({
  className,
}: AwardsRecognitionsProps) {
  const [config, setConfig] = useState<AwardsRecognitionsConfig>(DEFAULT_AWARDS_CONFIG);

  return (
    <div className="w-full">
      <AwardsRecognitions
        items={AWARD_ITEMS}
        config={config}
        className={className}
      />

      <AwardsRecognitionsTweakStation
        config={config}
        onChange={setConfig}
      />
    </div>
  );
}
