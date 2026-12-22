import type {
  CurtainHoverRevealConfig,
  CurtainRevealItem,
  CurtainTheme,
  CurtainThemeId,
} from './types';

function makeCurtainSvg(bg: string, fg: string, accent: string, variant: number): string {
  const shapes = [
    `<rect x="36" y="48" width="328" height="404" fill="none" stroke="${fg}" stroke-width="3" stroke-opacity="0.32"/><circle cx="156" cy="240" r="88" fill="${accent}"/><rect x="228" y="136" width="96" height="228" fill="${fg}" fill-opacity="0.88"/>`,
    `<path d="M0 400 L164 110 L276 310 L400 84 L400 500 L0 500 Z" fill="${fg}" fill-opacity="0.16"/><circle cx="276" cy="176" r="64" fill="${accent}"/><line x1="36" y1="96" x2="210" y2="96" stroke="${fg}" stroke-width="5"/>`,
    `<rect x="52" y="76" width="84" height="348" fill="${fg}" fill-opacity="0.86"/><rect x="158" y="76" width="84" height="348" fill="${accent}"/><rect x="264" y="76" width="84" height="348" fill="${fg}" fill-opacity="0.24"/>`,
    `<circle cx="200" cy="250" r="136" fill="none" stroke="${fg}" stroke-width="3" stroke-opacity="0.4"/><circle cx="200" cy="250" r="72" fill="${accent}"/><line x1="0" y1="250" x2="400" y2="250" stroke="${fg}" stroke-width="2.5" stroke-opacity="0.6"/>`,
    `<polygon points="48,412 200,88 352,412" fill="${accent}"/><rect x="140" y="276" width="120" height="136" fill="${fg}" fill-opacity="0.9"/>`,
    `<circle cx="128" cy="156" r="68" fill="${fg}" fill-opacity="0.18"/><rect x="92" y="196" width="216" height="216" fill="none" stroke="${fg}" stroke-width="3"/><circle cx="244" cy="304" r="56" fill="${accent}"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><rect width="400" height="500" fill="${bg}"/>${shapes[variant % shapes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CURTAIN_THEMES: Record<CurtainThemeId, CurtainTheme> = {
  'gallery-light': {
    id: 'gallery-light',
    label: 'GALLERY LIGHT',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#6f6b64',
    curtainColor: '#fbf9f5',
    accent: '#6d1e1a',
    border: '#e8e4dc',
  },
  'carbon-studio': {
    id: 'carbon-studio',
    label: 'CARBON STUDIO',
    surface: '#141414',
    ink: '#f4f2ed',
    muted: '#9d988f',
    curtainColor: '#141414',
    accent: '#d9483b',
    border: '#2c2b29',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'WARM STONE',
    surface: '#efebe2',
    ink: '#1d1b18',
    muted: '#69635a',
    curtainColor: '#efebe2',
    accent: '#2f483b',
    border: '#d6d0c4',
  },
};

export const DEFAULT_CURTAIN_CONFIG: CurtainHoverRevealConfig = {
  theme: CURTAIN_THEMES['gallery-light'],
  variant: 'skew-stripes',
  clipDirection: 'bottom-up',
  stripes: 9,
  skew: -15,
  curtainDuration: 1.4,
  curtainStagger: 0.08,
  hoverScale: 1.05,
  hoverDuration: 0.4,
  showSecondaryClip: true,
};

export const DEFAULT_CURTAIN_ITEMS: CurtainRevealItem[] = [
  {
    id: 'silence-fool',
    index: '01',
    title: 'There Is Purity in Silence',
    category: 'Dota 2 · Silencer',
    year: '2013',
    imageUrl: makeCurtainSvg('#262320', '#fbf9f5', '#c2593f', 0),
    detailUrl: makeCurtainSvg('#d6cfc4', '#141414', '#6d1e1a', 3),
    alt: 'Abstract geometric composition of circle and monolith frame',
  },
  {
    id: 'ghastly-eyrie',
    index: '02',
    title: 'I Serve the Ghastly Eyrie',
    category: 'Dota 2 · Skywrath Mage',
    year: '2013',
    imageUrl: makeCurtainSvg('#141414', '#fbf9f5', '#e63946', 1),
    detailUrl: makeCurtainSvg('#f1ece1', '#141414', '#1d3557', 4),
    alt: 'Abstract angular horizon and solar disc composition',
  },
  {
    id: 'consumer-of-worlds',
    index: '03',
    title: 'My Form Collapses Into Being',
    category: 'Dota 2 · Enigma',
    year: '2013',
    imageUrl: makeCurtainSvg('#0f172a', '#f8fafc', '#f59e0b', 2),
    detailUrl: makeCurtainSvg('#1c1917', '#fafaf9', '#dc2626', 5),
    alt: 'Abstract tri-column vertical bar and concentric ring study',
  },
];
