'use client';

import React, { useCallback, useRef } from 'react';
import { BLUR_SWAP_THEMES, DEFAULT_BLUR_SWAP_CONFIG } from './data';
import type { BlurSwapEase, BlurTextSwapConfig } from './types';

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
        <span className="text-[#141414]">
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

const EASE_OPTIONS: BlurSwapEase[] = ['power2.out', 'power3.out', 'expo.out'];

export function BlurTextSwapTweakStation({
  config,
  onChange,
  onNextSlide,
  onReset,
}: {
  config: BlurTextSwapConfig;
  onChange: (next: BlurTextSwapConfig) => void;
  onNextSlide: () => void;
  onReset: () => void;
}) {
  return (
    <div className="mt-6 border border-[#e5e0d6] bg-[#faf8f4] p-4 font-mono text-[#141414]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] pb-3">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#6f6b64]">
          Optical Blur Controls
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <BracketButton
            active={config.autoPlay}
            onClick={() => onChange({ ...config, autoPlay: !config.autoPlay })}
          >
            Auto-play: {config.autoPlay ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton onClick={onNextSlide}>Next Slide</BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_BLUR_SWAP_CONFIG);
              onReset();
            }}
          >
            Reset
          </BracketButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <Scrubber
          label="Blur Radius"
          value={config.blurPx}
          min={2}
          max={18}
          step={1}
          unit="px"
          onChange={(blurPx) => onChange({ ...config, blurPx })}
        />
        <Scrubber
          label="Defocus"
          value={config.blurInDuration}
          min={0.08}
          max={0.45}
          step={0.02}
          unit="s"
          onChange={(blurInDuration) => onChange({ ...config, blurInDuration })}
        />
        <Scrubber
          label="Hold"
          value={config.holdMs}
          min={40}
          max={320}
          step={20}
          unit="ms"
          onChange={(holdMs) => onChange({ ...config, holdMs })}
        />
        <Scrubber
          label="Resolve"
          value={config.resolveDuration}
          min={0.25}
          max={1.4}
          step={0.05}
          unit="s"
          onChange={(resolveDuration) => onChange({ ...config, resolveDuration })}
        />
        <Scrubber
          label="Stagger"
          value={config.staggerMs}
          min={0}
          max={120}
          step={5}
          unit="ms"
          onChange={(staggerMs) => onChange({ ...config, staggerMs })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] uppercase tracking-[0.12em] text-[#6f6b64]">
            Theme
          </span>
          {Object.values(BLUR_SWAP_THEMES).map((t) => (
            <BracketButton
              key={t.id}
              active={config.theme.id === t.id}
              onClick={() => onChange({ ...config, theme: t })}
            >
              {t.label}
            </BracketButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] uppercase tracking-[0.12em] text-[#6f6b64]">
            Ease
          </span>
          {EASE_OPTIONS.map((ease) => (
            <BracketButton
              key={ease}
              active={config.ease === ease}
              onClick={() => onChange({ ...config, ease })}
            >
              {ease}
            </BracketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
