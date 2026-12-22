import type { HairlineHeroData } from './types';

export const DEFAULT_ASSET_PATHS: string[] = [
  'archive/meridian/video_preview.mp4',
  'archive/solstice/frames/frame_01.webp',
  'archive/nocturne/frames/frame_08.webp',
  'archive/kinema/frames/frame_12.webp',
  'archive/meridian/frames/frame_15.webp',
];

export const DEFAULT_INTRO_BIO =
  '7-column editorial preloader with a 1px track, leading 000% badge, and GSAP reveal.';

export const DEFAULT_HERO_DATA: HairlineHeroData = {
  eyebrow: 'PRELOADERS // HAIRLINE',
  title: 'Hairline Progress Preloader',
  description:
    'Editorial preloader with a 1px horizontal progress track, leading inverted 000% badge, live asset path cycling, and a GSAP + WebGL2 radial wave transition.',
};
