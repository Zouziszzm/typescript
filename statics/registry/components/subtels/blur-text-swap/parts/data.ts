import type {
  BlurSlideItem,
  BlurSwapTheme,
  BlurTextSwapConfig,
  BlurThemeId,
} from './types';

function makeEditorialArt(
  bg: string,
  fg: string,
  accent: string,
  variant: number
): string {
  const motifs = [
    `<rect x="64" y="64" width="672" height="372" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="2"/><circle cx="320" cy="250" r="124" fill="${accent}"/><rect x="424" y="130" width="160" height="240" fill="${fg}" fill-opacity="0.88"/>`,
    `<path d="M0 420 L240 120 L420 310 L620 96 L800 280 L800 500 L0 500 Z" fill="${fg}" fill-opacity="0.14"/><circle cx="540" cy="186" r="76" fill="${accent}"/><line x1="72" y1="112" x2="310" y2="112" stroke="${fg}" stroke-width="4" stroke-opacity="0.72"/>`,
    `<rect x="110" y="88" width="164" height="324" fill="${fg}" fill-opacity="0.86"/><rect x="318" y="88" width="164" height="324" fill="${accent}"/><rect x="526" y="88" width="164" height="324" fill="${fg}" fill-opacity="0.2"/>`,
    `<circle cx="400" cy="250" r="168" fill="none" stroke="${fg}" stroke-width="2.5" stroke-opacity="0.38"/><circle cx="400" cy="250" r="92" fill="${accent}"/><line x1="80" y1="250" x2="720" y2="250" stroke="${fg}" stroke-width="2" stroke-opacity="0.5"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="${bg}"/>${motifs[variant % motifs.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const BLUR_SWAP_THEMES: Record<BlurThemeId, BlurSwapTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#6f6b64',
    accent: '#8a3228',
    border: '#e5e0d6',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#111111',
    ink: '#f3f1ec',
    muted: '#9b968e',
    accent: '#d95344',
    border: '#262523',
  },
  'warm-paper': {
    id: 'warm-paper',
    label: 'WARM PAPER',
    surface: '#efeae0',
    ink: '#1c1a17',
    muted: '#666057',
    accent: '#2c4a3c',
    border: '#d4cec2',
  },
};

export const DEFAULT_BLUR_SWAP_CONFIG: BlurTextSwapConfig = {
  theme: BLUR_SWAP_THEMES['editorial-light'],
  blurPx: 8,
  blurInDuration: 0.18,
  holdMs: 120,
  resolveDuration: 0.8,
  staggerMs: 35,
  ease: 'power2.out',
  autoPlay: false,
  intervalMs: 3600,
};

export const BLUR_SLIDE_ITEMS: BlurSlideItem[] = [
  {
    id: 'monolith-type',
    category: 'ART DIRECTION',
    title: 'Monolith Type System',
    description:
      'Optical rhythm and quiet typographic hierarchy built for long-form architectural monographs.',
    year: '2026',
    image: makeEditorialArt('#e9e3d7', '#181816', '#9a3b30', 0),
    alt: 'Geometric architectural composition in warm stone and terracotta',
  },
  {
    id: 'kuro-sound',
    category: 'DIGITAL PRODUCT',
    title: 'Kuro Spatial Audio',
    description:
      'Tactile hardware interface translating acoustic resonance into restrained monochrome controls.',
    year: '2025',
    image: makeEditorialArt('#1b1b1a', '#ece9e1', '#d25646', 1),
    alt: 'Minimalist dark horizon composition with vermilion circle',
  },
  {
    id: 'atelier-forma',
    category: 'BRAND IDENTITY',
    title: 'Atelier Forma Kyoto',
    description:
      'Three-column grid studies and ceramic packaging inspired by raw kiln glazes and linen paper.',
    year: '2025',
    image: makeEditorialArt('#e2ddd1', '#22211e', '#325142', 2),
    alt: 'Three vertical architectural pillars in charcoal and forest green',
  },
  {
    id: 'solstice-journal',
    category: 'EDITORIAL WEB',
    title: 'Solstice Issue 09',
    description:
      'Interactive seasonal anthology pairing slow-dissolve photography with soft-focus captions.',
    year: '2026',
    image: makeEditorialArt('#dad3c5', '#171614', '#b56a3a', 3),
    alt: 'Concentric orbital rings bisected by a fine horizon line',
  },
];
