import type {
  TornPaperVeilConfig,
  VeilCadencePreset,
  VeilCadencePresetId,
  VeilTheme,
  VeilThemeId,
} from './types';

export const VEIL_CADENCE_PRESETS: Record<
  VeilCadencePresetId,
  VeilCadencePreset
> = {
  climb: {
    id: 'climb',
    label: 'CLIMB (DEFAULT)',
    description: 'Stepped 2-cell hops resting at 9 → 27 → 52 → 78 → 100',
    cells: [0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100],
    rests: [0, 2, 4, 6, 8, 10],
  },
  eager: {
    id: 'eager',
    label: 'EAGER',
    description: 'Front-loaded velocity resting at 21 → 48 → 71 → 88 → 100',
    cells: [0, 11, 21, 35, 48, 60, 71, 80, 88, 94, 100],
    rests: [0, 2, 4, 6, 8, 10],
  },
  stall: {
    id: 'stall',
    label: 'STALL',
    description: 'Tactile pauses at 12 → 15 → 43 → 68 → 72 → 100',
    cells: [0, 7, 12, 15, 28, 36, 43, 56, 68, 72, 86, 100],
    rests: [0, 2, 3, 6, 8, 9, 11],
  },
  brisk: {
    id: 'brisk',
    label: 'BRISK',
    description: 'Compact 9-cell strip resting at 23 → 57 → 86 → 100',
    cells: [0, 12, 23, 41, 57, 73, 86, 94, 100],
    rests: [0, 2, 4, 6, 8],
  },
};

export const VEIL_THEMES: Record<VeilThemeId, VeilTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    isDark: false,
    pageBg: '#fbf9f5',
    paper: '#e6e1d6',
    ink: '#141414',
    muted: '#73706b',
    border: '#e8e4dc',
    accent: '#6d1e1a',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'WARM STONE',
    isDark: false,
    pageBg: '#fbf9f5',
    paper: '#d8d3c8',
    ink: '#141414',
    muted: '#6f6b64',
    border: '#e0dbd0',
    accent: '#6d1e1a',
  },
  'charcoal-press': {
    id: 'charcoal-press',
    label: 'CHARCOAL PRESS',
    isDark: true,
    pageBg: '#fbf9f5',
    paper: '#1e1e1e',
    ink: '#f7f7f7',
    muted: '#a39e95',
    border: '#e8e4dc',
    accent: '#6d1e1a',
  },
};

export const DEFAULT_VEIL_CONFIG: TornPaperVeilConfig = {
  cadencePreset: 'climb',
  wipeDuration: 1.3,
  holdDuration: 0.22,
  sprintDuration: 0.62,
  tearStripScale: 1.0,
  tearJaggedness: 1.0,
  shadowStrength: 0.12,
  deckleStrength: 0.08,
  paperFusion: false,
  holdMidFlight: false,
  theme: VEIL_THEMES['editorial-light'],
};
