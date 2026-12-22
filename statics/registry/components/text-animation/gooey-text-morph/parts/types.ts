export type GooeyEase = 'Out' | 'power2.out' | 'power3.out' | 'expo.out';

export interface GooeyTheme {
  id: string;
  label: string;
  bg: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
}

export interface GooeyTextMorphConfig {
  /** Initial SVG Gaussian blur stdDeviation (bleibtgleich.dev default: 50) */
  blurAmount: number;
  /** feColorMatrix alpha multiplier (bleibtgleich.dev default: 20) */
  gooIntensity: number;
  /** feColorMatrix alpha offset (bleibtgleich.dev default: -8) */
  gooOffset: number;
  /** Reveal duration in seconds (bleibtgleich.dev durL: 1.2) */
  duration: number;
  /** Hide duration in seconds (bleibtgleich.dev durS: 0.4) */
  hideDuration: number;
  /** Delay before reveal in seconds */
  delay: number;
  /** Per-line stagger in seconds (bleibtgleich.dev default: 0.1) */
  stagger: number;
  /** GSAP easing */
  ease: GooeyEase;
  /** Color theme */
  theme: GooeyTheme;
}

export interface GooeyPhraseTab {
  id: string;
  label: string;
  eyebrow: string;
  lines: string[];
  caption: string;
}

export interface GooeyTextMorphProps {
  /** Single text block or lines to reveal */
  text?: string;
  /** Optional interactive tabs/phrases to morph between */
  phrases?: GooeyPhraseTab[];
  /** Controlled visibility state */
  visible?: boolean;
  /** Trigger reveal when scrolled into view */
  revealOnScroll?: boolean;
  /** Config overrides */
  config?: Partial<GooeyTextMorphConfig>;
  /** Increment to replay the animation */
  replayKey?: number;
  /** Additional class names */
  className?: string;
}
