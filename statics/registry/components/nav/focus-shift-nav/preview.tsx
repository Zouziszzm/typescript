'use client';

import React, { useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import FocusShiftNav from './component';
import { DEFAULT_MARKETS } from './parts/data';
import type { FocusMarket } from './parts/types';

export default function FocusShiftNavPreview() {
  const [markets] = useState<FocusMarket[]>(() => {
    const picked = pickRandomDotaHeroLines(DEFAULT_MARKETS.length);
    return DEFAULT_MARKETS.map((market, idx) => ({
      ...market,
      label: picked[idx]?.hero ?? market.label,
    }));
  });

  const [activeMarketId, setActiveMarketId] = useState<string>(
    () => markets[0]?.id ?? DEFAULT_MARKETS[0].id
  );

  return (
    <FocusShiftNav
      brandName="STATICS"
      markets={markets}
      activeMarketId={activeMarketId}
      contactBlocks={[
        { heading: 'Radiant Keep', detail: 'Ancient Way 01, Sector 7' },
        { heading: 'Direct', detail: 'team@statics.dev' },
      ]}
      onMarketChange={(market) => {
        setActiveMarketId(market.id);
      }}
    />
  );
}
