'use client';

import React, { useCallback, useRef } from 'react';
import { DEFAULT_FLUID_CONFIG, FLUID_BACKDROPS, FLUID_THEMES } from './data';
import type { FluidMaskRevealConfig } from './types';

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
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
        <span className="text-[#6f6b64]">{label}</span>
        <span className="text-[#141414]">{value}</span>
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

export function FluidMaskRevealTweakStation({
  config,
  onChange,
}: {
  config: FluidMaskRevealConfig;
  onChange: (next: FluidMaskRevealConfig) => void;
}) {
  return (
    <div className="mt-6 border border-[#e5e0d6] bg-[#faf8f4] p-4 font-mono text-[#141414]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] pb-3">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#6f6b64]">
          WebGL2 Fluid Mask Controls
        </span>
        <BracketButton onClick={() => onChange(DEFAULT_FLUID_CONFIG)}>
          Reset
        </BracketButton>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Scrubber
          label="Brush Radius"
          value={config.radius}
          min={0.001}
          max={0.015}
          step={0.001}
          onChange={(radius) => onChange({ ...config, radius })}
        />
        <Scrubber
          label="Decay"
          value={config.decay}
          min={0.3}
          max={3.5}
          step={0.1}
          onChange={(decay) => onChange({ ...config, decay })}
        />
        <Scrubber
          label="Spread"
          value={config.spread}
          min={0.2}
          max={0.95}
          step={0.05}
          onChange={(spread) => onChange({ ...config, spread })}
        />
        <Scrubber
          label="FBM Wobble"
          value={config.wobble}
          min={0}
          max={6}
          step={0.2}
          onChange={(wobble) => onChange({ ...config, wobble })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">Backdrop:</span>
          {FLUID_BACKDROPS.map((backdrop) => (
            <BracketButton
              key={backdrop.id}
              active={config.backdrop.id === backdrop.id}
              onClick={() => onChange({ ...config, backdrop })}
            >
              {backdrop.label}
            </BracketButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">Mask:</span>
          {FLUID_THEMES.map((theme) => (
            <BracketButton
              key={theme.id}
              active={config.theme.id === theme.id}
              onClick={() => onChange({ ...config, theme })}
            >
              {theme.label}
            </BracketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
