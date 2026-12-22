import type { StripProject } from './types';

function makePosterSvg(
  bg: string,
  fg: string,
  accent: string,
  sub: string,
  variant: number
): string {
  const scenes = [
    `<rect width="480" height="320" fill="${bg}"/>
     <rect x="44" y="40" width="180" height="240" fill="${fg}"/>
     <circle cx="330" cy="160" r="88" fill="${accent}"/>
     <line x1="44" y1="160" x2="436" y2="160" stroke="${sub}" stroke-width="3"/>`,
    `<rect width="480" height="320" fill="${bg}"/>
     <polygon points="60,280 240,44 420,280" fill="${fg}"/>
     <rect x="170" y="130" width="140" height="150" fill="${accent}"/>
     <circle cx="240" cy="96" r="24" fill="${sub}"/>`,
    `<rect width="480" height="320" fill="${bg}"/>
     <rect x="48" y="48" width="84" height="224" fill="${fg}"/>
     <rect x="148" y="48" width="84" height="224" fill="${accent}"/>
     <rect x="248" y="48" width="84" height="224" fill="${sub}"/>
     <rect x="348" y="48" width="84" height="224" fill="${fg}" fill-opacity="0.65"/>`,
    `<rect width="480" height="320" fill="${bg}"/>
     <circle cx="240" cy="160" r="110" fill="${fg}"/>
     <rect x="90" y="160" width="300" height="110" fill="${accent}"/>
     <circle cx="240" cy="110" r="36" fill="${sub}"/>`,
    `<rect width="480" height="320" fill="${bg}"/>
     <rect x="60" y="56" width="360" height="58" fill="${fg}"/>
     <rect x="60" y="132" width="240" height="58" fill="${accent}"/>
     <rect x="60" y="208" width="310" height="58" fill="${sub}"/>`,
    `<rect width="480" height="320" fill="${bg}"/>
     <circle cx="150" cy="160" r="95" fill="${fg}"/>
     <circle cx="330" cy="160" r="95" fill="${accent}" fill-opacity="0.88"/>
     <rect x="150" y="135" width="180" height="50" fill="${sub}"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320">${scenes[variant % scenes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PALETTES: [string, string, string, string][] = [
  ['#1b1b1b', '#625653', '#e3c1aa', '#f9f9f9'],
  ['#e9e9e9', '#131313', '#925434', '#707569'],
  ['#262626', '#c9d3df', '#707569', '#e3c1aa'],
  ['#f0ede6', '#131313', '#707569', '#925434'],
  ['#131313', '#e3c1aa', '#625653', '#f9f9f9'],
  ['#2a2725', '#b4c6b8', '#925434', '#f9f9f9'],
  ['#e8e4dc', '#262626', '#c9d3df', '#625653'],
  ['#161616', '#925434', '#e3c1aa', '#c9d3df'],
];

const TITLES = [
  'Monolith Archive',
  'Kinetic Typography',
  'Spatial Pavilion',
  'Chromatic Index',
  'Editorial Resonance',
  'Acoustic Facade',
  'Civic Courtyard',
  'Timber Horizon',
];

export const DEFAULT_STRIP_PROJECTS: StripProject[] = TITLES.map(
  (title, pIdx) => ({
    id: `proj-${pIdx + 1}`,
    title,
    href: `#proj-${pIdx + 1}`,
    tiles: Array.from({ length: pIdx % 2 === 0 ? 5 : 4 }, (_, tIdx) => {
      const pal = PALETTES[(pIdx * 3 + tIdx) % PALETTES.length];
      return {
        id: `p${pIdx + 1}-t${tIdx + 1}`,
        imageSrc: makePosterSvg(pal[0], pal[1], pal[2], pal[3], pIdx + tIdx),
        imageAlt: `${title} study ${tIdx + 1}`,
      };
    }),
  })
);
