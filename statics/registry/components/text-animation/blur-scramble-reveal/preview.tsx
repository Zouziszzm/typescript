'use client';

import React, { useState } from 'react';
import { pickRandomTextRevealPreset } from '@/lib/preview-quotes';
import BlurScrambleReveal from './component';
import {
  DEFAULT_BLUR_SCRAMBLE_CONFIG,
  OIMACHI_DEFAULT_BLOCKS,
} from './parts/data';
import { BlurScrambleTweakStation } from './parts/tweak-station';
import type {
  BlurScrambleBlockItem,
  BlurScrambleConfig,
  BlurScrambleRevealProps,
} from './parts/types';

function injectSerifItalics(sentence: string): string {
  const words = sentence.split(/\s+/);
  if (words.length < 4) return sentence;
  const accentIdx = Math.min(words.length - 2, Math.max(1, Math.floor(words.length * 0.35)));
  return words
    .map((w, i) => (i === accentIdx ? `*${w}*` : w))
    .join(' ');
}

export default function BlurScrambleRevealPreview({
  className,
}: BlurScrambleRevealProps) {
  const [config, setConfig] = useState<BlurScrambleConfig>(
    DEFAULT_BLUR_SCRAMBLE_CONFIG
  );
  const [replayKey, setReplayKey] = useState(0);
  const [blocks, setBlocks] = useState<BlurScrambleBlockItem[]>(
    OIMACHI_DEFAULT_BLOCKS
  );

  const handleRandomizeCopy = () => {
    const p1 = pickRandomTextRevealPreset();
    const p2 = pickRandomTextRevealPreset();
    setBlocks([
      {
        id: 'hero',
        eyebrow: `01 · ${p1.eyebrow}`,
        text: `${injectSerifItalics(p1.headline)} *${p1.ctaLabel}.*`,
        variant: 'h1',
      },
      {
        id: 'work',
        eyebrow: `02 · ${p1.eyebrow} — VERSE II`,
        text: injectSerifItalics(p1.body),
        variant: 'h2',
      },
      {
        id: 'craft',
        eyebrow: `03 · ${p2.eyebrow}`,
        text: injectSerifItalics(p2.headline),
        variant: 'h2',
      },
      {
        id: 'lab',
        eyebrow: `04 · ${p2.eyebrow} — VERSE II`,
        text: injectSerifItalics(p2.body),
        variant: 'body-lg',
      },
    ]);
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="w-full">
      <BlurScrambleTweakStation
        config={config}
        onChange={setConfig}
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => {
          setBlocks(OIMACHI_DEFAULT_BLOCKS);
          setReplayKey((k) => k + 1);
        }}
        onRandomizeQuote={handleRandomizeCopy}
      />

      <div className="mt-4 border border-[#e8e4dc]">
        <BlurScrambleReveal
          blocks={blocks}
          config={config}
          replayKey={replayKey}
          className={className}
        />
      </div>
    </div>
  );
}
