import type { AugeWorkItem } from './types';

function makeWorksArtwork(
  bg: string,
  primary: string,
  secondary: string,
  accent: string,
  variant: number
): string {
  const scenes = [
    `<defs>
      <linearGradient id="wg0" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <rect width="1600" height="1000" fill="url(#wg0)"/>
    <circle cx="800" cy="480" r="290" fill="${primary}" opacity="0.9"/>
    <circle cx="910" cy="420" r="175" fill="${accent}" opacity="0.88"/>
    <rect x="180" y="810" width="1240" height="3" fill="${primary}" opacity="0.45"/>
    <rect x="180" y="845" width="360" height="20" fill="${primary}" opacity="0.75"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <rect x="140" y="100" width="1320" height="800" fill="${secondary}"/>
    <path d="M140 900 L800 180 L1460 900 Z" fill="${primary}" opacity="0.88"/>
    <circle cx="800" cy="580" r="140" fill="${accent}"/>
    <line x1="140" y1="580" x2="1460" y2="580" stroke="${bg}" stroke-width="3" opacity="0.6"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <rect x="200" y="120" width="320" height="760" fill="${primary}" opacity="0.92"/>
    <rect x="640" y="120" width="320" height="760" fill="${accent}" opacity="0.92"/>
    <rect x="1080" y="120" width="320" height="760" fill="${secondary}" opacity="0.92"/>
    <circle cx="800" cy="500" r="120" fill="${bg}"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <circle cx="800" cy="490" r="360" fill="none" stroke="${primary}" stroke-width="3" opacity="0.4"/>
    <circle cx="800" cy="490" r="240" fill="${secondary}"/>
    <rect x="420" y="610" width="760" height="240" fill="${accent}" opacity="0.94"/>
    <line x1="200" y1="490" x2="1400" y2="490" stroke="${primary}" stroke-width="2" opacity="0.5"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <path d="M0 640 Q400 440 800 640 T1600 640 L1600 1000 L0 1000 Z" fill="${secondary}"/>
    <path d="M0 760 Q400 600 800 760 T1600 760 L1600 1000 L0 1000 Z" fill="${primary}" opacity="0.85"/>
    <circle cx="1120" cy="290" r="150" fill="${accent}"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <rect x="300" y="140" width="1000" height="580" fill="${secondary}"/>
    <rect x="420" y="210" width="760" height="440" fill="${primary}"/>
    <rect x="580" y="300" width="440" height="260" fill="${accent}"/>
    <rect x="300" y="790" width="460" height="16" fill="${primary}" opacity="0.7"/>`,

    `<rect width="1600" height="1000" fill="${bg}"/>
    <circle cx="580" cy="390" r="250" fill="${accent}" opacity="0.92"/>
    <circle cx="1020" cy="600" r="270" fill="${primary}" opacity="0.86"/>
    <rect x="160" y="110" width="1280" height="780" fill="none" stroke="${secondary}" stroke-width="4" opacity="0.55"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">${scenes[variant % scenes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_AUGE_WORKS_ITEMS: AugeWorkItem[] = [
  {
    id: 'viru-group',
    titleLines: ['Viru', 'Group'],
    category: 'Website',
    imageUrl: makeWorksArtwork('#15171b', '#ece6dc', '#2b313a', '#d95d39', 0),
    imageAlt: 'Viru Group digital experience showcase',
  },
  {
    id: 'maison-solstice',
    titleLines: ['Maison', 'Solstice'],
    category: 'Website',
    imageUrl: makeWorksArtwork('#ebe5db', '#181818', '#d3c9bc', '#b84a27', 1),
    imageAlt: 'Maison Solstice interactive showcase',
  },
  {
    id: 'luna-rossa',
    titleLines: ['Luna', 'Rossa'],
    category: 'Interactive',
    imageUrl: makeWorksArtwork('#0e1318', '#f2ede4', '#1f2b36', '#e07a5f', 2),
    imageAlt: 'Luna Rossa spatial web showcase',
  },
  {
    id: 'don-molinico',
    titleLines: ['Don', 'Molinico'],
    category: 'Website',
    imageUrl: makeWorksArtwork('#f4efe6', '#1c1b19', '#dfd6c7', '#c8553d', 3),
    imageAlt: 'Don Molinico editorial showcase',
  },
  {
    id: 'forma-nord',
    titleLines: ['Forma', 'Nord'],
    category: 'Installation',
    imageUrl: makeWorksArtwork('#1b1d1a', '#eae5dc', '#33382e', '#d4a373', 4),
    imageAlt: 'Forma Nord interactive installation',
  },
  {
    id: 'chrono-archive',
    titleLines: ['Chrono', 'Archive'],
    category: 'Website',
    imageUrl: makeWorksArtwork('#121318', '#f5f1ea', '#252936', '#e76f51', 5),
    imageAlt: 'Chrono Archive web showcase',
  },
  {
    id: 'maxima-studio',
    titleLines: ['Maxima', 'Studio'],
    category: 'Installation',
    imageUrl: makeWorksArtwork('#e9e3d8', '#141414', '#cfc5b4', '#9b2226', 6),
    imageAlt: 'Maxima Studio installation',
  },
];
