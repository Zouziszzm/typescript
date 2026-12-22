'use client';

import React from 'react';
import FluidMaskReveal from './component';
import { DEFAULT_FLUID_CONFIG } from './parts/data';
import type { FluidMaskRevealProps } from './parts/types';

export default function FluidMaskRevealPreview({
  className,
}: FluidMaskRevealProps) {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <FluidMaskReveal
        fullPage
        config={DEFAULT_FLUID_CONFIG}
        className={`h-screen w-screen ${className ?? ''}`}
      />
    </div>
  );
}
