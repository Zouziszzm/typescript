import type { UpdateItem } from './types';

function makeArchitecturalSvg(
  bg: string,
  primary: string,
  accent: string,
  detail: string,
  variant: number
): string {
  const scenes = [
    `<rect width="660" height="420" fill="${bg}"/>
     <rect x="70" y="60" width="230" height="300" fill="${primary}"/>
     <rect x="320" y="120" width="270" height="240" fill="${accent}"/>
     <circle cx="455" cy="120" r="52" fill="${detail}"/>
     <line x1="70" y1="210" x2="590" y2="210" stroke="${bg}" stroke-width="3"/>`,
    `<rect width="660" height="420" fill="${bg}"/>
     <polygon points="80,360 330,68 580,360" fill="${primary}"/>
     <rect x="240" y="190" width="180" height="170" fill="${accent}"/>
     <circle cx="330" cy="145" r="32" fill="${detail}"/>`,
    `<rect width="660" height="420" fill="${bg}"/>
     <rect x="64" y="64" width="118" height="292" fill="${primary}"/>
     <rect x="202" y="64" width="118" height="292" fill="${accent}"/>
     <rect x="340" y="64" width="118" height="292" fill="${primary}" fill-opacity="0.72"/>
     <rect x="478" y="64" width="118" height="292" fill="${detail}"/>`,
    `<rect width="660" height="420" fill="${bg}"/>
     <circle cx="330" cy="210" r="145" fill="${primary}"/>
     <rect x="120" y="210" width="420" height="150" fill="${accent}"/>
     <rect x="210" y="95" width="240" height="115" fill="${detail}" fill-opacity="0.88"/>`,
    `<rect width="660" height="420" fill="${bg}"/>
     <rect x="80" y="80" width="500" height="80" fill="${primary}"/>
     <rect x="80" y="176" width="340" height="80" fill="${accent}"/>
     <rect x="80" y="272" width="440" height="80" fill="${detail}"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 420" width="660" height="420">${scenes[variant % scenes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_UPDATES: UpdateItem[] = [
  {
    id: 'update-1',
    title: 'Timber & Daylight: Folsom Medical Pavilion',
    excerpt:
      'Mass-timber canopy and healing courtyard reach structural topping out ahead of autumn commissioning.',
    date: '10.30.26',
    href: '#update-1',
    imageSrc: makeArchitecturalSvg('#1e1d1b', '#625653', '#e3c1aa', '#925434', 0),
    imageAlt: 'Mass-timber pavilion architectural study',
  },
  {
    id: 'update-2',
    title: 'CCFC Design Forum: Palm Springs Keynote',
    excerpt:
      'Sharing lessons from net-zero campus housing and adaptive reuse across California community colleges.',
    date: '10.28.26',
    href: '#update-2',
    imageSrc: makeArchitecturalSvg('#f2efe9', '#707569', '#b4c6b8', '#262626', 1),
    imageAlt: 'Palm Springs civic forum architectural composition',
  },
  {
    id: 'update-3',
    title: 'Best Real Estate Projects of the Year Awards',
    excerpt:
      'Three civic and affordable housing developments recognized for regional design excellence and community impact.',
    date: '09.24.26',
    href: '#update-3',
    imageSrc: makeArchitecturalSvg('#262626', '#925434', '#c9d3df', '#e3c1aa', 2),
    imageAlt: 'Award-winning housing facade study',
  },
  {
    id: 'update-4',
    title: 'On Broadway: Mixed-Income Urban Infill',
    excerpt:
      'Ground-floor maker studios paired with 140 transit-oriented residences open along the historic corridor.',
    date: '09.11.26',
    href: '#update-4',
    imageSrc: makeArchitecturalSvg('#e8e4dc', '#625653', '#925434', '#707569', 3),
    imageAlt: 'Urban infill courtyard geometry',
  },
  {
    id: 'update-5',
    title: 'Rancho Cordova Community Food Hub',
    excerpt:
      'Modular cold-storage, demonstration kitchen, and shaded market plaza designed for year-round neighborhood access.',
    date: '08.19.26',
    href: '#update-5',
    imageSrc: makeArchitecturalSvg('#141414', '#c9d3df', '#707569', '#e3c1aa', 4),
    imageAlt: 'Community food hub modular elevation',
  },
];
