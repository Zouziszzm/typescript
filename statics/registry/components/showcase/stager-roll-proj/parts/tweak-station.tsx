'use client';

import React, { useCallback, useRef } from 'react';
import { DEFAULT_STAGER_CONFIG, STAGER_PRESETS } from './data';
import type { StagerDirection, StagerPresetId, StagerRollConfig, StagerTheme } from './types';

function BrutalistScrubber({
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
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(max, Number((value + step).toFixed(3))));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(min, Number((value - step).toFixed(3))));
          }
        }}
        className="group relative flex h-5 cursor-ew-resize items-center outline-none"
      >
        <div className="h-px w-full bg-[#141414]/20 transition-colors group-hover:bg-[#141414]/40" />
        <div className="pointer-events-none absolute left-0 h-[2px] bg-[#141414]" style={{ width: `${pct}%` }} />
        <div
          className="pointer-events-none absolute top-1/2 h-3 w-[3px] -translate-x-1/2 -translate-y-1/2 bg-[#141414] transition-transform group-hover:scale-y-125"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function BracketBtn({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-0.5 cursor-pointer bg-transparent px-0.5 py-0.5 font-mono text-[10px] tracking-[0.06em] uppercase ${
        active ? 'font-bold text-[#141414]' : 'text-[#141414]/65'
      }`}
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

const COLOR_FIELDS: { key: keyof StagerTheme; label: string }[] = [
  { key: 'surface', label: 'SURFACE' },
  { key: 'ink', label: 'INK' },
  { key: 'accent', label: 'ACCENT' },
  { key: 'hoverInk', label: 'HOVER INK' },
];

const DIRECTION_OPTIONS: { id: StagerDirection; label: string }[] = [
  { id: 'rtl', label: 'R → L' },
  { id: 'ltr', label: 'L → R' },
];

export function StagerRollTweakStation({
  config,
  onChange,
  isPinned,
  onTogglePin,
  onAutoPin,
  onReset,
}: {
  config: StagerRollConfig;
  onChange: React.Dispatch<React.SetStateAction<StagerRollConfig>>;
  isPinned: boolean;
  onTogglePin: () => void;
  onAutoPin: () => void;
  onReset: () => void;
}) {
  const HOVER_PREVIEW_KEYS = new Set<keyof StagerRollConfig>([
    'direction',
    'trackDuration',
    'stripeOpacity',
    'staggerMs',
    'revealDuration',
    'hoverPadY',
    'thumbWidth',
    'thumbGap',
  ]);

  const update = <K extends keyof StagerRollConfig>(key: K, val: StagerRollConfig[K]) => {
    onChange((prev) => ({ ...prev, [key]: val }));
    if (HOVER_PREVIEW_KEYS.has(key)) {
      onAutoPin();
    }
  };

  const selectPreset = (id: StagerPresetId) => {
    onChange((prev) => ({
      ...prev,
      preset: id,
      theme: { ...STAGER_PRESETS[id] },
    }));
    onAutoPin();
  };

  const updateThemeColor = (key: keyof StagerTheme, color: string) => {
    onChange((prev) => ({
      ...prev,
      theme: { ...prev.theme, [key]: color },
    }));
    if (key === 'accent' || key === 'hoverInk') {
      onAutoPin();
    }
  };

  return (
    <div className="mt-6 border border-[#141414]/20 bg-[#fbf9f5]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141414]/15 px-4 py-2.5">
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.08em] text-[#141414] uppercase">
          <span className="font-semibold">STAGER ROLL PROJ // TWEAK STATION</span>
          <span className="text-[#141414]/40">|</span>
          <span className="text-[#141414]/65">HOVER ROW OR PIN TO INSPECT</span>
        </div>
        <div className="flex items-center gap-3">
          <BracketBtn active={isPinned} onClick={onTogglePin}>
            {isPinned ? 'UNPIN ROW 01' : 'PIN ROW 01'}
          </BracketBtn>
          <BracketBtn
            active={false}
            onClick={() => {
              onChange({ ...DEFAULT_STAGER_CONFIG, theme: { ...DEFAULT_STAGER_CONFIG.theme } });
              onReset();
            }}
          >
            RESET
          </BracketBtn>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#141414]/15 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="space-y-4 p-4 lg:col-span-6">
          <div className="space-y-1.5">
            <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
              01 // THEME PRESET
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {(Object.keys(STAGER_PRESETS) as StagerPresetId[]).map((id) => (
                <BracketBtn key={id} active={config.preset === id} onClick={() => selectPreset(id)}>
                  {STAGER_PRESETS[id].label}
                </BracketBtn>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
              02 // CUSTOM COLORS (HEX)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {COLOR_FIELDS.map(({ key, label }) => {
                const val = String(config.theme[key]);
                return (
                  <div
                    key={key}
                    className="flex items-center gap-2 border border-[#141414]/15 px-2 py-1 focus-within:border-[#141414]"
                  >
                    <span
                      className="h-3 w-3 shrink-0 border border-[#141414]/30"
                      style={{ backgroundColor: val }}
                    />
                    <div className="min-w-0 flex-1 font-mono text-[9px] leading-tight">
                      <div className="truncate text-[#141414]/50">{label}</div>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateThemeColor(key, e.target.value)}
                        spellCheck={false}
                        className="w-full bg-transparent font-semibold text-[#141414] uppercase outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
              03 // STRIPE TRACK DIRECTION
            </div>
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              {DIRECTION_OPTIONS.map((d) => (
                <BracketBtn key={d.id} active={config.direction === d.id} onClick={() => update('direction', d.id)}>
                  {d.label}
                </BracketBtn>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-4 sm:grid-cols-4 lg:col-span-6">
          <BrutalistScrubber
            label="TRACK SPEED"
            value={config.trackDuration}
            min={4}
            max={40}
            step={1}
            unit="s"
            onChange={(v) => update('trackDuration', v)}
          />
          <BrutalistScrubber
            label="STRIPE OPACITY"
            value={config.stripeOpacity}
            min={0.02}
            max={0.2}
            step={0.01}
            onChange={(v) => update('stripeOpacity', v)}
          />
          <BrutalistScrubber
            label="STAGGER DELAY"
            value={config.staggerMs}
            min={0}
            max={120}
            step={5}
            unit="ms"
            onChange={(v) => update('staggerMs', v)}
          />
          <BrutalistScrubber
            label="REVEAL DUR"
            value={config.revealDuration}
            min={0.1}
            max={0.6}
            step={0.05}
            unit="s"
            onChange={(v) => update('revealDuration', v)}
          />
          <BrutalistScrubber
            label="ROW PAD Y"
            value={config.rowPadY}
            min={10}
            max={28}
            step={1}
            unit="px"
            onChange={(v) => update('rowPadY', v)}
          />
          <BrutalistScrubber
            label="HOVER PAD Y"
            value={config.hoverPadY}
            min={14}
            max={36}
            step={1}
            unit="px"
            onChange={(v) => update('hoverPadY', v)}
          />
          <BrutalistScrubber
            label="THUMB WIDTH"
            value={config.thumbWidth}
            min={56}
            max={120}
            step={2}
            unit="px"
            onChange={(v) => update('thumbWidth', v)}
          />
          <BrutalistScrubber
            label="THUMB GAP"
            value={config.thumbGap}
            min={0}
            max={12}
            step={1}
            unit="px"
            onChange={(v) => update('thumbGap', v)}
          />
        </div>
      </div>
    </div>
  );
}

