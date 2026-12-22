import {
  DEFAULT_TOKENS,
  MODULAR_RATIOS,
  type ScaleMode,
  type TypographyToken,
  type UnitType,
} from "./tokens";
import { buildFontFamilyCss, buildGoogleFontsCssImport } from "./google-fonts";

export const MIN_VIEWPORT = 375;
export const MAX_VIEWPORT = 1440;

export function computeRawPx(
  token: TypographyToken,
  scaleMode: ScaleMode,
  baseSizePx: number,
  selectedRatio: number
): number {
  if (scaleMode === "preset") return token.presetPx;
  if (scaleMode === "tailwind") return token.tailwindPx;
  if (scaleMode === "utopia") {
    return Math.round(baseSizePx * Math.pow(1.333, token.ratioStep));
  }
  return Math.round(baseSizePx * Math.pow(selectedRatio, token.ratioStep));
}

export function computeLineHeightPx(
  token: TypographyToken,
  currentFontSizePx: number,
  scaleMode: ScaleMode,
  activeUnit: UnitType
): number {
  if (scaleMode === "preset" && activeUnit !== "responsive" && activeUnit !== "clamp") {
    return token.presetLineHeightPx;
  }
  const rawLh = currentFontSizePx * token.lineHeightMultiplier;
  return Math.max(16, Math.round(rawLh / 4) * 4);
}

export function computeClampFormula(
  token: TypographyToken,
  maxPx: number,
  baseSizePx: number,
  viewportWidth: number
): { formula: string; currentPx: number; minPx: number } {
  const mobileRatio = 1.2;
  const minPx =
    token.ratioStep > 0
      ? Math.max(16, Math.round(baseSizePx * Math.pow(mobileRatio, token.ratioStep * 0.85)))
      : Math.max(12, Math.round(maxPx * 0.92));

  const actualMin = Math.min(minPx, maxPx);
  const actualMax = Math.max(minPx, maxPx);

  const minRem = (actualMin / 16).toFixed(2).replace(/\.00$/, "");
  const maxRem = (actualMax / 16).toFixed(2).replace(/\.00$/, "");

  if (actualMin === actualMax) {
    return { formula: `${maxRem}rem`, currentPx: actualMax, minPx: actualMin };
  }

  const slope = (actualMax - actualMin) / (MAX_VIEWPORT - MIN_VIEWPORT);
  const yIntersection = -MIN_VIEWPORT * slope + actualMin;
  const yIntersectionRem = (yIntersection / 16).toFixed(2);
  const slopeVw = (slope * 100).toFixed(2);

  const formula = `clamp(${minRem}rem, ${yIntersectionRem}rem + ${slopeVw}vw, ${maxRem}rem)`;

  const clampedVw = Math.min(Math.max(viewportWidth, MIN_VIEWPORT), MAX_VIEWPORT);
  const progress = (clampedVw - MIN_VIEWPORT) / (MAX_VIEWPORT - MIN_VIEWPORT);
  const currentPx = Math.round(actualMin + progress * (actualMax - actualMin));

  return { formula, currentPx, minPx: actualMin };
}

export function formatTokenSize(
  token: TypographyToken,
  activeUnit: UnitType,
  scaleMode: ScaleMode,
  baseSizePx: number,
  selectedRatio: number,
  viewportWidth: number
): string {
  const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);

  switch (activeUnit) {
    case "px":
      return `${rawPx} px`;
    case "rem":
      return `${Number((rawPx / 16).toFixed(3))} rem`;
    case "em":
      return `${Number((rawPx / baseSizePx).toFixed(2))} em`;
    case "%":
      return `${Math.round((rawPx / baseSizePx) * 100)}%`;
    case "clamp":
      return computeClampFormula(token, rawPx, baseSizePx, viewportWidth).formula;
    case "responsive":
      return `${computeClampFormula(token, rawPx, baseSizePx, viewportWidth).currentPx} px`;
    default:
      return `${rawPx} px`;
  }
}

export function formatTokenLineHeight(
  token: TypographyToken,
  activeUnit: UnitType,
  scaleMode: ScaleMode,
  baseSizePx: number,
  selectedRatio: number,
  viewportWidth: number
): string {
  const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);
  const effectivePx =
    activeUnit === "clamp" || activeUnit === "responsive"
      ? computeClampFormula(token, rawPx, baseSizePx, viewportWidth).currentPx
      : rawPx;
  const lhPx = computeLineHeightPx(token, effectivePx, scaleMode, activeUnit);

  switch (activeUnit) {
    case "rem":
      return `${Number((lhPx / 16).toFixed(3))} rem`;
    case "em":
      return `${Number((lhPx / effectivePx).toFixed(2))} em`;
    case "%":
      return `${Math.round((lhPx / effectivePx) * 100)}%`;
    default:
      return `${lhPx} px`;
  }
}

