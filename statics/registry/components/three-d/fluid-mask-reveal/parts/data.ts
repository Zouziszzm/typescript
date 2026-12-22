import type {
  FluidBackdropPreset,
  FluidMaskRevealConfig,
  FluidTheme,
} from './types';

function makeAbstractBackdrop(
  bg: string,
  c1: string,
  c2: string,
  c3: string,
  variant: number
): string {
  const layers = [
    `<defs><radialGradient id="g1" cx="35%" cy="40%" r="65%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.95"/><stop offset="55%" stop-color="${c2}" stop-opacity="0.7"/><stop offset="100%" stop-color="${bg}" stop-opacity="0"/></radialGradient><radialGradient id="g2" cx="72%" cy="68%" r="55%"><stop offset="0%" stop-color="${c3}" stop-opacity="0.9"/><stop offset="100%" stop-color="${bg}" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="${bg}"/><rect width="1600" height="900" fill="url(#g1)"/><rect width="1600" height="900" fill="url(#g2)"/><circle cx="520" cy="430" r="240" fill="none" stroke="${c3}" stroke-opacity="0.35" stroke-width="2"/><path d="M120 760 C460 320, 980 680, 1480 180" fill="none" stroke="${c1}" stroke-opacity="0.4" stroke-width="3"/>`,
    `<defs><linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${bg}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c1}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#lg1)"/><circle cx="800" cy="450" r="320" fill="${c3}" fill-opacity="0.72"/><circle cx="980" cy="360" r="180" fill="${bg}" fill-opacity="0.65"/><rect x="180" y="140" width="420" height="620" fill="none" stroke="${c3}" stroke-opacity="0.45" stroke-width="2"/>`,
    `<rect width="1600" height="900" fill="${bg}"/><rect x="160" y="90" width="380" height="720" fill="${c1}" fill-opacity="0.88"/><rect x="610" y="90" width="380" height="720" fill="${c2}" fill-opacity="0.85"/><rect x="1060" y="90" width="380" height="720" fill="${c3}" fill-opacity="0.45"/><circle cx="800" cy="450" r="210" fill="${bg}" fill-opacity="0.8"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">${layers[variant % layers.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FLUID_THEMES: FluidTheme[] = [
  {
    id: 'paper',
    label: 'Paper',
    maskColor: '#fbf9f5',
    textColor: '#141414',
    mutedColor: '#73706b',
    borderColor: 'rgba(20, 20, 20, 0.12)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    maskColor: '#0c0c0c',
    textColor: '#f5f4f0',
    mutedColor: '#8d8c86',
    borderColor: 'rgba(245, 244, 240, 0.14)',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    maskColor: '#0b1833',
    textColor: '#eef4ff',
    mutedColor: '#8ba7d9',
    borderColor: 'rgba(140, 170, 224, 0.2)',
  },
];

export const FLUID_BACKDROPS: FluidBackdropPreset[] = [
  {
    id: 'monolith',
    label: 'Tri-Monolith',
    src: makeAbstractBackdrop('#eae6dd', '#e85d04', '#2563eb', '#ffbe0b', 2),
  },
];

export const DEFAULT_FLUID_CONFIG: FluidMaskRevealConfig = {
  radius: 0.004,
  decay: 1.5,
  spread: 0.79,
  wobble: 2.6,
  friction: 3.0,
  theme: FLUID_THEMES[0],
  backdrop: FLUID_BACKDROPS[0],
};
