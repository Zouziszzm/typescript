import type { NavLinkItem, NewsTicketItem, SocialLinkItem } from './types';

function makeTicketArtSvg(
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number
): string {
  const s = 200;
  const compositions = [
    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <rect x="28" y="24" width="88" height="144" fill="${accentA}"/>
     <circle cx="136" cy="68" r="32" fill="${accentB}"/>
     <line x1="0" y1="136" x2="${s}" y2="136" stroke="${ink}" stroke-opacity="0.25" stroke-width="3"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <polygon points="0,170 110,20 200,20 90,170" fill="${accentA}" fill-opacity="0.9"/>
     <rect x="112" y="88" width="60" height="84" fill="${accentB}"/>
     <circle cx="48" cy="52" r="12" fill="${ink}" fill-opacity="0.7"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <rect x="16" y="20" width="50" height="160" fill="${accentA}"/>
     <rect x="75" y="20" width="50" height="116" fill="${accentB}"/>
     <rect x="134" y="44" width="50" height="136" fill="${ink}" fill-opacity="0.22"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <circle cx="100" cy="88" r="56" fill="${accentA}"/>
     <circle cx="100" cy="88" r="28" fill="${accentB}"/>
     <rect x="40" y="128" width="120" height="44" fill="${ink}" fill-opacity="0.28"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <rect x="0" y="0" width="100" height="110" fill="${accentA}"/>
     <rect x="100" y="60" width="100" height="140" fill="${accentB}"/>
     <circle cx="56" cy="152" r="22" fill="${ink}" fill-opacity="0.65"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <rect x="24" y="32" width="152" height="44" fill="${accentA}"/>
     <rect x="24" y="92" width="110" height="36" fill="${accentB}"/>
     <rect x="24" y="144" width="72" height="28" fill="${ink}" fill-opacity="0.35"/>`,

    `<rect width="${s}" height="${s}" fill="${bg}"/>
     <polygon points="100,20 180,172 20,172" fill="${accentA}"/>
     <circle cx="100" cy="116" r="24" fill="${accentB}"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${compositions[variant % compositions.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_NAV_ITEMS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'Archive', href: '#archive' },
  { label: 'Contact', href: '#contact' },
];

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  { label: 'GitHub', href: '#github' },
  { label: 'Instagram', href: '#instagram' },
  { label: 'X / Twitter', href: '#x' },
];

export const DEFAULT_NEWS_ITEMS: NewsTicketItem[] = [
  {
    id: 'update-1',
    source: 'Release',
    date: 'Sep. 20',
    year: '2026',
    summary: 'New interactive motion components added to the registry.',
    tag: '(Update)',
    href: '#news-1',
    imageSrc: makeTicketArtSvg('#ece6dc', '#c95f3c', '#1c1b19', '#141414', 0),
  },
  {
    id: 'update-2',
    source: 'Showcase',
    date: 'Jun. 7',
    year: '2026',
    summary: 'Full-page WebGL transitions and scroll-linked typography.',
    tag: '(Feature)',
    href: '#news-2',
    imageSrc: makeTicketArtSvg('#1b1a18', '#d97745', '#f3eee5', '#ffffff', 1),
  },
  {
    id: 'update-3',
    source: 'Journal',
    date: 'May. 5',
    year: '2026',
    summary: 'Notes on GSAP clip-path morphing and GPU-composited drawers.',
    tag: '(Article)',
    href: '#news-3',
    imageSrc: makeTicketArtSvg('#dfe3e0', '#3f5a51', '#181818', '#141414', 2),
  },
  {
    id: 'update-4',
    source: 'Archive',
    date: 'Apr. 20',
    year: '2026',
    summary: 'Curated studies in kinetic layout and editorial grids.',
    tag: '(Collection)',
    href: '#news-4',
    imageSrc: makeTicketArtSvg('#23201d', '#b89463', '#f5f2eb', '#ffffff', 3),
  },
  {
    id: 'update-5',
    source: 'System',
    date: 'Mar. 6',
    year: '2026',
    summary: 'Zero-dependency CSS mask ticket corners and responsive tokens.',
    tag: '(Spec)',
    href: '#news-5',
    imageSrc: makeTicketArtSvg('#ebe7df', '#2d3142', '#d16b47', '#141414', 4),
  },
  {
    id: 'update-6',
    source: 'Lab',
    date: 'Feb. 14',
    year: '2026',
    summary: 'Experimental text reels and physics-driven micro-interactions.',
    tag: '(Experiment)',
    href: '#news-6',
    imageSrc: makeTicketArtSvg('#17191c', '#8fa399', '#e8e4dc', '#ffffff', 5),
  },
  {
    id: 'update-7',
    source: 'Changelog',
    date: 'Jan. 28',
    year: '2026',
    summary: 'Registry validation and standalone bundle exports.',
    tag: '(Release)',
    href: '#news-7',
    imageSrc: makeTicketArtSvg('#e5dfd3', '#8c3b2b', '#191919', '#141414', 6),
  },
];
