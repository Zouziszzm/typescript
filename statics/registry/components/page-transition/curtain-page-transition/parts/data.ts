import type {
  CurtainPageTransitionConfig,
  PageSceneData,
  PageTransitionTheme,
  TransitionThemeId,
} from './types';

export const TRANSITION_THEMES: Record<TransitionThemeId, PageTransitionTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#69635a',
    accent: '#6d1e1a',
    border: '#e8e4dc',
    curtainColor: '#121212',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#141414',
    ink: '#f4f2ed',
    muted: '#a19b92',
    accent: '#e05344',
    border: '#2c2b29',
    curtainColor: '#fbf9f5',
  },
  'warm-paper': {
    id: 'warm-paper',
    label: 'WARM PAPER',
    surface: '#efeae0',
    ink: '#1c1a17',
    muted: '#666057',
    accent: '#6d1e1a',
    border: '#d6d0c4',
    curtainColor: '#6d1e1a',
  },
};

export const DEFAULT_TRANSITION_CONFIG: CurtainPageTransitionConfig = {
  theme: TRANSITION_THEMES['editorial-light'],
  mode: 'curtain-wipe',
  duration: 0.9,
  parallaxRatio: 0.15,
};

export const DEFAULT_TRANSITION_SCENES: [PageSceneData, PageSceneData] = [
  {
    id: 'route-a',
    eyebrow: '01 · INDEX ROUTE',
    title: 'Curated Motion & Typography Systems',
    body: 'Click the route trigger below to sweep the full-viewport curtain upward with CustomEase deceleration and outgoing parallax.',
    ctaLabel: 'Navigate to Spec →',
  },
  {
    id: 'route-b',
    eyebrow: '02 · SPECIFICATION ROUTE',
    title: 'Deterministic Curtain Sweep & Reveal',
    body: 'Once the incoming view is ready, the curtain lifts from yPercent 0 to -100 to reveal the destination cleanly.',
    ctaLabel: 'Return to Index ←',
  },
];
