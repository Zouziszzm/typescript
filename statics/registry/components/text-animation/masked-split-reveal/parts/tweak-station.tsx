'use client';

import React, { useCallback, useRef } from 'react';
import { DEFAULT_TEXT_REVEAL_CONFIG } from './data';
import type { MaskedSplitRevealConfig, SplitRevealMode } from './types';

function BracketButton({
  children,
  active = false,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-1 bg-transparent px-1 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141414] cursor-pointer"
    >
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0'
        }`}
      >
        [
      </span>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0'
        }`}
      >
        ]
      </span>
    </button>
  );
}

function Scrubber({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const raw = min + ratio * (max - min);
      const stepped = Math.round(raw / step) * step;
      const decimals = (step.toString().split('.')[1] || '').length;
      onChange(Number(Math.max(min, Math.min(max, stepped)).toFixed(decimals)));
    },
    [min, max, step, onChange]
  );

  return (
    <div className="space-y-1.5 select-none">
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em]">
        <span className="text-[#141414]/65 uppercase">{label}</span>
        <span className="font-semibold text-[#141414] tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromClientX(e.clientX);
        }}
        className="relative h-5 cursor-ew-resize flex items-center"
      >
        <div className="h-[2px] w-full bg-[#141414]/15" />
        <div
          className="absolute left-0 h-[2px] bg-[#141414]"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute h-3 w-2 bg-[#141414] -translate-x-1/2"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function MaskedSplitTweakStation({
  config,
  onChange,
  onReplay,
  onReset,
}: {
  config: MaskedSplitRevealConfig;
  onChange: (next: MaskedSplitRevealConfig) => void;
  onReplay: () => void;
  onReset: () => void;
}) {
  const modes: { id: SplitRevealMode; label: string }[] = [
    { id: 'lines', label: 'LINES' },
    { id: 'chars-per-line', label: 'CHARS / LINE' },
    { id: 'words', label: 'WORDS' },
  ];

  const eases: MaskedSplitRevealConfig['ease'][] = [
    'expo.out',
    'power4.out',
    'power3.out',
  ];

  return (
    <div className="mt-4 border border-[#e8e4dc] bg-[#fbf9f5] p-4 font-mono text-[11px] text-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e4dc] pb-3">
        <div className="flex items-center gap-2 uppercase tracking-[0.08em] text-[#141414]/70">
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station · Masked Split Reveal</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BracketButton onClick={onReplay}>Replay Reveal</BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_TEXT_REVEAL_CONFIG);
              onReset();
            }}
          >
            Reset
          </BracketButton>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Scrubber
          label="Duration"
          value={config.duration}
          min={0.4}
          max={1.8}
          step={0.05}
          unit="s"
          onChange={(v) => onChange({ ...config, duration: v })}
        />
        <Scrubber
          label="Stagger"
          value={config.stagger}
          min={0.01}
          max={0.12}
          step={0.005}
          unit="s"
          onChange={(v) => onChange({ ...config, stagger: v })}
        />
        <Scrubber
          label="Line Overlap"
          value={config.lineOverlap}
          min={0.1}
          max={1.2}
          step={0.05}
          unit="s"
          onChange={(v) => onChange({ ...config, lineOverlap: v })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e4dc] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] uppercase tracking-[0.06em] text-[#141414]/60">
            Split Mode:
          </span>
          {modes.map((m) => (
            <BracketButton
              key={m.id}
              active={config.mode === m.id}
              onClick={() => onChange({ ...config, mode: m.id })}
            >
              {m.label}
            </BracketButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] uppercase tracking-[0.06em] text-[#141414]/60">
            Ease:
          </span>
          {eases.map((easeName) => (
            <BracketButton
              key={easeName}
              active={config.ease === easeName}
              onClick={() => onChange({ ...config, ease: easeName })}
            >
              {easeName}
            </BracketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
