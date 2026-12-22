'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  DEFAULT_STIPPLE_RIPPLE_CONFIG,
  STIPPLE_RIPPLE_THEMES,
} from './data';
import type {
  StippleClickRippleConfig,
  StippleRippleThemeId,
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
      className="group inline-flex cursor-pointer items-center gap-1 bg-transparent px-1 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#141414] uppercase"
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

  return (
    <div className="flex flex-col gap-1.5 select-none">
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.08em] uppercase">
        <span className="text-[#6f6b64]">{label}</span>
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

interface StippleClickRippleTweakStationProps {
  config: StippleClickRippleConfig;
  onChange: (next: StippleClickRippleConfig) => void;
  onPulseCenter: () => void;
}

export function StippleClickRippleTweakStation({
  config,
  onChange,
  onPulseCenter,
}: StippleClickRippleTweakStationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const themeIds = Object.keys(
    STIPPLE_RIPPLE_THEMES
  ) as StippleRippleThemeId[];

  if (!isOpen) {
    return (
      <div className="relative z-50 flex items-center">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          className="group inline-flex cursor-pointer items-center gap-2.5 border border-[#e5e0d6] bg-[#faf8f4] px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-[#141414] uppercase transition-colors hover:border-[#141414]"
        >
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station</span>
          <span className="text-[#6f6b64] transition-transform duration-200 group-hover:translate-x-0.5">
            [+]
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-50 border border-[#e5e0d6] bg-[#faf8f4] p-5 font-mono text-[#141414]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] pb-3">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-expanded={true}
          className="flex cursor-pointer items-center gap-2 text-[10px] tracking-[0.14em] text-[#6f6b64] uppercase transition-colors hover:text-[#141414]"
        >
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station · Stipple Click Ripple Ground</span>
          <span className="text-[#141414]">[−]</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <BracketButton onClick={onPulseCenter}>
            Pulse Center Ring
          </BracketButton>
          <BracketButton
            active={config.pointerWake}
            onClick={() =>
              onChange({ ...config, pointerWake: !config.pointerWake })
            }
          >
            Pointer Wake: {config.pointerWake ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_STIPPLE_RIPPLE_CONFIG);
              onPulseCenter();
            }}
          >
            Reset
          </BracketButton>
          <BracketButton onClick={() => setIsOpen(false)}>Close</BracketButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-6">
        <Scrubber
          label="Ring Lifetime"
          value={config.ringLifeMs}
          min={800}
          max={3200}
          step={100}
          unit="ms"
          onChange={(ringLifeMs) => onChange({ ...config, ringLifeMs })}
        />
        <Scrubber
          label="Wavefront Width"
          value={config.frontWidth}
          min={0.02}
          max={0.12}
          step={0.005}
          onChange={(frontWidth) => onChange({ ...config, frontWidth })}
        />
        <Scrubber
          label="Comet Tail"
          value={config.tailLength}
          min={0.05}
          max={0.55}
          step={0.02}
          onChange={(tailLength) => onChange({ ...config, tailLength })}
        />
        <Scrubber
          label="Cell Pitch"
          value={config.pitch}
          min={3}
          max={12}
          step={0.5}
          unit="px"
          onChange={(pitch) => onChange({ ...config, pitch })}
        />
        <Scrubber
          label="Dot Contrast"
          value={config.wakeDots}
          min={0.15}
          max={0.9}
          step={0.05}
          onChange={(wakeDots) => onChange({ ...config, wakeDots })}
        />
        <Scrubber
          label="Paper Grain"
          value={config.paperGrain}
          min={0}
          max={1}
          step={0.05}
          onChange={(paperGrain) => onChange({ ...config, paperGrain })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] tracking-[0.08em] text-[#6f6b64] uppercase">
            Paper Stock:
          </span>
          {themeIds.map((id) => {
            const t = STIPPLE_RIPPLE_THEMES[id];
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

        <span className="text-[10px] tracking-[0.08em] text-[#6f6b64] uppercase">
          Click anywhere on the page to spawn expanding stipple rings
        </span>
      </div>
    </div>
  );
}
