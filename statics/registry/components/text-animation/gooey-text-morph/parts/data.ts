import type { GooeyPhraseTab, GooeyTextMorphConfig, GooeyTheme } from './types';

export const GOOEY_THEMES: GooeyTheme[] = [
  {
    id: 'paper',
    label: 'Paper',
    bg: '#f5f4f0',
    text: '#111111',
    muted: '#6b6a65',
    accent: '#111111',
    border: 'rgba(17, 17, 17, 0.12)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#0c0c0c',
    text: '#f5f4f0',
    muted: '#8f8e88',
    accent: '#f5f4f0',
    border: 'rgba(245, 244, 240, 0.14)',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    bg: '#0c1b3a',
    text: '#eef4ff',
    muted: '#8da9db',
    accent: '#9fc2ff',
    border: 'rgba(159, 194, 255, 0.18)',
  },
];

export const DEFAULT_GOOEY_CONFIG: GooeyTextMorphConfig = {
  blurAmount: 14,
  gooIntensity: 9,
  gooOffset: -3.5,
  duration: 1.2,
  hideDuration: 0.45,
  delay: 0.08,
  stagger: 0.1,
  ease: 'Out',
  theme: GOOEY_THEMES[0],
};

export const GOOEY_PHRASE_TABS: GooeyPhraseTab[] = [
  {
    id: 'craft',
    label: '01 / Craft',
    eyebrow: "STATIC'S STUDIO — SVG Gooey Morph",
    lines: ['Kinetic Type,', 'Editorial Motion', '& Systems.'],
    caption:
      'Each line is wrapped in an individual SVG feGaussianBlur + feColorMatrix alpha-threshold filter that coalesces from liquid form into crisp typography.',
  },
  {
    id: 'motion',
    label: '02 / Motion',
    eyebrow: 'Temporal Threshold',
    lines: ['Liquid blur', 'resolves into', 'sharp geometry.'],
    caption:
      'As stdDeviation eases from 50 to 0 over 1.2s, the color matrix alpha contrast (20 / -8) snaps back to identity (1 / 0) for razor-sharp edges.',
  },
  {
    id: 'system',
    label: '03 / System',
    eyebrow: 'Interactive Morph',
    lines: ['Nothing more', 'than a living', 'sentence.'],
    caption:
      'Switch tabs or toggle visibility to watch the outgoing lines dissolve back into viscous blur while incoming lines materialize.',
  },
];
