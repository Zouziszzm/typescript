import type {
  RingSlideItem,
  RingSliderTheme,
  RingThemeId,
  RingUnfoldSliderConfig,
} from './types';

export const RING_THEMES: Record<RingThemeId, RingSliderTheme> = {
  'gallery-light': {
    id: 'gallery-light',
    label: 'GALLERY LIGHT',
    background: '#fbf9f5',
    ink: '#141414',
    muted: '#73706b',
    faint: '#9e9990',
    border: '#e8e4dc',
    cardBg: '#efebe2',
    panelBg: '#faf8f4',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'WARM STONE',
    background: '#efebe2',
    ink: '#1d1b18',
    muted: '#69635a',
    faint: '#8c857b',
    border: '#d6d0c4',
    cardBg: '#e4dfd4',
    panelBg: '#eae5da',
  },
  'carbon-studio': {
    id: 'carbon-studio',
    label: 'CARBON STUDIO',
    background: '#141414',
    ink: '#f5f2eb',
    muted: '#9d988f',
    faint: '#6b6760',
    border: '#2c2b29',
    cardBg: '#1f1e1c',
    panelBg: '#1c1b1a',
  },
};

export const DEFAULT_RING_CONFIG: RingUnfoldSliderConfig = {
  initialMode: 'showcase',
  introDurationMs: 4200,
  initialThumbSize: 8,
  cardSize: 240,
  cardGap: 6,
  ringRadius: 680,
  velocitySkew: 55,
  innerParallax: 0.08,
  autoRotateSpeed: 0,
  theme: RING_THEMES['gallery-light'],
};

function makeEditorialFrameSvg(
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number,
  ratio: number = 1
): string {
  const w = 640;
  const h = Math.round(640 / ratio);

  const compositions = [
    // 0: Minimalist architectural monolith + horizon
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <rect x="${w * 0.14}" y="${h * 0.12}" width="${w * 0.44}" height="${h * 0.72}" fill="${accentA}"/>
     <circle cx="${w * 0.68}" cy="${h * 0.34}" r="${w * 0.16}" fill="${accentB}"/>
     <line x1="0" y1="${h * 0.68}" x2="${w}" y2="${h * 0.68}" stroke="${ink}" stroke-opacity="0.22" stroke-width="2"/>`,

    // 1: Diagonal light beam & brutalist frame
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <polygon points="0,${h * 0.85} ${w * 0.55},${h * 0.1} ${w},${h * 0.1} ${w * 0.45},${h * 0.85}" fill="${accentA}" fill-opacity="0.88"/>
     <rect x="${w * 0.56}" y="${h * 0.44}" width="${w * 0.3}" height="${h * 0.42}" fill="${accentB}"/>
     <circle cx="${w * 0.24}" cy="${h * 0.26}" r="${w * 0.06}" fill="${ink}" fill-opacity="0.7"/>`,

    // 2: Vertical typographic columns / gallery triptych
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <rect x="${w * 0.08}" y="${h * 0.1}" width="${w * 0.25}" height="${h * 0.8}" fill="${accentA}"/>
     <rect x="${w * 0.375}" y="${h * 0.1}" width="${w * 0.25}" height="${h * 0.58}" fill="${accentB}"/>
     <rect x="${w * 0.67}" y="${h * 0.22}" width="${w * 0.25}" height="${h * 0.68}" fill="${ink}" fill-opacity="0.16"/>`,

    // 3: Radial halo & sculptural plinth
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <circle cx="${w * 0.5}" cy="${h * 0.44}" r="${w * 0.24}" fill="${accentA}"/>
     <circle cx="${w * 0.5}" cy="${h * 0.44}" r="${w * 0.12}" fill="${accentB}"/>
     <rect x="${w * 0.2}" y="${h * 0.64}" width="${w * 0.6}" height="${h * 0.22}" fill="${ink}" fill-opacity="0.25"/>`,

    // 4: Split editorial grid
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <rect x="0" y="0" width="${w * 0.5}" height="${h * 0.55}" fill="${accentA}"/>
     <rect x="${w * 0.5}" y="${h * 0.3}" width="${w * 0.5}" height="${h * 0.7}" fill="${accentB}"/>
     <circle cx="${w * 0.28}" cy="${h * 0.76}" r="${w * 0.11}" fill="${ink}" fill-opacity="0.6"/>`,

    // 5: Swiss poster bars
    `<rect width="${w}" height="${h}" fill="${bg}"/>
     <rect x="${w * 0.1}" y="${h * 0.14}" width="${w * 0.8}" height="${h * 0.16}" fill="${accentA}"/>
     <rect x="${w * 0.1}" y="${h * 0.38}" width="${w * 0.54}" height="${h * 0.16}" fill="${accentB}"/>
     <rect x="${w * 0.1}" y="${h * 0.62}" width="${w * 0.68}" height="${h * 0.22}" fill="${ink}" fill-opacity="0.2"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${compositions[variant % compositions.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeRingItem(
  id: string,
  index: string,
  title: string,
  category: string,
  service: string,
  year: string,
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number
): RingSlideItem {
  return {
    id,
    index,
    title,
    category,
    service,
    year,
    imageUrl: makeEditorialFrameSvg(bg, accentA, accentB, ink, variant, 1),
    canvasSpec: {
      bg,
      accentA,
      accentB,
      ink,
      variant,
      aspectRatio: 1,
    },
  };
}

export const DEFAULT_RING_ITEMS: RingSlideItem[] = [
  makeRingItem(
    'studio-dado',
    '01',
    'STUDIO DADO',
    'SPATIAL STUDY',
    'ARCHITECTURE + IDENTITY',
    '2026',
    '#171614',
    '#b89a78',
    '#524438',
    '#f2ece4',
    0
  ),
  makeRingItem(
    'travertine-form',
    '02',
    'TRAVERTINE FORM',
    'MATERIAL PALETTE',
    'PRODUCT DESIGN + DIRECTION',
    '2026',
    '#1d1c1a',
    '#8c7258',
    '#d9c6b0',
    '#ffffff',
    3
  ),
  makeRingItem(
    'dossier-grid',
    '03',
    'DOSSIER GRID',
    'TYPOGRAPHY',
    'EDITORIAL + MOTION SYSTEM',
    '2026',
    '#121316',
    '#6b705c',
    '#cb997e',
    '#f8f5f0',
    2
  ),
  makeRingItem(
    'the-lookback',
    '04',
    'THE LOOKBACK',
    'MONOGRAPH',
    'DIGITAL EXPERIENCE + PRINT',
    '2025',
    '#0e141b',
    '#3a6ea5',
    '#ff6b35',
    '#f7f9fb',
    4
  ),
  makeRingItem(
    'koto-living',
    '05',
    'KOTO LIVING',
    'ARCHITECTURE',
    'SPATIAL DESIGN + WEB',
    '2025',
    '#141714',
    '#586957',
    '#c2b9a7',
    '#f4f1ea',
    1
  ),
  makeRingItem(
    'mono-acoustics',
    '06',
    'MONO ACOUSTICS',
    'INDUSTRIAL DESIGN',
    'HARDWARE + INTERFACE',
    '2025',
    '#111113',
    '#52525b',
    '#e4e4e7',
    '#ffffff',
    5
  ),
  makeRingItem(
    'solaris-pavilion',
    '07',
    'SOLARIS PAVILION',
    'EXHIBITION',
    'CURATION + INTERACTION',
    '2024',
    '#262320',
    '#fbf9f5',
    '#c2593f',
    '#ffffff',
    0
  ),
];
