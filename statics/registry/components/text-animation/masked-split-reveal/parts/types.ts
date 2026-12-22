export type SplitRevealMode = 'lines' | 'chars-per-line' | 'words';

export type TextThemeId = 'editorial-light' | 'obsidian-ink' | 'warm-paper';

export interface TextRevealTheme {
  id: TextThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface TextCopyPreset {
  id: string;
  label: string;
  eyebrow: string;
  headline: string;
  body: string;
  ctaLabel: string;
}

export interface MaskedSplitRevealConfig {
  theme: TextRevealTheme;
  mode: SplitRevealMode;
  duration: number;
  stagger: number;
  lineOverlap: number;
  ease: 'expo.out' | 'power4.out' | 'power3.out';
}

export interface MaskedSplitRevealProps {
  eyebrow?: string;
  headline?: string;
  body?: string;
  ctaLabel?: string;
  config?: Partial<MaskedSplitRevealConfig>;
  replayKey?: number;
  className?: string;
}