export function buildDesignMarkdown(params: {
  activeUnit: UnitType;
  scaleMode: ScaleMode;
  baseSizePx: number;
  selectedRatio: number;
  viewportWidth: number;
  displayFamily: string;
  serifFamily: string;
  sansFamily: string;
  monoFamily: string;
}): string {
  const {
    activeUnit,
    scaleMode,
    baseSizePx,
    selectedRatio,
    viewportWidth,
    displayFamily,
    serifFamily,
    sansFamily,
    monoFamily,
  } = params;

  const ratioInfo = MODULAR_RATIOS.find((r) => Math.abs(r.ratio - selectedRatio) < 0.005);
  const ratioName = ratioInfo ? ratioInfo.name : `${selectedRatio}`;
  const cssImport = buildGoogleFontsCssImport([displayFamily, serifFamily, sansFamily, monoFamily]);

  let md = `# Design System — Typography Specification (design.md)\n\n`;
  md += `> Typographic scale and token system establishing rules for readability, 4px baseline rhythm, and visual harmony.\n`;
  md += `> **Scale Mode**: ${scaleMode.toUpperCase()} | **Base Size**: ${baseSizePx}px | **Modular Ratio**: ${ratioName} (${selectedRatio}) | **Unit**: ${activeUnit.toUpperCase()}\n\n`;

  md += `## 1. Google Fonts Typeface Architecture\n\n`;
  md += `| Role | CSS Custom Property | Google Font Family | Assigned Categories |\n`;
  md += `|:---|:---|:---|:---|\n`;
  md += `| **Display / Headings** | \`--font-display\` | ${displayFamily} | H1, H2, H3, H4 |\n`;
  md += `| **Serif / Subtitles** | \`--font-serif\` | ${serifFamily} | Subtitles1–2 |\n`;
  md += `| **Sans / Reading** | \`--font-sans\` | ${sansFamily} | H5, H6, Body1–2 |\n`;
  md += `| **Mono / UI** | \`--font-mono\` | ${monoFamily} | Caption1–2, Button1–2 |\n\n`;

  md += `## 2. Typography Tokens Specification\n\n`;
  md += `| Token | Category | Size (${activeUnit}) | Desktop (px) | Mobile Min (px) | Weight | Line Height (4px Grid) | Tracking | Usage |\n`;
  md += `|:---|:---|:---|:---|:---|:---|:---|:---|:---|\n`;

  DEFAULT_TOKENS.forEach((token) => {
    const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);
    const { minPx } = computeClampFormula(token, rawPx, baseSizePx, viewportWidth);
    const sizeStr = formatTokenSize(token, activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth);
    const lhStr = formatTokenLineHeight(token, activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth);
    md += `| **${token.label}** | ${token.category} | \`${sizeStr}\` | \`${rawPx}px\` | \`${minPx}px\` | ${token.weightName} (${token.weightNumber}) | \`${lhStr}\` | \`${token.tracking}\` | ${token.usageDescription} |\n`;
  });

  md += `\n## 3. CSS Custom Properties (\`:root\`)\n\n`;
  md += `\`\`\`css\n${cssImport}\n\n:root {\n  --font-display: ${buildFontFamilyCss(displayFamily, "sans-serif")};\n  --font-serif: ${buildFontFamilyCss(serifFamily, "serif")};\n  --font-sans: ${buildFontFamilyCss(sansFamily, "sans-serif")};\n  --font-mono: ${buildFontFamilyCss(monoFamily, "monospace")};\n\n`;
  DEFAULT_TOKENS.forEach((token) => {
    const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);
    const lhPx = computeLineHeightPx(token, rawPx, scaleMode, activeUnit);
    const { formula } = computeClampFormula(token, rawPx, baseSizePx, viewportWidth);
    const sizeVal =
      activeUnit === "clamp"
        ? formula
        : activeUnit === "rem"
        ? `${Number((rawPx / 16).toFixed(3))}rem`
        : `${rawPx}px`;
    md += `  --font-${token.id}-size: ${sizeVal};\n`;
    md += `  --font-${token.id}-weight: ${token.weightNumber};\n`;
    md += `  --font-${token.id}-line-height: ${lhPx}px;\n`;
  });
  md += `}\n\`\`\`\n`;

  return md;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildFigmaSvgSheet(params: {
  activeUnit: UnitType;
  scaleMode: ScaleMode;
  baseSizePx: number;
  selectedRatio: number;
  viewportWidth: number;
  displayFamily: string;
  serifFamily: string;
  sansFamily: string;
  monoFamily: string;
  customSampleText?: string;
}): string {
  const {
    activeUnit,
    scaleMode,
    baseSizePx,
    selectedRatio,
    viewportWidth,
    displayFamily,
    serifFamily,
    sansFamily,
    monoFamily,
    customSampleText = "",
  } = params;

  const width = 1200;
  const padX = 56;
  const rowGap = 24;

  let y = 56;
  const elements: string[] = [];

  // Header
  elements.push(
    `<text x="${padX}" y="${y + 14}" font-family="${escapeXml(monoFamily)}" font-size="12" font-weight="600" letter-spacing="1.5" fill="#73706B">TYPOGRAPHY SPEC SHEET · FIGMA READY</text>`
  );
  elements.push(
    `<text x="${width - padX}" y="${y + 14}" text-anchor="end" font-family="${escapeXml(monoFamily)}" font-size="12" font-weight="400" fill="#A39E95">SCALE: ${escapeXml(scaleMode.toUpperCase())} · BASE: ${baseSizePx}PX · RATIO: ${selectedRatio}</text>`
  );
  y += 32;
  elements.push(`<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#E8E4DC" stroke-width="1" />`);
  y += 28;

  // Font pairing summary
  elements.push(
    `<text x="${padX}" y="${y + 12}" font-family="${escapeXml(monoFamily)}" font-size="12" font-weight="600" fill="#141414">DISPLAY: ${escapeXml(displayFamily)}   |   SERIF: ${escapeXml(serifFamily)}   |   SANS: ${escapeXml(sansFamily)}   |   MONO: ${escapeXml(monoFamily)}</text>`
  );
  y += 36;

  // 3-Font Pairing Preview Box
  const previewBoxH = 196;
  elements.push(
    `<rect x="${padX}" y="${y}" width="${width - padX * 2}" height="${previewBoxH}" fill="#FBF9F5" stroke="#E8E4DC" stroke-width="1" />`
  );
  const headlineText = customSampleText.trim() || "Visual Harmony";
  elements.push(
    `<text x="${padX + 28}" y="${y + 64}" font-family="${escapeXml(displayFamily)}" font-size="48" font-weight="600" letter-spacing="-1" fill="#141414">${escapeXml(headlineText)}</text>`
  );
  elements.push(
    `<text x="${padX + 28}" y="${y + 104}" font-family="${escapeXml(serifFamily)}" font-size="20" font-weight="600" fill="#4A4742">Editorial contrast and typographic rhythm across every scale.</text>`
  );
  elements.push(
    `<text x="${padX + 28}" y="${y + 140}" font-family="${escapeXml(sansFamily)}" font-size="14" font-weight="400" fill="#73706B">Pair an expressive display headline with a refined serif subtext and a crisp sans-serif description.</text>`
  );
  elements.push(
    `<text x="${padX + 28}" y="${y + 174}" font-family="${escapeXml(monoFamily)}" font-size="11" font-weight="400" fill="#A39E95">TIP: SELECT ANY TEXT LAYER BELOW AND CLICK + IN FIGMA TEXT STYLES TO SAVE IT</text>`
  );
  y += previewBoxH + 40;

  // Token rows
  DEFAULT_TOKENS.forEach((token) => {
    const rawPx = computeRawPx(token, scaleMode, baseSizePx, selectedRatio);
    const effectivePx =
      activeUnit === "clamp" || activeUnit === "responsive"
        ? computeClampFormula(token, rawPx, baseSizePx, viewportWidth).currentPx
        : rawPx;
    const lhPx = computeLineHeightPx(token, effectivePx, scaleMode, activeUnit);
    const sizeStr = formatTokenSize(token, activeUnit, scaleMode, baseSizePx, selectedRatio, viewportWidth);

    const family =
      token.role === "display"
        ? displayFamily
        : token.role === "serif"
        ? serifFamily
        : token.role === "mono"
        ? monoFamily
        : sansFamily;

    const rowHeight = Math.max(56, Math.round(effectivePx * 1.15) + 20);
    const specimenText = customSampleText.trim() || token.displayGlyph;
    const textY = y + Math.round(rowHeight * 0.65);

    elements.push(
      `<text x="${padX}" y="${textY}" font-family="${escapeXml(family)}" font-size="${effectivePx}" font-weight="${token.weightNumber}" fill="#141414">${escapeXml(specimenText)}</text>`
    );
    elements.push(
      `<text x="${width - padX}" y="${y + 24}" text-anchor="end" font-family="${escapeXml(monoFamily)}" font-size="12" font-weight="600" fill="#141414">${escapeXml(token.label)} · ${escapeXml(family)}</text>`
    );
    elements.push(
      `<text x="${width - padX}" y="${y + 42}" text-anchor="end" font-family="${escapeXml(monoFamily)}" font-size="11" font-weight="400" fill="#73706B">${escapeXml(sizeStr)} · ${lhPx}px LH · ${token.weightNumber} · ${escapeXml(token.tracking)}</text>`
    );

    y += rowHeight;
    elements.push(`<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#E8E4DC" stroke-width="1" />`);
    y += rowGap;
  });

  const totalHeight = y + 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" fill="none">
  <rect width="${width}" height="${totalHeight}" fill="#FFFFFF" />
  ${elements.join("\n  ")}
</svg>`;
}
