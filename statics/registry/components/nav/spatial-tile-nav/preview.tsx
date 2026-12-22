'use client';

import React, { useState } from 'react';
import SpatialTileNav from './component';
import type { SpatialRouteId } from './parts/types';

export default function SpatialTileNavPreview() {
  const [activeRoute, setActiveRoute] = useState<SpatialRouteId>('cases');

  return (
    <div className="w-full">
      <SpatialTileNav
        activeRoute={activeRoute}
        onRouteChange={setActiveRoute}
      />
    </div>
  );
}
