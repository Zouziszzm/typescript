import type {
  FadeBlurInViewConfig,
  FadeBlurTextSection,
  FadeBlurTheme,
} from './types';

export const FADE_BLUR_THEMES: FadeBlurTheme[] = [
  {
    id: 'alabaster',
    label: 'Alabaster',
    bg: '#f7f5f0',
    surface: '#efece4',
    text: '#141413',
    muted: '#6e6c66',
    border: 'rgba(20, 20, 19, 0.12)',
  },
  {
    id: 'noir',
    label: 'Noir',
    bg: '#0d0d0d',
    surface: '#161615',
    text: '#f5f3ee',
    muted: '#8f8d87',
    border: 'rgba(245, 243, 238, 0.12)',
  },
  {
    id: 'sage',
    label: 'Sage',
    bg: '#141d19',
    surface: '#1b2621',
    text: '#edf3ef',
    muted: '#94a69c',
    border: 'rgba(237, 243, 239, 0.14)',
  },
];

export const DEFAULT_FADE_BLUR_CONFIG: FadeBlurInViewConfig = {
  blurPx: 20,
  duration: 1.2,
  hideDuration: 0.4,
  delay: 0.1,
  stagger: 0.1,
  threshold: 0.15,
  once: true,
  ease: 'power2.out',
  theme: FADE_BLUR_THEMES[0],
};

export const FADE_BLUR_SECTIONS: FadeBlurTextSection[] = [
  {
    id: 'intro',
    index: '01',
    eyebrow: "STATIC'S STUDIO — Fade Blur In View",
    heading: 'Optical focus as you scroll.',
    body: 'Elements enter from opacity 0 and a 20px Gaussian blur, resolving smoothly over 1.2s with power2.out easing as they cross into the viewport.',
  },
  {
    id: 'cadence',
    index: '02',
    eyebrow: 'Staggered Cadence',
    heading: 'Subtle hierarchy without layout shift.',
    body: 'Because only opacity and filter: blur() are animated, text never jumps or reflows—creating a calm, editorial reveal across paragraphs and captions.',
  },
  {
    id: 'contrast',
    index: '03',
    eyebrow: 'Viewport Triggered',
    heading: 'Built for long-form reading and portfolios.',
    body: 'Scroll back up or toggle the once mode in the controls below to re-trigger the dissolve and focus-resolve cycle on every pass.',
  },
  {
    id: 'finish',
    index: '04',
    eyebrow: 'Zero-Artifacts',
    heading: 'Clean GPU compositing with clearProps.',
    body: 'Once each block reaches full opacity and 0px blur, inline filter styles are cleared so subpixel text rendering stays crisp.',
  },
];
