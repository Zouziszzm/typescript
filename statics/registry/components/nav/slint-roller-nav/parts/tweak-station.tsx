'use client';

import React, { useCallback, useRef } from 'react';
import { DEFAULT_SLINT_CONFIG, NAV_VARIANTS } from './data';
import type {
  NavDockAlign,
  NavTriggerMode,
  NavVariantId,
  NavVariantTheme,
  RollerDirection,
  SlintNavConfig,
} from './types';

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
          {value}{unit}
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

const COLOR_FIELDS: { key: keyof NavVariantTheme; label: string }[] = [
  { key: 'surface', label: 'SURFACE' },
  { key: 'ink', label: 'INK' },
  { key: 'border', label: 'BORDER' },
  { key: 'burgerBg', label: 'MENU BG' },
  { key: 'burgerInk', label: 'MENU TEXT' },
  { key: 'itemHoverBg', label: 'ROW HOVER' },
  { key: 'stripePrimary', label: 'STRIPE A' },
  { key: 'stripeSecondary', label: 'STRIPE B' },
];

const TRIGGER_OPTIONS: { id: NavTriggerMode; label: string }[] = [
  { id: 'both', label: 'HOVER + CLICK' },
  { id: 'click', label: 'CLICK ONLY' },
  { id: 'hover', label: 'HOVER ONLY' },
];

const ALIGN_OPTIONS: { id: NavDockAlign; label: string }[] = [
  { id: 'left', label: 'TOP-LEFT' },
  { id: 'center', label: 'TOP-CENTER' },
  { id: 'right', label: 'TOP-RIGHT' },
];

const DIRECTION_OPTIONS: { id: RollerDirection; label: string }[] = [
  { id: 'rtl', label: 'R → L' },
  { id: 'ltr', label: 'L → R' },
];

export function SlintRollerTweakStation({
  config,
  onChange,
  isOpen,
  onToggleMenu,
}: {
  config: SlintNavConfig;
  onChange: React.Dispatch<React.SetStateAction<SlintNavConfig>>;
  isOpen: boolean;
  onToggleMenu: () => void;
}) {
  const update = <K extends keyof SlintNavConfig>(key: K, val: SlintNavConfig[K]) => {
    onChange((prev) => ({ ...prev, [key]: val }));
  };

  const selectVariant = (id: NavVariantId) => {
    onChange((prev) => ({
      ...prev,
      variant: id,
      theme: { ...NAV_VARIANTS[id] },
    }));
  };

  const updateThemeColor = (key: keyof NavVariantTheme, color: string) => {
    onChange((prev) => ({
      ...prev,
      theme: { ...prev.theme, [key]: color },
    }));
  };

  return (
    <div className="border border-[#141414]/20 bg-[#fbf9f5]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141414]/15 px-4 py-2.5">
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.08em] text-[#141414] uppercase">
          <span className="font-semibold">SLINT ROLLER NAV // TWEAK STATION</span>
          <span className="text-[#141414]/40">|</span>
          <span className="text-[#141414]/65">LIVE AT PAGE TOP</span>
        </div>
        <div className="flex items-center gap-3">
          <BracketBtn active={isOpen} onClick={onToggleMenu}>
            {isOpen ? 'CLOSE NAVBAR' : 'OPEN NAVBAR'}
          </BracketBtn>
          <BracketBtn active={false} onClick={() => onChange(DEFAULT_SLINT_CONFIG)}>
            RESET
          </BracketBtn>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#141414]/15 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="space-y-4 p-4 lg:col-span-6">
          <div className="space-y-1.5">
            <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
              01 // STYLED-COMPONENTS VARIANT PRESET
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {(Object.keys(NAV_VARIANTS) as NavVariantId[]).map((id) => (
                <BracketBtn key={id} active={config.variant === id} onClick={() => selectVariant(id)}>
                  {NAV_VARIANTS[id].label}
                </BracketBtn>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
              02 // NAVBAR CUSTOM COLORS (HEX)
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

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <div className="space-y-1">
              <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
                03 // TRIGGER
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-1">
                {TRIGGER_OPTIONS.map((m) => (
                  <BracketBtn key={m.id} active={config.triggerMode === m.id} onClick={() => update('triggerMode', m.id)}>
                    {m.label}
                  </BracketBtn>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
                04 // TOP DOCK
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-1">
                {ALIGN_OPTIONS.map((a) => (
                  <BracketBtn key={a.id} active={config.dockAlign === a.id} onClick={() => update('dockAlign', a.id)}>
                    {a.label}
                  </BracketBtn>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="font-mono text-[9px] tracking-[0.1em] text-[#141414]/50 uppercase">
                05 // ROLLER SPIN
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-1">
                {DIRECTION_OPTIONS.map((d) => (
                  <BracketBtn key={d.id} active={config.rollerDirection === d.id} onClick={() => update('rollerDirection', d.id)}>
                    {d.label}
                  </BracketBtn>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-4 sm:grid-cols-3 lg:col-span-6">
          <BrutalistScrubber label="BOX WIDTH" value={config.boxWidth} min={260} max={480} step={5} unit="px" onChange={(v) => update('boxWidth', v)} />
          <BrutalistScrubber label="HEADER HEIGHT" value={config.headerHeight} min={44} max={76} step={1} unit="px" onChange={(v) => update('headerHeight', v)} />
          <BrutalistScrubber label="LOGO CELL" value={config.logoWidth} min={80} max={160} step={2} unit="px" onChange={(v) => update('logoWidth', v)} />
          <BrutalistScrubber label="ROLLER SPEED" value={config.rollerDuration} min={3} max={28} step={1} unit="s" onChange={(v) => update('rollerDuration', v)} />
          <BrutalistScrubber label="TRACK HEIGHT" value={config.trackHeight} min={12} max={32} step={2} unit="px" onChange={(v) => update('trackHeight', v)} />
          <BrutalistScrubber label="STRIPE PITCH" value={config.stripePitch} min={12} max={30} step={2} unit="px" onChange={(v) => update('stripePitch', v)} />
          <BrutalistScrubber label="GSAP EXPAND" value={config.expandDuration} min={0.2} max={1.2} step={0.05} unit="s" onChange={(v) => update('expandDuration', v)} />
          <BrutalistScrubber label="ROW PADDING" value={config.itemPaddingY} min={6} max={18} step={1} unit="px" onChange={(v) => update('itemPaddingY', v)} />
          <BrutalistScrubber label="HOVER INDENT" value={config.itemIndentHover} min={18} max={38} step={2} unit="px" onChange={(v) => update('itemIndentHover', v)} />
        </div>
      </div>
    </div>
  );
}
