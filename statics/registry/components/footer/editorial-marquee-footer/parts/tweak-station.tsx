'use client';

import React, { useCallback, useRef } from 'react';
import { DEFAULT_FOOTER_CONFIG } from './data';
import type { EditorialFooterConfig, MarqueeDirection } from './types';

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

export function FooterTweakStation({
  config,
  onChange,
}: {
  config: EditorialFooterConfig;
  onChange: (next: EditorialFooterConfig) => void;
}) {
  const directions: { id: MarqueeDirection; label: string }[] = [
    { id: 'rtl', label: 'R → L' },
    { id: 'ltr', label: 'L → R' },
  ];

  return (
    <div className="mt-4 border border-[#e8e4dc] bg-[#fbf9f5] p-4 font-mono text-[11px] text-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e4dc] pb-3">
        <div className="flex items-center gap-2 uppercase tracking-[0.08em] text-[#141414]/70">
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station · Marquee Index Footer</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BracketButton
            active={config.marqueePaused}
            onClick={() => onChange({ ...config, marqueePaused: !config.marqueePaused })}
          >
            {config.marqueePaused ? 'Paused' : 'Pause Marquee'}
          </BracketButton>
          <BracketButton
            active={config.pauseOnHover}
            onClick={() => onChange({ ...config, pauseOnHover: !config.pauseOnHover })}
          >
            Hover Pause
          </BracketButton>
          <BracketButton
            active={config.showTopArrow}
            onClick={() => onChange({ ...config, showTopArrow: !config.showTopArrow })}
          >
            Top Arrow
          </BracketButton>
          <BracketButton
            active={config.showCreditLine}
            onClick={() => onChange({ ...config, showCreditLine: !config.showCreditLine })}
          >
            Credit Line
          </BracketButton>
          <BracketButton onClick={() => onChange(DEFAULT_FOOTER_CONFIG)}>
            Reset
          </BracketButton>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Scrubber
          label="Marquee Duration"
          value={config.marqueeDuration}
          min={8}
          max={70}
          step={2}
          unit="s"
          onChange={(v) => onChange({ ...config, marqueeDuration: v })}
        />
        <Scrubber
          label="Marquee Scale"
          value={config.marqueeScale}
          min={0.5}
          max={1.3}
          step={0.05}
          unit="x"
          onChange={(v) => onChange({ ...config, marqueeScale: v })}
        />
        <Scrubber
          label="Hover Link Speed"
          value={config.hoverSpeed}
          min={0.1}
          max={0.6}
          step={0.05}
          unit="s"
          onChange={(v) => onChange({ ...config, hoverSpeed: v })}
        />

        <div className="flex flex-col justify-end space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#141414]/65">
            Marquee Text
          </span>
          <input
            type="text"
            value={config.marqueeText}
            onChange={(e) =>
              onChange({ ...config, marqueeText: e.target.value || 'ALL ROADS LEAD TO ME®' })
            }
            className="border border-[#e8e4dc] bg-white px-2.5 py-1 text-xs text-[#141414] outline-none focus:border-[#141414]"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e4dc] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] uppercase tracking-[0.06em] text-[#141414]/60">
            Marquee Flow:
          </span>
          {directions.map((dir) => (
            <BracketButton
              key={dir.id}
              active={config.marqueeDirection === dir.id}
              onClick={() => onChange({ ...config, marqueeDirection: dir.id })}
            >
              {dir.label}
            </BracketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
