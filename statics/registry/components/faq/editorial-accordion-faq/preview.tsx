'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import EditorialAccordionFaq from './component';
import { DEFAULT_FAQ_CONFIG, DEFAULT_FAQ_GROUPS } from './parts/data';
import { FaqTweakStation } from './parts/tweak-station';
import type {
  EditorialAccordionFaqProps,
  EditorialFaqConfig,
  FaqGroup,
} from './parts/types';

export default function EditorialAccordionFaqPreview({
  className,
}: EditorialAccordionFaqProps) {
  const [config, setConfig] = useState<EditorialFaqConfig>(DEFAULT_FAQ_CONFIG);
  const [groups, setGroups] = useState<FaqGroup[]>(DEFAULT_FAQ_GROUPS);

  useEffect(() => {
    const picked = pickRandomDotaHeroLines(5);
    setGroups([
      {
        id: 'general',
        code: '(A)',
        label: 'Dota 2 · Radiant',
        items: picked.slice(0, 3).map((entry, i) => ({
          id: `dota-a-${i}`,
          index: `0${i + 1}`,
          question: `${entry.hero} — Hero Inquiry`,
          answer: entry.line,
        })),
      },
      {
        id: 'dire',
        code: '(B)',
        label: 'Dota 2 · Dire',
        items: picked.slice(3, 5).map((entry, i) => ({
          id: `dota-b-${i}`,
          index: `0${i + 1}`,
          question: `${entry.hero} — Hero Inquiry`,
          answer: entry.line,
        })),
      },
    ]);
  }, []);

  return (
    <div className="w-full">
      <EditorialAccordionFaq
        groups={groups}
        config={config}
        className={className}
      />
      <FaqTweakStation config={config} onChange={setConfig} />
    </div>
  );
}
