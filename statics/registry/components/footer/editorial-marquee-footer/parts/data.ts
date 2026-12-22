import type {
  EditorialFooterConfig,
  FooterInfoItem,
  FooterNavLink,
  FooterTheme,
  FooterThemeId,
} from './types';

export const FOOTER_THEMES: Record<FooterThemeId, FooterTheme> = {
  'chalk-editorial': {
    id: 'chalk-editorial',
    label: 'CHALK EDITORIAL',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#6e6960',
    accent: '#6d1e1a',
    border: '#e8e4dc',
  },
  'carbon-noir': {
    id: 'carbon-noir',
    label: 'CARBON NOIR',
    surface: '#121212',
    ink: '#f3f1ec',
    muted: '#8f8a82',
    accent: '#e05344',
    border: '#2a2927',
  },
  'oxblood-press': {
    id: 'oxblood-press',
    label: 'OXBLOOD PRESS',
    surface: '#6d1e1a',
    ink: '#fbf9f5',
    muted: '#e4c7c4',
    accent: '#fbf9f5',
    border: 'rgba(251, 249, 245, 0.2)',
  },
};

export const DEFAULT_FOOTER_CONFIG: EditorialFooterConfig = {
  theme: FOOTER_THEMES['chalk-editorial'],
  marqueeText: 'ALL ROADS LEAD TO ME®',
  marqueeDuration: 36,
  marqueeScale: 1,
  marqueeDirection: 'rtl',
  marqueePaused: false,
  pauseOnHover: true,
  hoverSpeed: 0.25,
  showTopArrow: true,
  showCreditLine: true,
};

export const DEFAULT_INFO_ITEMS: FooterInfoItem[] = [
  {
    label: 'BATTLEGROUND',
    value: 'Roshan Pit, Riverbank\nRadiant Mid · Lane 02',
  },
  {
    label: 'TRANSMISSION',
    value: 'oracle@fountain.gg',
    href: 'mailto:oracle@fountain.gg',
  },
  {
    label: 'CYCLE',
    value: 'Day & Night · 05:00 Respawn',
  },
];

export const DEFAULT_INDEX_LINKS: FooterNavLink[] = [
  { label: 'Fountain', href: '#fountain' },
  { label: 'Roshan Pit', href: '#roshan' },
  { label: 'Firelink', href: '#firelink' },
  { label: 'Ashina', href: '#ashina' },
  { label: 'Secret Shop', href: '#shop' },
];

export const DEFAULT_SOCIAL_LINKS: FooterNavLink[] = [
  { label: 'Dota 2', href: '#dota2' },
  { label: 'Worlds', href: '#worlds' },
  { label: 'Lordran', href: '#lordran' },
];

export const DEFAULT_LEGAL_LINKS: FooterLegalLink[] = [
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
  { label: 'Cookies', href: '#cookies' },
];

type FooterLegalLink = FooterNavLink;
