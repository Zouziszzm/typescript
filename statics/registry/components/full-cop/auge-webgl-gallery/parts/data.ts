import type { AugeGalleryItem } from './types';

function makeEditorialArtwork(
  bg: string,
  primary: string,
  secondary: string,
  accent: string,
  variant: number
): string {
  const scenes = [
    `<defs>
      <linearGradient id="g0" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <rect width="900" height="1200" fill="url(#g0)"/>
    <circle cx="450" cy="540" r="240" fill="${primary}" opacity="0.9"/>
    <circle cx="520" cy="490" r="145" fill="${accent}" opacity="0.88"/>
    <rect x="110" y="840" width="680" height="2" fill="${primary}" opacity="0.45"/>
    <rect x="110" y="870" width="240" height="18" fill="${primary}" opacity="0.75"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <rect x="90" y="120" width="720" height="960" fill="${secondary}"/>
    <path d="M90 1080 L450 220 L810 1080 Z" fill="${primary}" opacity="0.88"/>
    <circle cx="450" cy="680" r="110" fill="${accent}"/>
    <line x1="90" y1="680" x2="810" y2="680" stroke="${bg}" stroke-width="3" opacity="0.6"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <rect x="120" y="140" width="190" height="920" fill="${primary}" opacity="0.92"/>
    <rect x="355" y="140" width="190" height="920" fill="${accent}" opacity="0.92"/>
    <rect x="590" y="140" width="190" height="920" fill="${secondary}" opacity="0.92"/>
    <circle cx="450" cy="600" r="95" fill="${bg}"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <circle cx="450" cy="580" r="320" fill="none" stroke="${primary}" stroke-width="3" opacity="0.4"/>
    <circle cx="450" cy="580" r="210" fill="${secondary}"/>
    <rect x="210" y="720" width="480" height="260" fill="${accent}" opacity="0.94"/>
    <line x1="120" y1="580" x2="780" y2="580" stroke="${primary}" stroke-width="2" opacity="0.5"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <path d="M0 780 Q225 600 450 780 T900 780 L900 1200 L0 1200 Z" fill="${secondary}"/>
    <path d="M0 900 Q225 760 450 900 T900 900 L900 1200 L0 1200 Z" fill="${primary}" opacity="0.85"/>
    <circle cx="620" cy="340" r="130" fill="${accent}"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <rect x="130" y="180" width="640" height="640" fill="${secondary}"/>
    <rect x="210" y="260" width="480" height="480" fill="${primary}"/>
    <rect x="310" y="360" width="280" height="280" fill="${accent}"/>
    <rect x="130" y="920" width="320" height="14" fill="${primary}" opacity="0.7"/>`,

    `<rect width="900" height="1200" fill="${bg}"/>
    <circle cx="320" cy="420" r="210" fill="${accent}" opacity="0.92"/>
    <circle cx="580" cy="700" r="230" fill="${primary}" opacity="0.86"/>
    <rect x="110" y="140" width="680" height="920" fill="none" stroke="${secondary}" stroke-width="4" opacity="0.55"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200">${scenes[variant % scenes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_AUGE_GALLERY_ITEMS: AugeGalleryItem[] = [
  {
    id: 'kinetix-atelier',
    titleLines: ['Kinetix', 'Atelier'],
    category: 'Website',
    imageUrl: makeEditorialArtwork('#16181c', '#e8e2d8', '#2a3038', '#d95d39', 0),
    imageAlt: 'Kinetix Atelier editorial showcase',
  },
  {
    id: 'maison-solstice',
    titleLines: ['Maison', 'Solstice'],
    category: 'Website',
    imageUrl: makeEditorialArtwork('#ece6dc', '#181818', '#d5cbbe', '#b84a27', 1),
    imageAlt: 'Maison Solstice digital showcase',
  },
  {
    id: 'veloce-lab',
    titleLines: ['Veloce', 'Lab'],
    category: 'Installation',
    imageUrl: makeEditorialArtwork('#0f1419', '#f2ede4', '#1f2b36', '#e07a5f', 2),
    imageAlt: 'Veloce Lab installation showcase',
  },
  {
    id: 'monolith-press',
    titleLines: ['Monolith', 'Press'],
    category: 'Website',
    imageUrl: makeEditorialArtwork('#f4efe6', '#1c1b19', '#dfd6c7', '#c8553d', 3),
    imageAlt: 'Monolith Press editorial website',
  },
  {
    id: 'forma-nord',
    titleLines: ['Forma', 'Nord'],
    category: 'Interactive',
    imageUrl: makeEditorialArtwork('#1b1d1a', '#eae5dc', '#33382e', '#d4a373', 4),
    imageAlt: 'Forma Nord interactive showcase',
  },
  {
    id: 'chrono-archive',
    titleLines: ['Chrono', 'Archive'],
    category: 'Website',
    imageUrl: makeEditorialArtwork('#121318', '#f5f1ea', '#252936', '#e76f51', 5),
    imageAlt: 'Chrono Archive web showcase',
  },
  {
    id: 'prisma-forma',
    titleLines: ['Prisma', 'Forma'],
    category: 'Installation',
    imageUrl: makeEditorialArtwork('#e9e3d8', '#141414', '#cfc5b4', '#9b2226', 6),
    imageAlt: 'Prisma Forma installation',
  },
];

export const DEFAULT_STUDIO_WORDMARK = 'STATICS';
export const DEFAULT_STUDIO_HEADING = 'STATICS STUDIO©';
export const DEFAULT_STUDIO_BIO =
  'An independent creative technology studio crafting distinctive web experiences through WebGL, kinetic typography, and tactile motion.';
export const DEFAULT_FOOTER_META = '© 2026 - STATICS STUDIO | MOTION ARCHIVE | WEBGL';
