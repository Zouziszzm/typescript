import type { StagerPresetId, StagerRollConfig, StagerRollItem, StagerTheme } from './types';

function makeFrameSvg(bg: string, fg: string, accent: string, variant: number): string {
  const shapes = [
    `<rect x="18" y="18" width="156" height="94" fill="none" stroke="${fg}" stroke-width="2" stroke-opacity="0.35"/><circle cx="72" cy="65" r="28" fill="${accent}"/><rect x="112" y="34" width="44" height="62" fill="${fg}" fill-opacity="0.88"/>`,
    `<path d="M0 105 L78 26 L132 82 L192 18 L192 130 L0 130 Z" fill="${fg}" fill-opacity="0.18"/><circle cx="136" cy="46" r="22" fill="${accent}"/><line x1="16" y1="26" x2="96" y2="26" stroke="${fg}" stroke-width="3"/>`,
    `<rect x="24" y="22" width="40" height="86" fill="${fg}" fill-opacity="0.85"/><rect x="76" y="22" width="40" height="86" fill="${accent}"/><rect x="128" y="22" width="40" height="86" fill="${fg}" fill-opacity="0.25"/>`,
    `<circle cx="96" cy="65" r="46" fill="none" stroke="${fg}" stroke-width="2" stroke-opacity="0.4"/><circle cx="96" cy="65" r="24" fill="${accent}"/><line x1="0" y1="65" x2="192" y2="65" stroke="${fg}" stroke-width="1.5" stroke-opacity="0.6"/>`,
    `<polygon points="22,110 96,18 170,110" fill="${accent}"/><rect x="70" y="70" width="52" height="40" fill="${fg}" fill-opacity="0.9"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 130" width="192" height="130"><rect width="192" height="130" fill="${bg}"/>${shapes[variant % shapes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildThumbSet(
  title: string,
  palettes: [string, string, string][]
): { src: string; alt: string }[] {
  return palettes.map(([bg, fg, accent], i) => ({
    src: makeFrameSvg(bg, fg, accent, i),
    alt: `${title} — Frame 0${i + 1}`,
  }));
}

export const STAGER_PRESETS: Record<StagerPresetId, StagerTheme> = {
  'oxblood-archive': {
    id: 'oxblood-archive',
    label: 'OXBLOOD ARCHIVE',
    surface: '#fbf9f5',
    ink: '#141414',
    accent: '#6d1e1a',
    hoverInk: '#ffffff',
  },
  'obsidian-roll': {
    id: 'obsidian-roll',
    label: 'OBSIDIAN ROLL',
    surface: '#fbf9f5',
    ink: '#141414',
    accent: '#141414',
    hoverInk: '#fbf9f5',
  },
  'signal-crimson': {
    id: 'signal-crimson',
    label: 'SIGNAL CRIMSON',
    surface: '#fbf9f5',
    ink: '#141414',
    accent: '#b91c1c',
    hoverInk: '#ffffff',
  },
};

export const DEFAULT_STAGER_CONFIG: StagerRollConfig = {
  preset: 'oxblood-archive',
  theme: { ...STAGER_PRESETS['oxblood-archive'] },
  direction: 'rtl',
  trackDuration: 20,
  stripeOpacity: 0.05,
  staggerMs: 40,
  revealDuration: 0.25,
  rowPadY: 16,
  hoverPadY: 22,
  thumbWidth: 86,
  thumbGap: 3,
};

export const DEFAULT_STAGER_ROLL_ITEMS: StagerRollItem[] = [
  {
    id: 'item-01',
    index: '01',
    title: 'Editorial Grid System',
    date: 'Series 01 · Archive',
    href: '#item-01',
    images: buildThumbSet('Editorial Grid System', [
      ['#262320', '#fbf9f5', '#c2593f'],
      ['#d6cfc4', '#141414', '#6d1e1a'],
      ['#1a1917', '#e8e2d5', '#d97757'],
      ['#453f39', '#fbf9f5', '#e09f3e'],
      ['#141414', '#fbf9f5', '#9e2a2b'],
    ]),
  },
  {
    id: 'item-02',
    index: '02',
    title: 'Kinetic Type Specimen',
    date: 'Series 02 · Archive',
    href: '#item-02',
    images: buildThumbSet('Kinetic Type Specimen', [
      ['#141414', '#fbf9f5', '#e63946'],
      ['#f1ece1', '#141414', '#1d3557'],
      ['#2b2d42', '#edf2f4', '#ef233c'],
      ['#e5dfd3', '#141414', '#d90429'],
      ['#1b1b1b', '#fbf9f5', '#f4a261'],
    ]),
  },
  {
    id: 'item-03',
    index: '03',
    title: 'Monolith Surface Study',
    date: 'Series 03 · Archive',
    href: '#item-03',
    images: buildThumbSet('Monolith Surface Study', [
      ['#0f172a', '#f8fafc', '#f59e0b'],
      ['#1e293b', '#e2e8f0', '#38bdf8'],
      ['#141414', '#fbf9f5', '#fb923c'],
      ['#334155', '#f1f5f9', '#fbbf24'],
      ['#090d16', '#e2e8f0', '#ef4444'],
    ]),
  },
  {
    id: 'item-04',
    index: '04',
    title: 'Modular Poster Index',
    date: 'Series 04 · Archive',
    href: '#item-04',
    images: buildThumbSet('Modular Poster Index', [
      ['#1c1917', '#fafaf9', '#dc2626'],
      ['#e7e5e4', '#1c1917', '#991b1b'],
      ['#292524', '#f5f5f4', '#ea580c'],
      ['#171717', '#fafafa', '#b91c1c'],
      ['#d6d3d1', '#1c1917', '#44403c'],
    ]),
  },
  {
    id: 'item-05',
    index: '05',
    title: 'Chromatic Rhythm',
    date: 'Series 05 · Archive',
    href: '#item-05',
    images: buildThumbSet('Chromatic Rhythm', [
      ['#121212', '#fbf9f5', '#d4a373'],
      ['#222222', '#e5e5e5', '#bc6c25'],
      ['#eae4dc', '#141414', '#6d1e1a'],
      ['#18181b', '#f4f4f5', '#eab308'],
      ['#27272a', '#fafafa', '#f97316'],
    ]),
  },
  {
    id: 'item-06',
    index: '06',
    title: 'Geometric Folio',
    date: 'Series 06 · Archive',
    href: '#item-06',
    images: buildThumbSet('Geometric Folio', [
      ['#1b241e', '#f4f3ee', '#84a98c'],
      ['#dad7cd', '#1b241e', '#52796f'],
      ['#2f3e46', '#f4f3ee', '#cad2c5'],
      ['#354f52', '#fbf9f5', '#e07a5f'],
      ['#141414', '#eae2b7', '#588157'],
    ]),
  },
];
