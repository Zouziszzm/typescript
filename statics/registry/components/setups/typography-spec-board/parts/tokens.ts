export type UnitType = "px" | "rem" | "em" | "%" | "clamp" | "responsive";
export type ScaleMode = "preset" | "ratio" | "utopia" | "tailwind";
export type FontRole = "display" | "sans" | "serif" | "mono";

export interface ModularRatio {
  name: string;
  ratio: number;
  label: string;
}

export const MODULAR_RATIOS: ModularRatio[] = [
  { name: "Minor Second", ratio: 1.067, label: "1.067" },
  { name: "Major Second", ratio: 1.125, label: "1.125" },
  { name: "Minor Third", ratio: 1.2, label: "1.200" },
  { name: "Major Third", ratio: 1.25, label: "1.250" },
  { name: "Perfect Fourth", ratio: 1.333, label: "1.333" },
  { name: "Augmented Fourth", ratio: 1.414, label: "1.414" },
  { name: "Perfect Fifth", ratio: 1.5, label: "1.500" },
  { name: "Golden Ratio", ratio: 1.618, label: "1.618" },
];

export interface TypographyToken {
  id: string;
  category: "headings" | "subtitles" | "body" | "captions" | "buttons";
  role: FontRole;
  label: string;
  displayGlyph: string;
  ratioStep: number;
  presetPx: number;
  presetLineHeightPx: number;
  tailwindPx: number;
  weightName: "regular" | "semibold";
  weightNumber: number;
  lineHeightMultiplier: number;
  tracking: string;
  usageDescription: string;
}

export const DEFAULT_TOKENS: TypographyToken[] = [
  { id: "h1", category: "headings", role: "display", label: "H1", displayGlyph: "H1", ratioStep: 6, presetPx: 96, presetLineHeightPx: 116, tailwindPx: 96, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.2, tracking: "-0.025em", usageDescription: "Primary hero headline and exhibition display title" },
  { id: "h2", category: "headings", role: "display", label: "H2", displayGlyph: "H2", ratioStep: 4.5, presetPx: 60, presetLineHeightPx: 60, tailwindPx: 60, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.0, tracking: "-0.02em", usageDescription: "Major section headline and page divider" },
  { id: "h3", category: "headings", role: "display", label: "H3", displayGlyph: "H3", ratioStep: 3.6, presetPx: 48, presetLineHeightPx: 48, tailwindPx: 48, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.0, tracking: "-0.015em", usageDescription: "Subsection header and feature block title" },
  { id: "h4", category: "headings", role: "display", label: "H4", displayGlyph: "H4", ratioStep: 2.8, presetPx: 36, presetLineHeightPx: 40, tailwindPx: 36, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.11, tracking: "-0.01em", usageDescription: "Card group title and modal header" },
  { id: "h5", category: "headings", role: "sans", label: "H5", displayGlyph: "H5", ratioStep: 1.5, presetPx: 24, presetLineHeightPx: 32, tailwindPx: 24, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.33, tracking: "-0.005em", usageDescription: "Item headline and specification subheader" },
  { id: "h6", category: "headings", role: "sans", label: "H6", displayGlyph: "H6", ratioStep: 0.8, presetPx: 20, presetLineHeightPx: 28, tailwindPx: 20, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.4, tracking: "0em", usageDescription: "Compact section lead and widget title" },
  { id: "subtitles-1", category: "subtitles", role: "serif", label: "Subtitles1", displayGlyph: "Subtitles1", ratioStep: 0, presetPx: 16, presetLineHeightPx: 24, tailwindPx: 16, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.5, tracking: "0em", usageDescription: "Primary subtitle and emphasized lead paragraph" },
  { id: "subtitles-2", category: "subtitles", role: "serif", label: "Subtitles2", displayGlyph: "Subtitles2", ratioStep: -0.5, presetPx: 14, presetLineHeightPx: 20, tailwindPx: 14, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.43, tracking: "0em", usageDescription: "Secondary subtitle and compact table header" },
  { id: "caption-1", category: "captions", role: "mono", label: "Caption1", displayGlyph: "Caption1", ratioStep: -1, presetPx: 12, presetLineHeightPx: 16, tailwindPx: 12, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.33, tracking: "0.01em", usageDescription: "Emphasized caption, overline tag, and metadata label" },
  { id: "caption-2", category: "captions", role: "mono", label: "Caption2", displayGlyph: "Caption2", ratioStep: -1, presetPx: 12, presetLineHeightPx: 16, tailwindPx: 12, weightName: "regular", weightNumber: 400, lineHeightMultiplier: 1.33, tracking: "0.01em", usageDescription: "Standard caption, timestamp, and secondary footnote" },
  { id: "body-1", category: "body", role: "sans", label: "Body1", displayGlyph: "Body1", ratioStep: 0, presetPx: 16, presetLineHeightPx: 24, tailwindPx: 16, weightName: "regular", weightNumber: 400, lineHeightMultiplier: 1.5, tracking: "0em", usageDescription: "Primary long-form reading copy (60–70ch measure)" },
  { id: "body-2", category: "body", role: "sans", label: "Body2", displayGlyph: "Body2", ratioStep: -0.5, presetPx: 14, presetLineHeightPx: 20, tailwindPx: 14, weightName: "regular", weightNumber: 400, lineHeightMultiplier: 1.43, tracking: "0em", usageDescription: "Secondary body text, descriptions, and sidebars" },
  { id: "button-1", category: "buttons", role: "mono", label: "Button1", displayGlyph: "Button1", ratioStep: 0, presetPx: 16, presetLineHeightPx: 24, tailwindPx: 16, weightName: "semibold", weightNumber: 600, lineHeightMultiplier: 1.5, tracking: "0.01em", usageDescription: "Primary interactive CTA button label" },
  { id: "button-2", category: "buttons", role: "mono", label: "Button2", displayGlyph: "Button2", ratioStep: -0.5, presetPx: 14, presetLineHeightPx: 20, tailwindPx: 14, weightName: "regular", weightNumber: 400, lineHeightMultiplier: 1.43, tracking: "0.01em", usageDescription: "Secondary button and compact toolbar action" },
];
