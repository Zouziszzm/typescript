import type {
  AwardItem,
  AwardsRecognitionsConfig,
  AwardsTheme,
} from './types';

export const AWARDS_THEMES: AwardsTheme[] = [
  {
    id: 'editorial',
    label: 'Editorial',
    bg: '#f6f4ef',
    surface: '#eeebe3',
    text: '#121211',
    muted: '#6c6a63',
    border: 'rgba(18, 18, 17, 0.14)',
    certBg: '#121211',
    certText: '#f6f4ef',
    certAccent: '#d7ff64',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#0c0c0c',
    surface: '#151514',
    text: '#f5f4f0',
    muted: '#8d8c86',
    border: 'rgba(245, 244, 240, 0.14)',
    certBg: '#f5f4f0',
    certText: '#0c0c0c',
    certAccent: '#121211',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    bg: '#0b1833',
    surface: '#112246',
    text: '#eef4ff',
    muted: '#8ba7d9',
    border: 'rgba(140, 170, 224, 0.2)',
    certBg: '#eef4ff',
    certText: '#0b1833',
    certAccent: '#2653b8',
  },
];

function makeAbstractArt(
  bg: string,
  fg: string,
  accent: string,
  variant: number
): string {
  const motifs = [
    `<rect x="12" y="12" width="76" height="106" fill="none" stroke="${fg}" stroke-opacity="0.24" stroke-width="1"/><circle cx="50" cy="60" r="25" fill="${accent}"/><rect x="38" y="48" width="32" height="48" fill="${fg}" fill-opacity="0.88"/>`,
    `<path d="M0 105 L32 38 L58 78 L82 28 L100 65 L100 130 L0 130 Z" fill="${fg}" fill-opacity="0.16"/><circle cx="66" cy="44" r="15" fill="${accent}"/><line x1="12" y1="28" x2="60" y2="28" stroke="${fg}" stroke-width="2" stroke-opacity="0.78"/>`,
    `<rect x="14" y="22" width="21" height="86" fill="${fg}" fill-opacity="0.88"/><rect x="39" y="22" width="21" height="86" fill="${accent}"/><rect x="64" y="22" width="21" height="86" fill="${fg}" fill-opacity="0.22"/>`,
    `<circle cx="50" cy="65" r="35" fill="none" stroke="${fg}" stroke-width="1.5" stroke-opacity="0.4"/><circle cx="50" cy="65" r="19" fill="${accent}"/><line x1="12" y1="65" x2="88" y2="65" stroke="${fg}" stroke-width="1" stroke-opacity="0.55"/>`,
    `<polygon points="50,16 86,96 14,96" fill="${fg}" fill-opacity="0.18"/><circle cx="50" cy="70" r="17" fill="${accent}"/><rect x="26" y="106" width="48" height="2" fill="${fg}" fill-opacity="0.72"/>`,
    `<rect x="16" y="18" width="68" height="42" fill="${accent}"/><rect x="16" y="68" width="68" height="44" fill="${fg}" fill-opacity="0.86"/><circle cx="68" cy="39" r="9" fill="${bg}"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" width="100" height="130"><rect width="100" height="130" fill="${bg}"/>${motifs[variant % motifs.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_AWARDS_CONFIG: AwardsRecognitionsConfig = {
  duration: 0.4,
  initialScale: 1,
  tiltDeg: 0,
  ease: 'Out',
  theme: AWARDS_THEMES[0],
};

export const AWARD_ITEMS: AwardItem[] = [
  {
    id: 'awwwards-sotd-26',
    year: "'26",
    organization: 'Awwwards',
    project: "Static's Studio Index",
    recognition: 'Site of the Day',
    certificateNo: 'AWW-26-0419',
    date: 'Nov 2026',
    accentColor: '#d7ff64',
    imageUrl: makeAbstractArt('#121211', '#f6f4ef', '#d7ff64', 0),
  },
  {
    id: 'awwwards-dev-25',
    year: "'25",
    organization: 'Awwwards',
    project: 'Kinetic Archive',
    recognition: 'Developer Award',
    certificateNo: 'AWW-25-8821',
    date: 'Oct 2025',
    accentColor: '#9fc2ff',
    imageUrl: makeAbstractArt('#0b1833', '#eef4ff', '#9fc2ff', 1),
  },
  {
    id: 'cssda-wotd-25',
    year: "'25",
    organization: 'CSS Design Awards',
    project: 'Studio Monolith',
    recognition: 'WOTD',
    certificateNo: 'CSSDA-25-310',
    date: 'Aug 2025',
    accentColor: '#ffb38a',
    imageUrl: makeAbstractArt('#1b1917', '#f5f2eb', '#ffb38a', 2),
  },
  {
    id: 'gsap-sotd-25',
    year: "'25",
    organization: 'GSAP',
    project: 'Liquid Type Lab',
    recognition: 'Site of the Day',
    certificateNo: 'GSAP-25-104',
    date: 'May 2025',
    accentColor: '#88e29b',
    imageUrl: makeAbstractArt('#111f17', '#edf4ef', '#88e29b', 3),
  },
  {
    id: 'awwwards-typo-24',
    year: "'24",
    organization: 'Awwwards',
    project: 'Editorial Index',
    recognition: 'Typography Honor',
    certificateNo: 'AWW-24-5502',
    date: 'Dec 2024',
    accentColor: '#f4c8ff',
    imageUrl: makeAbstractArt('#1a1423', '#f7f2fa', '#f4c8ff', 4),
  },
  {
    id: 'csswinner-sotd-23',
    year: "'23",
    organization: 'CSS Winner',
    project: 'Tactile Systems',
    recognition: 'Site of the Day',
    certificateNo: 'CSSW-23-918',
    date: 'Sep 2023',
    accentColor: '#ffd97d',
    imageUrl: makeAbstractArt('#191714', '#f7f4ec', '#ffd97d', 5),
  },
];
