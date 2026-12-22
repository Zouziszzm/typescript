"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  DEFAULT_TOKENS,
  type FontRole,
  type ScaleMode,
  type TypographyToken,
  type UnitType,
} from "./parts/tokens";
import {
  buildFontFamilyCss,
  buildGoogleFontsCssImport,
} from "./parts/google-fonts";
import {
  buildDesignMarkdown,
  buildFigmaSvgSheet,
  computeClampFormula,
  computeLineHeightPx,
  computeRawPx,
  formatTokenLineHeight,
  formatTokenSize,
} from "./parts/typography-math";
import { BracketButton, SpecCard } from "./parts/ui-primitives";
import { TweakStation } from "./parts/tweak-station";

export interface TypographySpecBoardProps {
  initialUnit?: UnitType;
  initialScaleMode?: ScaleMode;
  initialBasePx?: number;
  initialRatio?: number;
  initialDisplayFamily?: string;
  initialSerifFamily?: string;
  initialSansFamily?: string;
  initialMonoFamily?: string;
}

export default function TypographySpecBoard({
  initialUnit = "px",
  initialScaleMode = "preset",
  initialBasePx = 16,
  initialRatio = 1.333,
  initialDisplayFamily = "Inter",
  initialSerifFamily = "Playfair Display",
  initialSansFamily = "Inter",
  initialMonoFamily = "JetBrains Mono",
}: TypographySpecBoardProps) {
  const [activeUnit, setActiveUnit] = useState<UnitType>(initialUnit);
  const [scaleMode, setScaleMode] = useState<ScaleMode>(initialScaleMode);
  const [baseSizePx, setBaseSizePx] = useState<number>(initialBasePx);
  const [selectedRatio, setSelectedRatio] = useState<number>(initialRatio);

  const [displayFamily, setDisplayFamily] = useState<string>(initialDisplayFamily);
  const [serifFamily, setSerifFamily] = useState<string>(initialSerifFamily);
  const [sansFamily, setSansFamily] = useState<string>(initialSansFamily);
  const [monoFamily, setMonoFamily] = useState<string>(initialMonoFamily);

  const [customSampleText, setCustomSampleText] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"spec" | "specimen" | "export">("spec");
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const dynamicGoogleFontCss = useMemo(
    () => buildGoogleFontsCssImport([displayFamily, serifFamily, sansFamily, monoFamily]),
    [displayFamily, serifFamily, sansFamily, monoFamily]
  );

  const getFontForRole = useCallback(
    (role: FontRole): string => {
      if (role === "display") return buildFontFamilyCss(displayFamily, "sans-serif");
      if (role === "serif") return buildFontFamilyCss(serifFamily, "serif");
      if (role === "mono") return buildFontFamilyCss(monoFamily, "monospace");
      return buildFontFamilyCss(sansFamily, "sans-serif");
    },
    [displayFamily, serifFamily, sansFamily, monoFamily]
  );

  const getRenderFontSizePx = useCallback(
    (token: TypographyToken): number => {
      const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);
      if (activeUnit === "clamp" || activeUnit === "responsive") {
        return computeClampFormula(token, rawPx, baseSizePx, viewportWidth).currentPx;
      }
      return rawPx;
    },
    [activeUnit, baseSizePx, scaleMode, selectedRatio, viewportWidth]
  );

  const getRenderLhPx = useCallback(
    (token: TypographyToken, px: number) => computeLineHeightPx(token, px, scaleMode, activeUnit),
    [scaleMode, activeUnit]
  );

  const getSizeLabel = useCallback(
    (token: TypographyToken) =>
      formatTokenSize(token, activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth),
    [activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth]
  );

  const getLhLabel = useCallback(
    (token: TypographyToken) =>
      formatTokenLineHeight(token, activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth),
    [activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth]
  );

  const headingTokens = useMemo(() => DEFAULT_TOKENS.filter((t) => t.category === "headings"), []);
  const subtitleTokens = useMemo(() => DEFAULT_TOKENS.filter((t) => t.category === "subtitles"), []);
  const captionTokens = useMemo(() => DEFAULT_TOKENS.filter((t) => t.category === "captions"), []);
  const bodyTokens = useMemo(() => DEFAULT_TOKENS.filter((t) => t.category === "body"), []);
  const buttonTokens = useMemo(() => DEFAULT_TOKENS.filter((t) => t.category === "buttons"), []);

  const markdownOutput = useMemo(
    () =>
      buildDesignMarkdown({
        activeUnit,
        scaleMode,
        baseSizePx,
        selectedRatio,
        viewportWidth,
        displayFamily,
        serifFamily,
        sansFamily,
        monoFamily,
      }),
    [activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth, displayFamily, serifFamily, sansFamily, monoFamily]
  );

  const figmaSvgOutput = useMemo(
    () =>
      buildFigmaSvgSheet({
        activeUnit,
        scaleMode,
        baseSizePx,
        selectedRatio,
        viewportWidth,
        displayFamily,
        serifFamily,
        sansFamily,
        monoFamily,
        customSampleText,
      }),
    [
      activeUnit,
      scaleMode,
      baseSizePx,
      selectedRatio,
      viewportWidth,
      displayFamily,
      serifFamily,
      sansFamily,
      monoFamily,
      customSampleText,
    ]
  );

  const handleDownloadMarkdown = useCallback(() => {
    const blob = new Blob([markdownOutput], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "design.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [markdownOutput]);

  const handleDownloadFigmaSvg = useCallback(() => {
    const blob = new Blob([figmaSvgOutput], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "typography-spec-sheet.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [figmaSvgOutput]);

  const handleCopy = useCallback((key: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }, []);

  const sharedCardProps = {
    customSampleText,
    getFontFamily: (t: TypographyToken) => getFontForRole(t.role),
    getRenderPx: getRenderFontSizePx,
    getRenderLhPx,
    getSizeLabel,
    getLhLabel,
  };

  return (
    <div
      className="w-full bg-transparent text-[#141414]"
      style={{ fontFamily: buildFontFamilyCss(sansFamily, "sans-serif") }}
    >
      <style>{dynamicGoogleFontCss}</style>

      <div className="space-y-8">
        {/* TOP BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e4dc] pb-4">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
            <span className="text-[#141414] font-semibold">TOKENS</span>
            <span className="text-[#a39e95]">→</span>
            <span className="text-[#73706b]">TYPOGRAPHY</span>
            <span className="text-[#a39e95]">|</span>
            <span className="text-[#73706b]">
              {displayFamily} / {serifFamily} / {sansFamily} / {monoFamily}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <BracketButton label="COMPOSITION BOARD" active={activeTab === "spec"} onClick={() => setActiveTab("spec")} />
            <BracketButton label="LIVE SPECIMEN" active={activeTab === "specimen"} onClick={() => setActiveTab("specimen")} />
            <BracketButton label="DESIGN.MD" active={activeTab === "export"} onClick={() => setActiveTab("export")} />
            <span className="text-[#a39e95]">|</span>
            <BracketButton
              label={copiedKey === "figma-svg" ? "COPIED FOR FIGMA" : "COPY FOR FIGMA"}
              onClick={() => handleCopy("figma-svg", figmaSvgOutput)}
            />
            <BracketButton label="DOWNLOAD .SVG" onClick={handleDownloadFigmaSvg} />
            <BracketButton label="DOWNLOAD DESIGN.MD" active onClick={handleDownloadMarkdown} />
          </div>
        </div>

        {/* 1. COMPOSITION BOARD (3-COLUMN BENTO) */}
        {activeTab === "spec" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <SpecCard title="Typography" fontLabel={displayFamily} tokens={headingTokens} isHeadingCard {...sharedCardProps} />
            <div className="flex flex-col gap-6">
              <SpecCard title="Subtitles" fontLabel={serifFamily} tokens={subtitleTokens} {...sharedCardProps} />
              <SpecCard title="Captions" fontLabel={monoFamily} tokens={captionTokens} {...sharedCardProps} />
            </div>
            <div className="flex flex-col gap-6">
              <SpecCard title="Body" fontLabel={sansFamily} tokens={bodyTokens} {...sharedCardProps} />
              <SpecCard title="Buttons" fontLabel={monoFamily} tokens={buttonTokens} {...sharedCardProps} />
            </div>
          </div>
        )}

        {/* TAB 2: LIVE EDITORIAL SPECIMEN */}
        {activeTab === "specimen" && (
          <div className="bg-white border border-[#e8e4dc] p-8 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e4dc] pb-3 font-mono text-xs uppercase tracking-widest">
              <span className="text-[#141414]">01 / LIVE TYPOGRAPHIC HIERARCHY</span>
              <span className="text-[#a39e95]">
                DISPLAY: {displayFamily} · SERIF: {serifFamily} · SANS: {sansFamily} · MONO: {monoFamily}
              </span>
            </div>
            <div className="space-y-4">
              <div style={{ fontFamily: getFontForRole("mono"), fontSize: `${getRenderFontSizePx(captionTokens[0])}px` }} className="uppercase tracking-widest text-[#73706b]">
                [CAPTION 1 — PROPORTIONAL SCALE & 4PX BASELINE RHYTHM]
              </div>
              <h1 style={{ fontFamily: getFontForRole("display"), fontSize: `${getRenderFontSizePx(headingTokens[0])}px`, fontWeight: headingTokens[0].weightNumber, lineHeight: 1.1 }} className="text-[#141414]">
                Visual Harmony
              </h1>
              <p style={{ fontFamily: getFontForRole("serif"), fontSize: `${getRenderFontSizePx(subtitleTokens[0])}px`, fontWeight: subtitleTokens[0].weightNumber }} className="text-[#73706b] max-w-2xl">
                Subtitles1 — Typography is a systemic set of rules governing scale, weight, and vertical rhythm for readability across all viewports.
              </p>
              <p style={{ fontFamily: getFontForRole("sans"), fontSize: `${getRenderFontSizePx(bodyTokens[0])}px`, lineHeight: 1.5 }} className="text-[#141414] max-w-[65ch] pt-2">
                Body1 — High-craft digital interfaces rely on a triad of typefaces: an expressive display voice for headlines, an ultra-legible sans-serif for long-form reading, and a technical monospace for tabular specifications.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: DESIGN.MD MARKDOWN PREVIEW */}
        {activeTab === "export" && (
          <div className="bg-white border border-[#e8e4dc] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e4dc] pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#141414]">/ DESIGN.MD SPECIFICATION</span>
              <div className="flex items-center gap-3">
                <BracketButton label={copiedKey === "full-md" ? "COPIED" : "COPY MARKDOWN"} onClick={() => handleCopy("full-md", markdownOutput)} />
                <BracketButton label="DOWNLOAD DESIGN.MD" active onClick={handleDownloadMarkdown} />
              </div>
            </div>
            <pre className="p-4 font-mono text-xs overflow-x-auto leading-relaxed max-h-[420px] border border-[#e8e4dc] bg-[#fbf9f5] text-[#141414]">
              {markdownOutput}
            </pre>
          </div>
        )}

        {/* 2. COMPACT TWEAK STATION */}
        <TweakStation
          activeUnit={activeUnit}
          setActiveUnit={setActiveUnit}
          scaleMode={scaleMode}
          setScaleMode={setScaleMode}
          baseSizePx={baseSizePx}
          setBaseSizePx={setBaseSizePx}
          selectedRatio={selectedRatio}
          setSelectedRatio={setSelectedRatio}
          viewportWidth={viewportWidth}
          setViewportWidth={setViewportWidth}
          displayFamily={displayFamily}
          onSelectDisplayFamily={setDisplayFamily}
          serifFamily={serifFamily}
          onSelectSerifFamily={setSerifFamily}
          sansFamily={sansFamily}
          onSelectSansFamily={setSansFamily}
          monoFamily={monoFamily}
          onSelectMonoFamily={setMonoFamily}
          customSampleText={customSampleText}
          setCustomSampleText={setCustomSampleText}
          copiedKey={copiedKey}
          onCopyMarkdown={() => handleCopy("quick-md", markdownOutput)}
          onResetDefaults={() => {
            setActiveUnit("px");
            setScaleMode("preset");
            setBaseSizePx(16);
            setSelectedRatio(1.333);
            setViewportWidth(1280);
            setDisplayFamily(initialDisplayFamily);
            setSerifFamily(initialSerifFamily);
            setSansFamily(initialSansFamily);
            setMonoFamily(initialMonoFamily);
            setCustomSampleText("");
          }}
        />
      </div>
    </div>
  );
}
