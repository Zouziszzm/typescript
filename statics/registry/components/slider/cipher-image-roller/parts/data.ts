import type {
  CipherRollerConfig,
  CipherRollerItem,
  CipherRollerTheme,
  CipherThemeId,
  EditorialCanvasSpec,
} from './types';

export const CIPHER_THEMES: Record<CipherThemeId, CipherRollerTheme> = {
  'gallery-light': {
    id: 'gallery-light',
    label: 'GALLERY LIGHT',
    background: '#fbf9f5',
    ink: '#141414',
    muted: '#73706b',
    border: '#e8e4dc',
    panelBg: '#faf8f4',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'WARM STONE',
    background: '#efebe2',
    ink: '#1d1b18',
    muted: '#69635a',
    border: '#d6d0c4',
    panelBg: '#eae5da',
  },
  'carbon-studio': {
    id: 'carbon-studio',
    label: 'CARBON STUDIO',
    background: '#141414',
    ink: '#f5f2eb',
    muted: '#9d988f',
    border: '#2c2b29',
    panelBg: '#1c1b1a',
  },
};

export const DEFAULT_CIPHER_CONFIG: CipherRollerConfig = {
  scrollDistortion: 0.25,
  rgbShift: 0.2,
  radiusXRatio: 0.28,
  radiusYRatio: 0.27,
  tiltDeg: -22,
  cardWidthRatio: 0.175,
  innerParallax: 0.12,
  autoOrbitSpeed: 0.06,
  damping: 7.5,
  theme: CIPHER_THEMES['gallery-light'],
};

function makeEditorialFrameSvg(
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number,
  ratio: number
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

/**
 * Renders our standard Statics geometric editorial compositions onto an HTMLCanvasElement
 * for crisp, cross-browser WebGL2 texture upload (and supports external/public image elements).
 */
export function renderCipherFrameToCanvas(
  spec: EditorialCanvasSpec | undefined,
  loadedImage?: HTMLImageElement | null
): HTMLCanvasElement {
  const ratio = spec?.aspectRatio || 1.58;
  const w = 640;
  const h = Math.max(1, Math.round(w / ratio));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (loadedImage && loadedImage.complete && loadedImage.naturalWidth > 0) {
    try {
      ctx.drawImage(loadedImage, 0, 0, w, h);
      return canvas;
    } catch {
      // Fallback to procedural editorial canvas below
    }
  }

  if (!spec) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, w, h);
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
    ctx.arc(w * 0.5, h * 0.44, w * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentB;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, w * 0.12, 0, Math.PI * 2);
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

function makeRollerItem(
  id: string,
  index: string,
  title: string,
  category: string,
  year: string,
  bg: string,
  accentA: string,
  accentB: string,
  ink: string,
  variant: number
): CipherRollerItem {
  const aspectRatio = 1.58;
  return {
    id,
    index,
    title,
    category,
    year,
    aspectRatio,
    imageUrl: makeEditorialFrameSvg(bg, accentA, accentB, ink, variant, aspectRatio),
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

export const DEFAULT_CIPHER_ITEMS: CipherRollerItem[] = [
  makeRollerItem(
    'studio-dado',
    '01',
    'Studio DADO',
    'SPATIAL STUDY',
    '2026',
    '#171614',
    '#b89a78',
    '#524438',
    '#f2ece4',
    0
  ),
  makeRollerItem(
    'travertine-form',
    '02',
    'Travertine Form',
    'MATERIAL PALETTE',
    '2026',
    '#1d1c1a',
    '#8c7258',
    '#d9c6b0',
    '#ffffff',
    3
  ),
  makeRollerItem(
    'dossier-grid',
    '03',
    'Dossier Grid',
    'TYPOGRAPHY',
    '2026',
    '#121316',
    '#6b705c',
    '#cb997e',
    '#f8f5f0',
    2
  ),
  makeRollerItem(
    'the-lookback',
    '04',
    'The Lookback',
    'MONOGRAPH',
    '2025',
    '#0e141b',
    '#3a6ea5',
    '#ff6b35',
    '#f7f9fb',
    4
  ),
  makeRollerItem(
    'koto-living',
    '05',
    'Koto Living',
    'ARCHITECTURE',
    '2025',
    '#141714',
    '#586957',
    '#c2b9a7',
    '#f4f1ea',
    2
  ),
  makeRollerItem(
    'forest-sanctuary',
    '06',
    'Forest Sanctuary',
    'INTERIOR INDEX',
    '2025',
    '#1b1f1b',
    '#8f9e8b',
    '#e5dfd3',
    '#ffffff',
    1
  ),
  makeRollerItem(
    'mono-acoustics',
    '07',
    'Mono Acoustics',
    'INDUSTRIAL DESIGN',
    '2025',
    '#111113',
    '#52525b',
    '#e4e4e7',
    '#ffffff',
    3
  ),
  makeRollerItem(
    'frequency-study',
    '08',
    'Frequency Study',
    'SOUND OBJECT',
    '2025',
    '#0d0d0f',
    '#3f3f46',
    '#f97316',
    '#fafafa',
    5
  ),
  makeRollerItem(
    'maison-verre',
    '09',
    'Maison Verre',
    'LIGHTING ATELIER',
    '2024',
    '#1a1517',
    '#9d6b73',
    '#e8cfc8',
    '#ffffff',
    1
  ),
  makeRollerItem(
    'nordic-archive',
    '10',
    'Nordic Archive',
    'DESIGN TRUST',
    '2024',
    '#15171a',
    '#4f6d7a',
    '#c0d6df',
    '#ffffff',
    5
  ),
  makeRollerItem(
    'forma-type',
    '11',
    'Forma Foundry',
    'TYPE SPECIMEN',
    '2024',
    '#121212',
    '#d62828',
    '#eae2b7',
    '#ffffff',
    2
  ),
  makeRollerItem(
    'solaris-pavilion',
    '12',
    'Solaris Pavilion',
    'EXHIBITION',
    '2024',
    '#262320',
    '#fbf9f5',
    '#c2593f',
    '#ffffff',
    0
  ),
];
