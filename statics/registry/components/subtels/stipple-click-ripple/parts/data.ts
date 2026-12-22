import type {
  StippleClickRippleConfig,
  StippleRippleTheme,
  StippleRippleThemeId,
} from './types';

export const STIPPLE_RIPPLE_THEMES: Record<
  StippleRippleThemeId,
  StippleRippleTheme
> = {
  'warm-ivory': {
    id: 'warm-ivory',
    label: 'Warm Ivory',
    paper: '#fbf9f5',
    ink: '#141414',
    muted: '#73706b',
    border: '#e8e4dc',
    accent: '#6d1e1a',
    isDark: false,
  },
  'editorial-stone': {
    id: 'editorial-stone',
    label: 'Editorial Stone',
    paper: '#f3efe6',
    ink: '#1c1917',
    muted: '#6f6b64',
    border: '#e2dcd0',
    accent: '#9a3412',
    isDark: false,
  },
  'pressed-newsprint': {
    id: 'pressed-newsprint',
    label: 'Newsprint',
    paper: '#e6e1d6',
    ink: '#141414',
    muted: '#5c5852',
    border: '#d3cdc0',
    accent: '#1d4ed8',
    isDark: false,
  },
  'carbon-obsidian': {
    id: 'carbon-obsidian',
    label: 'Obsidian',
    paper: '#1e1e1e',
    ink: '#f7f7f7',
    muted: '#a1a1aa',
    border: '#2e2e32',
    accent: '#e06a4a',
    isDark: true,
  },
};

export const DEFAULT_STIPPLE_RIPPLE_CONFIG: StippleClickRippleConfig = {
  ringLifeMs: 1900,
  frontWidth: 0.05,
  tailLength: 0.28,
  pitch: 6.0,
  wakeDots: 0.52,
  paperGrain: 0.35,
  pointerWake: true,
  theme: STIPPLE_RIPPLE_THEMES['warm-ivory'],
};
