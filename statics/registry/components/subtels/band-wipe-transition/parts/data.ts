import type {
  BandThemeId,
  BandTransitionTheme,
  BandWipeTransitionConfig,
  MatrixModuleItem,
  TextUiCopy,
} from './types';

export const BAND_TRANSITION_THEMES: Record<BandThemeId, BandTransitionTheme> = {
  'paper-to-slate': {
    id: 'paper-to-slate',
    label: 'PAPER → SLATE (#71737D)',
    sec1Surface: '#fbf9f5',
    sec1Ink: '#141414',
    sec1Muted: '#6c6860',
    sec1Accent: '#6d1e1a',
    sec1Border: '#e8e4dc',
    sec2Surface: '#71737d',
    sec2Ink: '#111111',
    sec2Muted: '#27282c',
    sec2Accent: '#f4f2ed',
    sec2Border: '#5c5e67',
    sec2CardBg: '#676973',
  },
  'paper-to-obsidian': {
    id: 'paper-to-obsidian',
    label: 'PAPER → OBSIDIAN (#141414)',
    sec1Surface: '#fbf9f5',
    sec1Ink: '#141414',
    sec1Muted: '#6c6860',
    sec1Accent: '#6d1e1a',
    sec1Border: '#e8e4dc',
    sec2Surface: '#141414',
    sec2Ink: '#f4f2ed',
    sec2Muted: '#9b968d',
    sec2Accent: '#e05344',
    sec2Border: '#2c2b29',
    sec2CardBg: '#1c1b1a',
  },
  'obsidian-to-paper': {
    id: 'obsidian-to-paper',
    label: 'OBSIDIAN → WARM PAPER',
    sec1Surface: '#141414',
    sec1Ink: '#f4f2ed',
    sec1Muted: '#9b968d',
    sec1Accent: '#e05344',
    sec1Border: '#2c2b29',
    sec2Surface: '#efeae0',
    sec2Ink: '#1c1a17',
    sec2Muted: '#666057',
    sec2Accent: '#6d1e1a',
    sec2Border: '#d6d0c4',
    sec2CardBg: '#e6dfd3',
  },
};

export const DEFAULT_TEXT_UI_COPY: TextUiCopy = {
  eyebrow: '01 · EDITORIAL TYPOGRAPHY UI',
  headline:
    'Typography revealed along calibrated baselines before the next interface takes over.',
  body: 'Scroll down to watch 10 bottom-anchored horizontal bands scale upward in reverse stagger, wiping across this editorial text stage to reveal the interactive system matrix below.',
  ctaLabel: 'Explore Architecture',
};

export const MATRIX_MODULE_ITEMS: MatrixModuleItem[] = [
  {
    id: 'slat-grid',
    code: 'MOD-01',
    title: 'Bottom-Anchored Slat Grid',
    category: 'CSS GRID / GSAP SCRUB',
    latency: '0.12ms',
    fps: '120 FPS',
    summary:
      'A 1-column, N-row CSS Grid overlay positioned flush inside the outgoing section. Each bar scales from scaleY(0) to scaleY(1.015) with transform-origin: 50% 100%.',
    specs: [
      { label: 'GRID TEMPLATE', value: 'repeat(10, minmax(0, 1fr))' },
      { label: 'TRANSFORM ORIGIN', value: '50% 100% (Bottom Edge)' },
      { label: 'SEAM OVERLAP', value: 'scaleY(1.015)' },
      { label: 'COMPOSITOR LAYER', value: 'will-change: transform' },
    ],
  },
  {
    id: 'reverse-stagger',
    code: 'MOD-02',
    title: 'Reverse Cascade Cadence',
    category: 'SCROLLTRIGGER STAGGER',
    latency: '0.08ms',
    fps: '120 FPS',
    summary:
      'Staggering from "end" (bottom-to-top) ensures the lowest bands reach full height first, fusing seamlessly with the rising top edge of the incoming section.',
    specs: [
      { label: 'STAGGER ORDER', value: 'from: "end" (Row 9 → Row 0)' },
      { label: 'STAGGER INTERVAL', value: 'each: 0.04s' },
      { label: 'SCROLL RANGE', value: 'start: "top 0%" → end: "top -80%"' },
      { label: 'DECELERATION', value: 'power4.out' },
    ],
  },
  {
    id: 'optical-depth',
    code: 'MOD-03',
    title: 'Parallax & Optical Blur-Out',
    category: 'COMPANION LAYER',
    latency: '0.18ms',
    fps: '120 FPS',
    summary:
      'While the horizontal bands shutter closed in the foreground, the outgoing typography drifts downward in parallax and softens with a 16px Gaussian blur.',
    specs: [
      { label: 'PARALLAX DRIFT', value: 'yPercent: 0 → 35' },
      { label: 'OPTICAL FILTER', value: 'blur(0px) → blur(16px)' },
      { label: 'OPACITY CURVE', value: 'linear scrub (1 → 0)' },
      { label: 'REDUCED MOTION', value: 'Instant fallback bypass' },
    ],
  },
];

export const DEFAULT_BAND_WIPE_CONFIG: BandWipeTransitionConfig = {
  theme: BAND_TRANSITION_THEMES['paper-to-slate'],
  bandCount: 10,
  staggerEach: 0.04,
  staggerFrom: 'end',
  bandOriginY: '100%',
  scrollSpanPct: 80,
  ease: 'power4.out',
  heroParallax: true,
  headlineBlurOut: true,
};
