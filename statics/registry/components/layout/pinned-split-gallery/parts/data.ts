import type { GalleryAspect, PinnedGalleryImage } from './types';

function makeGalleryArt(
  bg: string,
  fg: string,
  accent: string,
  variant: number,
  width: number,
  height: number,
  label?: string
): string {
  const cx = width / 2;
  const cy = height / 2;
  const motifs = [
    `<rect x="48" y="48" width="${width - 96}" height="${height - 96}" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="2"/><circle cx="${cx * 0.78}" cy="${cy}" r="${Math.min(width, height) * 0.24}" fill="${accent}"/><rect x="${cx * 1.05}" y="${height * 0.22}" width="${width * 0.22}" height="${height * 0.56}" fill="${fg}" fill-opacity="0.88"/>`,
    `<path d="M0 ${height * 0.84} L${width * 0.3} ${height * 0.24} L${width * 0.54} ${height * 0.62} L${width * 0.78} ${height * 0.18} L${width} ${height * 0.56} L${width} ${height} L0 ${height} Z" fill="${fg}" fill-opacity="0.14"/><circle cx="${width * 0.68}" cy="${height * 0.36}" r="${Math.min(width, height) * 0.16}" fill="${accent}"/><line x1="56" y1="${height * 0.2}" x2="${width * 0.42}" y2="${height * 0.2}" stroke="${fg}" stroke-width="4" stroke-opacity="0.72"/>`,
    `<rect x="${width * 0.14}" y="${height * 0.16}" width="${width * 0.2}" height="${height * 0.68}" fill="${fg}" fill-opacity="0.86"/><rect x="${width * 0.4}" y="${height * 0.16}" width="${width * 0.2}" height="${height * 0.68}" fill="${accent}"/><rect x="${width * 0.66}" y="${height * 0.16}" width="${width * 0.2}" height="${height * 0.68}" fill="${fg}" fill-opacity="0.2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${Math.min(width, height) * 0.34}" fill="none" stroke="${fg}" stroke-width="2.5" stroke-opacity="0.36"/><circle cx="${cx}" cy="${cy}" r="${Math.min(width, height) * 0.18}" fill="${accent}"/><line x1="48" y1="${cy}" x2="${width - 48}" y2="${cy}" stroke="${fg}" stroke-width="2" stroke-opacity="0.5"/>`,
    `<polygon points="${width * 0.16},${height * 0.82} ${cx},${height * 0.18} ${width * 0.84},${height * 0.82}" fill="${accent}"/><rect x="${cx - width * 0.12}" y="${height * 0.54}" width="${width * 0.24}" height="${height * 0.28}" fill="${fg}" fill-opacity="0.88"/>`,
    `<circle cx="${width * 0.34}" cy="${height * 0.34}" r="${Math.min(width, height) * 0.18}" fill="${fg}" fill-opacity="0.16"/><rect x="${width * 0.26}" y="${height * 0.34}" width="${width * 0.48}" height="${height * 0.44}" fill="none" stroke="${fg}" stroke-width="3"/><circle cx="${width * 0.62}" cy="${height * 0.56}" r="${Math.min(width, height) * 0.14}" fill="${accent}"/>`,
  ];
  const labelSvg = label
    ? `<text x="36" y="${height - 32}" fill="${fg}" fill-opacity="0.65" font-family="monospace" font-size="20" letter-spacing="2">${label}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="${bg}"/>${motifs[variant % motifs.length]}${labelSvg}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ASPECT_CLASS: Record<GalleryAspect, string> = {
  landscape: 'aspect-[16/10]',
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  wide: 'aspect-[16/9]',
};

export const PINNED_GALLERY_IMAGES: PinnedGalleryImage[] = [
  {
    id: 'study-01',
    src: makeGalleryArt('#111411', '#e8efe4', '#49b665', 0, 960, 560, '01'),
    alt: 'Dark green atmospheric interface study',
    caption: 'Study 01 — Monolith Proportions',
    aspect: 'landscape',
    width: 960,
    height: 560,
  },
  {
    id: 'study-02',
    src: makeGalleryArt('#f2dce0', '#1c191a', '#e04238', 3, 800, 1140, '03 / 2025'),
    alt: 'Tall editorial poster in blush and crimson',
    caption: 'Study 02 — Poster Grid',
    aspect: 'portrait',
    width: 800,
    height: 1140,
  },
  {
    id: 'study-03',
    src: makeGalleryArt('#d9d9d7', '#171717', '#6c7a89', 1, 860, 1080, '01'),
    alt: 'Minimalist monochrome web layout study',
    caption: 'Study 03 — Editorial System',
    aspect: 'portrait',
    width: 860,
    height: 1080,
  },
  {
    id: 'study-04',
    src: makeGalleryArt('#16181d', '#eceae4', '#3b82f6', 2, 920, 620, 'TOOLING'),
    alt: 'Hardware interface on slate surface',
    caption: 'Study 04 — Acoustic Control',
    aspect: 'landscape',
    width: 920,
    height: 620,
  },
  {
    id: 'study-05',
    src: makeGalleryArt('#ece9e2', '#181816', '#3d4c41', 4, 860, 1040, '01'),
    alt: 'Split studio portrait and editorial grid',
    caption: 'Study 05 — Studio Archive',
    aspect: 'portrait',
    width: 860,
    height: 1040,
  },
  {
    id: 'study-06',
    src: makeGalleryArt('#e03b2d', '#141414', '#f4f1ea', 2, 960, 640, '10'),
    alt: 'Vermilion modular card grid',
    caption: 'Study 06 — Modular Index',
    aspect: 'landscape',
    width: 960,
    height: 640,
  },
  {
    id: 'study-07',
    src: makeGalleryArt('#121212', '#f5f5f3', '#4f46e5', 5, 820, 1160, '2025'),
    alt: 'High-contrast typographic award poster',
    caption: 'Study 07 — Display Type',
    aspect: 'portrait',
    width: 820,
    height: 1160,
  },
  {
    id: 'study-08',
    src: makeGalleryArt('#dcdad4', '#181816', '#c59b27', 0, 820, 1080, 'IV'),
    alt: 'Gold emblem on neutral editorial card',
    caption: 'Study 08 — Monograph Cover',
    aspect: 'portrait',
    width: 820,
    height: 1080,
  },
  {
    id: 'study-09',
    src: makeGalleryArt('#202235', '#edeae2', '#9ab84b', 1, 900, 720, '10'),
    alt: 'Indigo grid composition with lime accent',
    caption: 'Study 09 — Night Edition',
    aspect: 'landscape',
    width: 900,
    height: 720,
  },
  {
    id: 'study-10',
    src: makeGalleryArt('#e6dfd3', '#1a1917', '#b56a3a', 3, 900, 900, '09'),
    alt: 'Square orbital geometry study',
    caption: 'Study 10 — Solstice',
    aspect: 'square',
    width: 900,
    height: 900,
  },
  {
    id: 'study-11',
    src: makeGalleryArt('#1f1e1c', '#e8e4dc', '#d25646', 4, 960, 580, '11'),
    alt: 'Wide architectural silhouette',
    caption: 'Study 11 — Cantilever',
    aspect: 'wide',
    width: 960,
    height: 580,
  },
  {
    id: 'study-12',
    src: makeGalleryArt('#d4cfc4', '#161614', '#2f4e3f', 5, 840, 980, '12'),
    alt: 'Warm linen structural study',
    caption: 'Study 12 — Quiet Finale',
    aspect: 'portrait',
    width: 840,
    height: 980,
  },
];
