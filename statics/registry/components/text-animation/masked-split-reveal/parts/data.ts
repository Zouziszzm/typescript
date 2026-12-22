import type {
  MaskedSplitRevealConfig,
  TextCopyPreset,
  TextRevealTheme,
  TextThemeId,
} from './types';

export const TEXT_REVEAL_THEMES: Record<TextThemeId, TextRevealTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#6c6860',
    accent: '#6d1e1a',
    border: '#e8e4dc',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#141414',
    ink: '#f4f2ed',
    muted: '#9b968d',
    accent: '#e05344',
    border: '#2c2b29',
  },
  'warm-paper': {
    id: 'warm-paper',
    label: 'WARM PAPER',
    surface: '#efeae0',
    ink: '#1c1a17',
    muted: '#666057',
    accent: '#2b4a3e',
    border: '#d6d0c4',
  },
};

export const TEXT_COPY_PRESETS: TextCopyPreset[] = [
  {
    id: 'editorial-default',
    label: 'EDITORIAL',
    eyebrow: '01 · MOTION SPECIFICATION',
    headline: 'Typography revealed along masked baselines with calibrated deceleration.',
    body: 'Split lines, words, or character groups glide cleanly into view without layout shift.',
    ctaLabel: 'Explore Spec',
  },
];

export const DEFAULT_TEXT_REVEAL_CONFIG: MaskedSplitRevealConfig = {
  theme: TEXT_REVEAL_THEMES['editorial-light'],
  mode: 'lines',
  duration: 1.0,
  stagger: 0.04,
  lineOverlap: 0.85,
  ease: 'expo.out',
};
