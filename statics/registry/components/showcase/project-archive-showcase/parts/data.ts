import type { ArchiveProject, EditorialCanvasSpec, ProjectMediaItem } from './types';

function makeEditorialFrameSvg(
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number,
  ratio: number
): string {
  const w = 600;
  const h = Math.round(600 / ratio);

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
     <circle cx="${w * 0.5}" cy="${h * 0.44}" r="${w * 0.28}" fill="${accentA}"/>
     <circle cx="${w * 0.5}" cy="${h * 0.44}" r="${w * 0.14}" fill="${accentB}"/>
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

/**
 * Renders a frame directly to an HTMLCanvasElement using 2D Canvas primitives.
 * This bypasses Safari WebKit's SVG-to-WebGL texImage2D clipping/zooming bug completely.
 */
export function renderFrameToCanvas(
  spec: EditorialCanvasSpec | undefined,
  fallbackImg: HTMLImageElement,
  aspectRatio: number
): HTMLCanvasElement {
  const w = 600;
  const h = Math.max(1, Math.round(600 / (spec?.aspectRatio || aspectRatio || 1)));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (!spec) {
    try {
      ctx.drawImage(fallbackImg, 0, 0, w, h);
    } catch {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
    }
    return canvas;
  }

  const { bg, accentA, accentB, ink, variant } = spec;
  const v = variant % 6;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (v === 0) {
    ctx.fillStyle = accentA;
    ctx.fillRect(w * 0.14, h * 0.12, w * 0.44, h * 0.72);

    ctx.fillStyle = accentB;
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.34, w * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.lineTo(w, h * 0.68);
    ctx.stroke();
    ctx.restore();
  } else if (v === 1) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = accentA;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.85);
    ctx.lineTo(w * 0.55, h * 0.1);
    ctx.lineTo(w, h * 0.1);
    ctx.lineTo(w * 0.45, h * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = accentB;
    ctx.fillRect(w * 0.56, h * 0.44, w * 0.3, h * 0.42);

    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(w * 0.24, h * 0.26, w * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (v === 2) {
    ctx.fillStyle = accentA;
    ctx.fillRect(w * 0.08, h * 0.1, w * 0.25, h * 0.8);

    ctx.fillStyle = accentB;
    ctx.fillRect(w * 0.375, h * 0.1, w * 0.25, h * 0.58);

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = ink;
    ctx.fillRect(w * 0.67, h * 0.22, w * 0.25, h * 0.68);
    ctx.restore();
  } else if (v === 3) {
    ctx.fillStyle = accentA;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, w * 0.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentB;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, w * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = ink;
    ctx.fillRect(w * 0.2, h * 0.64, w * 0.6, h * 0.22);
    ctx.restore();
  } else if (v === 4) {
    ctx.fillStyle = accentA;
    ctx.fillRect(0, 0, w * 0.5, h * 0.55);

    ctx.fillStyle = accentB;
    ctx.fillRect(w * 0.5, h * 0.3, w * 0.5, h * 0.7);

    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(w * 0.28, h * 0.76, w * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = accentA;
    ctx.fillRect(w * 0.1, h * 0.14, w * 0.8, h * 0.16);

    ctx.fillStyle = accentB;
    ctx.fillRect(w * 0.1, h * 0.38, w * 0.54, h * 0.16);

    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = ink;
    ctx.fillRect(w * 0.1, h * 0.62, w * 0.68, h * 0.22);
    ctx.restore();
  }

  return canvas;
}

function makeMediaItem(
  id: string,
  alt: string,
  aspectRatio: number,
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number,
  caption?: string
): ProjectMediaItem {
  return {
    id,
    src: makeEditorialFrameSvg(bg, accentA, accentB, ink, variant, aspectRatio),
    alt,
    aspectRatio,
    caption,
    canvasSpec: {
      bg,
      accentA,
      accentB,
      ink,
      variant,
      aspectRatio,
    },
  };
}

export const DEFAULT_ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    slug: 'studio-dado',
    title: 'Studio DADO',
    description:
      'Digital flagship for Miami-based hospitality interior architecture studio Studio DADO. Built around quiet editorial pacing, generous negative space, and tactile material studies.',
    liveUrl: 'https://studiodado.com',
    meta: [
      { label: 'Year', value: '2025' },
      { label: 'Client', value: 'Studio DADO' },
      { label: 'Role', value: 'Art Direction, Web Design' },
      { label: 'Recognition', value: 'Awwwards SOTD' },
    ],
    media: [
      makeMediaItem(
        'studio-dado-0',
        'Studio DADO — hospitality atrium spatial study',
        1.05,
        '#171614',
        '#b89a78',
        '#524438',
        '#f2ece4',
        0,
        'Flagship editorial grid & spatial index'
      ),
      makeMediaItem(
        'studio-dado-1',
        'Studio DADO — bespoke travertine material palette',
        0.99,
        '#1d1c1a',
        '#8c7258',
        '#d9c6b0',
        '#ffffff',
        3
      ),
      makeMediaItem(
        'studio-dado-2',
        'Studio DADO — project dossier typography',
        0.85,
        '#121316',
        '#6b705c',
        '#cb997e',
        '#f8f5f0',
        2
      ),
      makeMediaItem(
        'studio-dado-3',
        'Studio DADO — suite lighting study',
        0.78,
        '#191716',
        '#a5a58d',
        '#ddbea9',
        '#ffffff',
        1
      ),
    ],
  },
  {
    slug: 'the-lookback',
    title: 'The Lookback',
    description:
      'Interactive annual retrospective capturing cultural shifts, visual essays, and sonic archives in a continuous scroll-reactive publication.',
    liveUrl: 'https://thelookback.co',
    meta: [
      { label: 'Year', value: '2025' },
      { label: 'Client', value: 'Lookback Editorial' },
      { label: 'Role', value: 'Design, Motion Direction' },
      { label: 'Recognition', value: 'FWA of the Day' },
    ],
    media: [
      makeMediaItem(
        'the-lookback-0',
        'The Lookback — cover monograph',
        0.68,
        '#0e141b',
        '#3a6ea5',
        '#ff6b35',
        '#f7f9fb',
        4,
        'Monograph cover & chapter index'
      ),
      makeMediaItem(
        'the-lookback-1',
        'The Lookback — timeline spread',
        1.25,
        '#141923',
        '#ff9f1c',
        '#2ec4b6',
        '#ffffff',
        5
      ),
      makeMediaItem(
        'the-lookback-2',
        'The Lookback — archival index view',
        0.8,
        '#11161d',
        '#5c80bc',
        '#e0fbfc',
        '#ffffff',
        0
      ),
    ],
  },
  {
    slug: 'koto-living',
    title: 'Koto Living',
    description:
      'Modular timber cabin architecture and Scandinavian-inspired off-grid retreats presented with calm, measured transitions and crisp technical specification sheets.',
    liveUrl: 'https://kotocabins.com',
    meta: [
      { label: 'Year', value: '2024' },
      { label: 'Client', value: 'Koto Design' },
      { label: 'Role', value: 'Digital Design, Art Direction' },
      { label: 'Deliverables', value: 'Brand System, E-Commerce' },
    ],
    media: [
      makeMediaItem(
        'koto-living-0',
        'Koto Living — charred larch cabin elevation',
        0.75,
        '#141714',
        '#586957',
        '#c2b9a7',
        '#f4f1ea',
        2
      ),
      makeMediaItem(
        'koto-living-1',
        'Koto Living — forest sanctuary interior',
        1.33,
        '#1b1f1b',
        '#8f9e8b',
        '#e5dfd3',
        '#ffffff',
        1
      ),
      makeMediaItem(
        'koto-living-2',
        'Koto Living — floorplan configurator',
        0.9,
        '#171a16',
        '#4a5749',
        '#d4a373',
        '#ffffff',
        3
      ),
    ],
  },
  {
    slug: 'mono-acoustics',
    title: 'Mono Acoustics',
    description:
      'Precision-machined aluminum studio monitors and spatial audio hardware. The web experience pairs stark industrial photography with fluid micro-interactions.',
    liveUrl: 'https://monoacoustics.audio',
    meta: [
      { label: 'Year', value: '2024' },
      { label: 'Client', value: 'Mono Labs' },
      { label: 'Role', value: 'Creative Direction' },
      { label: 'Recognition', value: 'Siteinspire Featured' },
    ],
    media: [
      makeMediaItem(
        'mono-acoustics-0',
        'Mono Acoustics — milled aluminum driver detail',
        1.0,
        '#111113',
        '#52525b',
        '#e4e4e7',
        '#ffffff',
        3
      ),
      makeMediaItem(
        'mono-acoustics-1',
        'Mono Acoustics — frequency response monograph',
        0.72,
        '#0d0d0f',
        '#3f3f46',
        '#f97316',
        '#fafafa',
        5
      ),
      makeMediaItem(
        'mono-acoustics-2',
        'Mono Acoustics — studio setup',
        1.15,
        '#18181b',
        '#71717a',
        '#d4d4d8',
        '#ffffff',
        0
      ),
      makeMediaItem(
        'mono-acoustics-3',
        'Mono Acoustics — packaging system',
        0.67,
        '#131316',
        '#27272a',
        '#a1a1aa',
        '#ffffff',
        4
      ),
    ],
  },
  {
    slug: 'maison-verre',
    title: 'Maison Verre',
    description:
      'Contemporary glassblowing atelier and architectural lighting collection from Antwerp. Designed to highlight refraction, shadow, and handcrafted imperfection.',
    liveUrl: 'https://maisonverre.be',
    meta: [
      { label: 'Year', value: '2024' },
      { label: 'Client', value: 'Maison Verre Antwerp' },
      { label: 'Role', value: 'Art Direction, Web Design' },
      { label: 'Recognition', value: 'Awwwards Developer Award' },
    ],
    media: [
      makeMediaItem(
        'maison-verre-0',
        'Maison Verre — smoked glass pendant study',
        0.7,
        '#1a1517',
        '#9d6b73',
        '#e8cfc8',
        '#ffffff',
        1
      ),
      makeMediaItem(
        'maison-verre-1',
        'Maison Verre — kiln studio archive',
        0.88,
        '#171315',
        '#c89b7b',
        '#f2e2d2',
        '#ffffff',
        3
      ),
      makeMediaItem(
        'maison-verre-2',
        'Maison Verre — exhibition catalogue',
        1.2,
        '#120f11',
        '#7d5a60',
        '#d8b4a0',
        '#ffffff',
        2
      ),
    ],
  },
  {
    slug: 'nordic-archive',
    title: 'Nordic Archive',
    description:
      'Curated digital repository of mid-century Nordic industrial design, featuring rapid visual filtering, proportional grid layouts, and crisp archival metadata.',
    liveUrl: 'https://nordicarchive.org',
    meta: [
      { label: 'Year', value: '2023' },
      { label: 'Client', value: 'Nordic Design Trust' },
      { label: 'Role', value: 'Product Design, UI' },
      { label: 'Deliverables', value: 'Archive Platform' },
    ],
    media: [
      makeMediaItem(
        'nordic-archive-0',
        'Nordic Archive — catalog index',
        0.8,
        '#15171a',
        '#4f6d7a',
        '#c0d6df',
        '#ffffff',
        5
      ),
      makeMediaItem(
        'nordic-archive-1',
        'Nordic Archive — bentwood chair study',
        1.05,
        '#111417',
        '#6c809a',
        '#eae2b7',
        '#ffffff',
        0
      ),
      makeMediaItem(
        'nordic-archive-2',
        'Nordic Archive — typography specimen',
        0.67,
        '#191b1f',
        '#3d5a80',
        '#ee6c4d',
        '#ffffff',
        4
      ),
    ],
  },
  {
    slug: 'forma-type',
    title: 'Forma Type Foundry',
    description:
      'Independent Swiss-Belgian type foundry showcasing variable grotesque and editorial serif families through interactive specimen sheets.',
    liveUrl: 'https://formatype.ch',
    meta: [
      { label: 'Year', value: '2023' },
      { label: 'Client', value: 'Forma Foundry' },
      { label: 'Role', value: 'Web Design, Interactive Specimens' },
      { label: 'Recognition', value: 'Typewolf Site of the Day' },
    ],
    media: [
      makeMediaItem(
        'forma-type-0',
        'Forma Type — Grotesque 04 specimen',
        0.74,
        '#121212',
        '#d62828',
        '#eae2b7',
        '#ffffff',
        2
      ),
      makeMediaItem(
        'forma-type-1',
        'Forma Type — variable axis tester',
        1.3,
        '#161616',
        '#f77f00',
        '#fcbf49',
        '#ffffff',
        5
      ),
      makeMediaItem(
        'forma-type-2',
        'Forma Type — editorial poster',
        0.82,
        '#101010',
        '#457b9d',
        '#f1faee',
        '#ffffff',
        1
      ),
    ],
  },
];
