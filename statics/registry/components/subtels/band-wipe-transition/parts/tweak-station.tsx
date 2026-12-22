'use client';

import React, { useCallback, useRef } from 'react';
import { BAND_TRANSITION_THEMES, DEFAULT_BAND_WIPE_CONFIG } from './data';
import type {
  BandOriginVertical,
  BandStaggerDirection,
  BandThemeId,
  BandTransitionEase,
  BandWipeTransitionConfig,
} from './types';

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
      className="group inline-flex cursor-pointer items-center gap-1 bg-transparent px-1 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141414]"
    >
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? 'translate-x-0 opacity-100'
            : '-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
        }`}
      >
        [
      </span>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={`inline-block transition-all duration-200 ease-out ${
          active
            ? 'translate-x-0 opacity-100'
            : 'translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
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
      const ratio = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
      );
      const raw = min + ratio * (max - min);
      const stepped = Math.round(raw / step) * step;
      const decimals = (step.toString().split('.')[1] || '').length;
      onChange(Number(Math.max(min, Math.min(max, stepped)).toFixed(decimals)));
    },
    [min, max, step, onChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  };

  return (
    <div className="flex flex-col gap-1.5 select-none">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
        <span className="text-[#6f6b64]">{label}</span>
        <span className="font-semibold text-[#141414] tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="relative h-4 cursor-ew-resize touch-none py-1.5"
      >
        <div className="h-[2px] w-full bg-[#e0dbd0]">
          <div className="h-full bg-[#141414]" style={{ width: `${pct}%` }} />
        </div>
        <div
          className="absolute top-1/2 h-2.5 w-1 -translate-x-1/2 -translate-y-1/2 bg-[#141414]"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function BandWipeTweakStation({
  config,
  onChange,
  onReset,
}: {
  config: BandWipeTransitionConfig;
  onChange: (next: BandWipeTransitionConfig) => void;
  onReset: () => void;
}) {
  const staggerDirections: { id: BandStaggerDirection; label: string }[] = [
    { id: 'end', label: 'BOTTOM → TOP (END)' },
    { id: 'start', label: 'TOP → BOTTOM (START)' },
    { id: 'center', label: 'CENTER OUT' },
    { id: 'edges', label: 'EDGES IN' },
  ];

  const origins: { id: BandOriginVertical; label: string }[] = [
    { id: '100%', label: 'BOTTOM EDGE (100%)' },
    { id: '0%', label: 'TOP EDGE (0%)' },
    { id: '50%', label: 'CENTER (50%)' },
  ];

  const eases: BandTransitionEase[] = [
    'power4.out',
    'power3.out',
    'expo.out',
    'none',
  ];

  const themeIds: BandThemeId[] = [
    'paper-to-slate',
    'paper-to-obsidian',
    'obsidian-to-paper',
  ];

  return (
    <div className="border border-[#e5e0d6] bg-[#faf8f4] p-5 font-mono text-[#141414]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] pb-3">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#6f6b64]">
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station · Horizontal Band Wipe</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BracketButton
            active={config.heroParallax}
            onClick={() =>
              onChange({ ...config, heroParallax: !config.heroParallax })
            }
          >
            Parallax: {config.heroParallax ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton
            active={config.headlineBlurOut}
            onClick={() =>
              onChange({ ...config, headlineBlurOut: !config.headlineBlurOut })
            }
          >
            Headline Blur: {config.headlineBlurOut ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_BAND_WIPE_CONFIG);
              onReset();
            }}
          >
            Reset
          </BracketButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Scrubber
          label="Horizontal Bands"
          value={config.bandCount}
          min={4}
          max={24}
          step={1}
          onChange={(bandCount) => onChange({ ...config, bandCount })}
        />
        <Scrubber
          label="Band Stagger"
          value={config.staggerEach}
          min={0.01}
          max={0.12}
          step={0.005}
          unit="s"
          onChange={(staggerEach) => onChange({ ...config, staggerEach })}
        />
        <Scrubber
          label="Scroll Span"
          value={config.scrollSpanPct}
          min={40}
          max={100}
          step={5}
          unit="% vh"
          onChange={(scrollSpanPct) => onChange({ ...config, scrollSpanPct })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Stagger Order:
          </span>
          {staggerDirections.map((d) => (
            <BracketButton
              key={d.id}
              active={config.staggerFrom === d.id}
              onClick={() => onChange({ ...config, staggerFrom: d.id })}
            >
              {d.label}
            </BracketButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Band Anchor:
          </span>
          {origins.map((o) => (
            <BracketButton
              key={o.id}
              active={config.bandOriginY === o.id}
              onClick={() => onChange({ ...config, bandOriginY: o.id })}
            >
              {o.label}
            </BracketButton>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Ease:
          </span>
          {eases.map((ease) => (
            <BracketButton
              key={ease}
              active={config.ease === ease}
              onClick={() => onChange({ ...config, ease })}
            >
              {ease}
            </BracketButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Palette:
          </span>
          {themeIds.map((id) => {
            const t = BAND_TRANSITION_THEMES[id];
            return (
              <BracketButton
                key={id}
                active={config.theme.id === id}
                onClick={() => onChange({ ...config, theme: t })}
              >
                {t.label}
              </BracketButton>
            );
          })}
        </div>
      </div>
    </div>
  );
}
