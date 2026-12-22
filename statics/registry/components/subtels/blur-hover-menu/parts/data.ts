import type {
  BlurHoverMenuConfig,
  BlurHoverMenuItem,
  BlurMenuTheme,
  BlurMenuThemeId,
} from './types';

export const BLUR_MENU_THEMES: Record<BlurMenuThemeId, BlurMenuTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    surface: '#e8e8e6',
    ink: '#141414',
    muted: '#5e5d59',
    accent: '#dc3b2b',
    border: '#d6d4cf',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#111111',
    ink: '#f4f2ed',
    muted: '#949088',
    accent: '#ef4d3d',
    border: '#272624',
  },
  'warm-paper': {
    id: 'warm-paper',
    label: 'WARM PAPER',
    surface: '#fbf9f5',
    ink: '#161513',
    muted: '#6f6b64',
    accent: '#dc3b2b',
    border: '#e5e0d6',
  },
};

export const DEFAULT_BLUR_MENU_CONFIG: BlurHoverMenuConfig = {
  theme: BLUR_MENU_THEMES['editorial-light'],
  blurPx: 4,
  blurInDuration: 0.18,
  blurOutDuration: 0.28,
  serifOnFocus: false,
  indentOnFocus: false,
};

export const BLUR_MENU_ITEMS: BlurHoverMenuItem[] = [
  { id: 'work', label: 'WORK', href: '#work' },
  { id: 'about', label: 'ABOUT', href: '#about' },
  { id: 'playground', label: 'PLAYGROUND', href: '#playground' },
  { id: 'contact', label: 'CONTACT', href: '#contact' },
];
