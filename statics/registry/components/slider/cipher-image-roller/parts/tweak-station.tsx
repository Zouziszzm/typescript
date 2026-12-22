'use client';

import React, { useCallback, useRef, useState } from 'react';
import { CIPHER_THEMES, DEFAULT_CIPHER_CONFIG } from './data';
import type { CipherRollerConfig, CipherThemeId } from './types';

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
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (next: number) => void;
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
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
        <span className="text-[#6f6b64]">{label}</span>
        <span className="tabular-nums text-[#141414]">
          {value}
          {suffix}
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

export interface CipherRollerTweakStationProps {
  config: CipherRollerConfig;
  onChange: (next: CipherRollerConfig) => void;
  onReplay: () => void;
  onRandomizeQuotes?: () => void;
  onReset: () => void;
}

export function CipherRollerTweakStation({
  config,
  onChange,
  onReplay,
  onRandomizeQuotes,
  onReset,
}: CipherRollerTweakStationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = config;
  const themeKeys = Object.keys(CIPHER_THEMES) as CipherThemeId[];

  if (!isOpen) {
    return (
      <div className="mt-6 flex items-center">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          className="group inline-flex cursor-pointer items-center gap-2.5 border border-[#e5e0d6] bg-[#faf8f4] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#141414] transition-colors hover:border-[#141414]"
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
    <div className="mt-6 border border-[#e5e0d6] bg-[#faf8f4] p-4 font-mono text-[#141414]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] pb-3">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-expanded={true}
          className="flex cursor-pointer items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#6f6b64] transition-colors hover:text-[#141414]"
        >
          <span className="inline-block h-2 w-2 bg-[#6d1e1a]" />
          <span>Tweak Station · WebGL Image Roller</span>
          <span className="text-[#141414]">[−]</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {onRandomizeQuotes && (
            <BracketButton onClick={onRandomizeQuotes}>
              Shuffle Titles
            </BracketButton>
          )}
          <BracketButton onClick={onReplay}>Replay Spiral</BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_CIPHER_CONFIG);
              onReset();
            }}
          >
            Reset
          </BracketButton>
          <BracketButton onClick={() => setIsOpen(false)}>Close</BracketButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Scrubber
          label="Scroll Distortion"
          value={config.scrollDistortion}
          min={0}
          max={1.5}
          step={0.05}
          onChange={(scrollDistortion) =>
            onChange({ ...config, scrollDistortion })
          }
        />
        <Scrubber
          label="RGB Shift"
          value={config.rgbShift}
          min={0}
          max={1.5}
          step={0.05}
          onChange={(rgbShift) => onChange({ ...config, rgbShift })}
        />
        <Scrubber
          label="Ellipse Tilt"
          value={config.tiltDeg}
          min={-45}
          max={45}
          step={1}
          suffix="°"
          onChange={(tiltDeg) => onChange({ ...config, tiltDeg })}
        />
        <Scrubber
          label="Orbit Radius X"
          value={config.radiusXRatio}
          min={0.18}
          max={0.38}
          step={0.005}
          onChange={(radiusXRatio) => onChange({ ...config, radiusXRatio })}
        />
        <Scrubber
          label="Orbit Radius Y"
          value={config.radiusYRatio}
          min={0.18}
          max={0.38}
          step={0.005}
          onChange={(radiusYRatio) => onChange({ ...config, radiusYRatio })}
        />
        <Scrubber
          label="Card Size"
          value={config.cardWidthRatio}
          min={0.12}
          max={0.24}
          step={0.005}
          onChange={(cardWidthRatio) =>
            onChange({ ...config, cardWidthRatio })
          }
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Theme:
          </span>
          {themeKeys.map((key) => {
            const preset = CIPHER_THEMES[key];
            return (
              <BracketButton
                key={preset.id}
                active={theme.id === preset.id}
                onClick={() => onChange({ ...config, theme: preset })}
              >
                {preset.label}
              </BracketButton>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f6b64]">
            Auto-Orbit:
          </span>
          {[
            { label: 'Paused', val: 0 },
            { label: 'Slow', val: 0.06 },
            { label: 'Cruise', val: 0.18 },
          ].map((opt) => (
            <BracketButton
              key={opt.label}
              active={Math.abs(config.autoOrbitSpeed - opt.val) < 0.01}
              onClick={() =>
                onChange({ ...config, autoOrbitSpeed: opt.val })
              }
            >
              {opt.label}
            </BracketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
