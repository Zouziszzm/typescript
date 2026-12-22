'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  DEFAULT_VEIL_CONFIG,
  VEIL_CADENCE_PRESETS,
  VEIL_THEMES,
} from './data';
import type {
  TornPaperVeilConfig,
  VeilCadencePresetId,
  VeilThemeId,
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

interface TornPaperVeilTweakStationProps {
  config: TornPaperVeilConfig;
  onChange: (next: TornPaperVeilConfig) => void;
  onReplayBoot: () => void;
  onSweepTear: () => void;
}

export function TornPaperVeilTweakStation({
  config,
  onChange,
  onReplayBoot,
  onSweepTear,
}: TornPaperVeilTweakStationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const presetKeys = Object.keys(VEIL_CADENCE_PRESETS) as VeilCadencePresetId[];
  const themeIds = Object.keys(VEIL_THEMES) as VeilThemeId[];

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
          <span>Tweak Station · Torn-Paper Veil Preloader</span>
          <span className="text-[#141414]">[−]</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <BracketButton onClick={onReplayBoot}>
            Replay Preloader (0→100)
          </BracketButton>
          <BracketButton onClick={onSweepTear}>
            Sweep Torn Curtain
          </BracketButton>
          <BracketButton
            active={config.holdMidFlight}
            onClick={() =>
              onChange({ ...config, holdMidFlight: !config.holdMidFlight })
            }
          >
            Hold Tear: {config.holdMidFlight ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton
            active={config.paperFusion}
            onClick={() =>
              onChange({ ...config, paperFusion: !config.paperFusion })
            }
          >
            Fusion: {config.paperFusion ? 'On' : 'Off'}
          </BracketButton>
          <BracketButton
            onClick={() => {
              onChange(DEFAULT_VEIL_CONFIG);
              onReplayBoot();
            }}
          >
            Reset
          </BracketButton>
          <BracketButton onClick={() => setIsOpen(false)}>Close</BracketButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-6">
        <Scrubber
          label="Tear Pulp Width"
          value={config.tearStripScale}
          min={0.3}
          max={2.2}
          step={0.05}
          unit="×"
          onChange={(tearStripScale) => onChange({ ...config, tearStripScale })}
        />
        <Scrubber
          label="Tear Jaggedness"
          value={config.tearJaggedness}
          min={0.2}
          max={2.4}
          step={0.05}
          unit="×"
          onChange={(tearJaggedness) => onChange({ ...config, tearJaggedness })}
        />
        <Scrubber
          label="Wipe Duration"
          value={config.wipeDuration}
          min={0.6}
          max={2.4}
          step={0.05}
          unit="s"
          onChange={(wipeDuration) => onChange({ ...config, wipeDuration })}
        />
        <Scrubber
          label="Cast Shadow"
          value={config.shadowStrength}
          min={0}
          max={0.35}
          step={0.01}
          onChange={(shadowStrength) => onChange({ ...config, shadowStrength })}
        />
        <Scrubber
          label="Deckle Rim"
          value={config.deckleStrength}
          min={0}
          max={0.25}
          step={0.01}
          onChange={(deckleStrength) => onChange({ ...config, deckleStrength })}
        />
        <Scrubber
          label="Rest Hold (78%)"
          value={config.holdDuration}
          min={0.05}
          max={1.2}
          step={0.05}
          unit="s"
          onChange={(holdDuration) => onChange({ ...config, holdDuration })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e0d6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] tracking-[0.08em] text-[#6f6b64] uppercase">
            Odometer Cadence:
          </span>
          {presetKeys.map((presetKey) => {
            const preset = VEIL_CADENCE_PRESETS[presetKey];
            return (
              <BracketButton
                key={presetKey}
                active={config.cadencePreset === presetKey}
                onClick={() =>
                  onChange({ ...config, cadencePreset: presetKey })
                }
              >
                {preset.label}
              </BracketButton>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] tracking-[0.08em] text-[#6f6b64] uppercase">
            Paper Stock:
          </span>
          {themeIds.map((id) => {
            const t = VEIL_THEMES[id];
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
