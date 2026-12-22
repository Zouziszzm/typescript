'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomTextRevealPreset } from '@/lib/preview-quotes';
import CharRollQuote, { DEFAULT_QUOTE_TEXT } from './component';

export default function CharRollQuotePreview() {
  const [intervalMs, setIntervalMs] = useState(850);
  const [rollDuration, setRollDuration] = useState(0.75);
  const [quote, setQuote] = useState<{ eyebrow: string; text: string }>({
    eyebrow: 'DOTA 2 · ABADDON',
    text: DEFAULT_QUOTE_TEXT,
  });

  const loadNewQuote = () => {
    const preset = pickRandomTextRevealPreset();
    setQuote({
      eyebrow: preset.eyebrow,
      text: preset.headline,
    });
  };

  useEffect(() => {
    loadNewQuote();
  }, []);

  return (
    <div className="w-full space-y-10">
      {/* Flush on page background — no window or border */}
      <div className="w-full space-y-5 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#73706b]">
          {quote.eyebrow}
        </p>
        <CharRollQuote
          text={quote.text}
          intervalMs={intervalMs}
          rollDuration={rollDuration}
        />
      </div>

      {/* Minimal Tweak Controls */}
      <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[#e8e4dc] pt-5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#73706b]">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3">
            <span>Interval: {intervalMs}ms</span>
            <input
              type="range"
              min={300}
              max={1800}
              step={50}
              value={intervalMs}
              onChange={(e) => setIntervalMs(Number(e.target.value))}
              className="accent-[#141414]"
            />
          </label>
          <label className="flex items-center gap-3">
            <span>Duration: {rollDuration.toFixed(2)}s</span>
            <input
              type="range"
              min={0.35}
              max={1.4}
              step={0.05}
              value={rollDuration}
              onChange={(e) => setRollDuration(Number(e.target.value))}
              className="accent-[#141414]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={loadNewQuote}
          className="cursor-pointer border border-[#e8e4dc] px-3 py-1.5 text-[#141414] transition-colors hover:border-[#141414]"
        >
          Random Quote ↻
        </button>
      </div>
    </div>
  );
}
