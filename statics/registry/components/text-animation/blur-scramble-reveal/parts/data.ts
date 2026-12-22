import type {
  BlurScrambleBlockItem,
  BlurScrambleConfig,
  BlurScrambleTheme,
  BlurScrambleThemeId,
} from './types';

export const BLUR_SCRAMBLE_THEMES: Record<BlurScrambleThemeId, BlurScrambleTheme> = {
  'oimachi-paper': {
    id: 'oimachi-paper',
    label: 'OIMACHI PAPER',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#6c6860',
    accent: '#6d1e1a',
    border: '#e8e4dc',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#111110',
    ink: '#f4f2ed',
    muted: '#9b968d',
    accent: '#e05344',
    border: '#262523',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'WARM STONE',
    surface: '#efeae0',
    ink: '#1c1a17',
    muted: '#666057',
    accent: '#2b4a3e',
    border: '#d6d0c4',
  },
};

export const OIMACHI_DEFAULT_BLOCKS: BlurScrambleBlockItem[] = [
  {
    id: 'hero',
    eyebrow: '01 · HERO STATEMENT',
    text: 'Branding, Website & AI Visibility. *Innovation Studio.*',
    variant: 'h1',
  },
  {
    id: 'work',
    eyebrow: '02 · SELECTED WORK',
    text: 'Partnering with *ambitious* teams to build relevant digital experiences in the age of prompting.',
    variant: 'h2',
  },
  {
    id: 'craft',
    eyebrow: '03 · STUDIO PHILOSOPHY',
    text: 'An *award-winning* studio that cares about good work and developing relationships that enable it.',
    variant: 'h2',
  },
  {
    id: 'lab',
    eyebrow: '04 · RESEARCH & LAB',
    text: 'Our *experiments, products* and *curiosity* shape new ways of working across *branding*, *websites*, and *AI visibility*.',
    variant: 'body-lg',
  },
];

export const DEFAULT_BLUR_SCRAMBLE_CONFIG: BlurScrambleConfig = {
  theme: BLUR_SCRAMBLE_THEMES['oimachi-paper'],
  blurAmount: 10,
  lineDuration: 1.0,
  lineStagger: 0.15,
  scrambleDuration: 0.4,
  scrambleSteps: 4,
  scrambleDelayOffset: 0.05,
  scramblePattern: 'every-2nd',
  ease: 'power2.out',
  triggerStart: 'top 90%',
  triggerOnScroll: true,
};
