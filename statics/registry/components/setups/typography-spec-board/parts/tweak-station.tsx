"use client";

import React from "react";
import { MODULAR_RATIOS, type ScaleMode, type UnitType } from "./tokens";
import { MAX_VIEWPORT, MIN_VIEWPORT } from "./typography-math";
import { BracketButton, BrutalistScrubber } from "./ui-primitives";
import { GoogleFontPickerRow } from "./google-font-picker";

export interface TweakStationProps {
  activeUnit: UnitType;
  setActiveUnit: (unit: UnitType) => void;
  scaleMode: ScaleMode;
  setScaleMode: (mode: ScaleMode) => void;
  baseSizePx: number;
  setBaseSizePx: (px: number) => void;
  selectedRatio: number;
  setSelectedRatio: (ratio: number) => void;
  viewportWidth: number;
  setViewportWidth: (vw: number) => void;
  displayFamily: string;
  onSelectDisplayFamily: (family: string) => void;
  serifFamily: string;
  onSelectSerifFamily: (family: string) => void;
  sansFamily: string;
  onSelectSansFamily: (family: string) => void;
  monoFamily: string;
  onSelectMonoFamily: (family: string) => void;
  customSampleText: string;
  setCustomSampleText: (text: string) => void;
  copiedKey: string | null;
  onCopyMarkdown: () => void;
  onResetDefaults: () => void;
}

export function TweakStation({
  activeUnit,
  setActiveUnit,
  scaleMode,
  setScaleMode,
  baseSizePx,
  setBaseSizePx,
  selectedRatio,
  setSelectedRatio,
  viewportWidth,
  setViewportWidth,
  displayFamily,
  onSelectDisplayFamily,
  serifFamily,
  onSelectSerifFamily,
  sansFamily,
  onSelectSansFamily,
  monoFamily,
  onSelectMonoFamily,
  customSampleText,
  setCustomSampleText,
  copiedKey,
  onCopyMarkdown,
  onResetDefaults,
}: TweakStationProps) {
  return (
    <div className="space-y-2 pt-2">
      <div className="flex items-center justify-between border-b border-[#e8e4dc] pb-2 font-mono text-xs uppercase tracking-wider">
        <span className="text-[#73706b]">/ TWEAK STATION</span>
        <div className="flex items-center gap-3">
          <BracketButton
            label={copiedKey === "quick-md" ? "COPIED MD" : "COPY DESIGN.MD"}
            onClick={onCopyMarkdown}
          />
          <BracketButton label="RESET DEFAULTS" onClick={onResetDefaults} />
        </div>
      </div>

      <div className="divide-y divide-[#e8e4dc] text-xs font-mono text-[#141414] border-b border-[#e8e4dc]">
        {/* 01: Unit & Scale Standard */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-2.5 items-center">
          <div className="sm:col-span-3 flex items-center gap-2 uppercase tracking-wider">
            <span className="text-[#a39e95]">01</span>
            <span className="font-semibold text-[#141414]">UNIT & SCALE</span>
          </div>
          <div className="sm:col-span-9 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            {(["px", "rem", "em", "%", "clamp", "responsive"] as UnitType[]).map((unit) => (
              <BracketButton
                key={unit}
                label={unit}
                active={activeUnit === unit}
                onClick={() => setActiveUnit(unit)}
              />
            ))}
            <span className="text-[#e8e4dc]">|</span>
            {[
              { id: "preset", label: "Reference Spec" },
              { id: "ratio", label: "Modular Ratio" },
              { id: "utopia", label: "Fluid Utopia" },
              { id: "tailwind", label: "Tailwind" },
            ].map((mode) => (
              <BracketButton
                key={mode.id}
                label={mode.label}
                active={scaleMode === mode.id}
                onClick={() => setScaleMode(mode.id as ScaleMode)}
              />
            ))}
          </div>
        </div>

        {/* 02: Scale Parameters & Viewport Custom Scrubbers */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-2.5 items-center">
          <div className="sm:col-span-3 flex items-center gap-2 uppercase tracking-wider">
            <span className="text-[#a39e95]">02</span>
            <span className="font-semibold text-[#141414]">SCALE & VIEWPORT</span>
          </div>
          <div className="sm:col-span-9 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[#73706b]">BASE:</span>
              <BrutalistScrubber
                value={baseSizePx}
                min={12}
                max={22}
                step={1}
                onChange={(val) => {
                  setBaseSizePx(val);
                  if (scaleMode === "preset") setScaleMode("ratio");
                }}
                formatValue={(v) => `${v}px`}
                widthClass="w-20"
              />
            </div>

            <span className="text-[#e8e4dc]">|</span>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[#73706b]">RATIO:</span>
              {MODULAR_RATIOS.map((r) => (
                <BracketButton
                  key={r.name}
                  label={r.label}
                  active={scaleMode === "ratio" && Math.abs(selectedRatio - r.ratio) < 0.005}
                  onClick={() => {
                    setScaleMode("ratio");
                    setSelectedRatio(r.ratio);
                  }}
                />
              ))}
            </div>

            {(activeUnit === "clamp" || activeUnit === "responsive") && (
              <>
                <span className="text-[#e8e4dc]">|</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#73706b]">VIEWPORT:</span>
                  <BrutalistScrubber
                    value={viewportWidth}
                    min={MIN_VIEWPORT}
                    max={MAX_VIEWPORT}
                    step={5}
                    onChange={setViewportWidth}
                    formatValue={(v) => `${v}px`}
                    widthClass="w-24"
                  />
                  {[375, 768, 1280, 1440].map((vw) => (
                    <BracketButton
                      key={vw}
                      label={`${vw}`}
                      active={viewportWidth === vw}
                      onClick={() => setViewportWidth(vw)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 03: Live Google Fonts API Role Selector */}
        <GoogleFontPickerRow
          displayFamily={displayFamily}
          onSelectDisplayFamily={onSelectDisplayFamily}
          serifFamily={serifFamily}
          onSelectSerifFamily={onSelectSerifFamily}
          sansFamily={sansFamily}
          onSelectSansFamily={onSelectSansFamily}
          monoFamily={monoFamily}
          onSelectMonoFamily={onSelectMonoFamily}
          customSampleText={customSampleText}
        />

        {/* 04: Custom Specimen Text */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-2.5 items-center">
          <div className="sm:col-span-3 flex items-center gap-2 uppercase tracking-wider">
            <span className="text-[#a39e95]">04</span>
            <span className="font-semibold text-[#141414]">PREVIEW TEXT</span>
          </div>
          <div className="sm:col-span-9 flex items-center gap-3">
            <input
              type="text"
              placeholder="Type custom specimen text to preview across all tokens..."
              value={customSampleText}
              onChange={(e) => setCustomSampleText(e.target.value)}
              className="flex-1 bg-transparent border-b border-[#d3cdc3] focus:border-[#141414] text-[#141414] placeholder:text-[#a39e95] py-0.5 text-xs font-mono focus:outline-none"
            />
            {customSampleText && (
              <BracketButton label="CLEAR" onClick={() => setCustomSampleText("")} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
