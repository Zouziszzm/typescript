import type { CaseStudyItem, CaseStudyRevealConfig } from './types';

function makeEditorialPosterSvg(
  bg: string,
  fg: string,
  accent: string,
  sub: string,
  variant: number
): string {
  const compositions = [
    `<rect x="34" y="42" width="328" height="412" fill="none" stroke="${fg}" stroke-width="1.5" stroke-opacity="0.24"/>
     <rect x="64" y="88" width="268" height="220" fill="${sub}" fill-opacity="0.85"/>
     <circle cx="198" cy="198" r="68" fill="${accent}" fill-opacity="0.92"/>
     <line x1="64" y1="348" x2="332" y2="348" stroke="${fg}" stroke-width="2" stroke-opacity="0.7"/>
     <rect x="64" y="368" width="110" height="14" fill="${fg}" fill-opacity="0.8"/>`,
    `<rect x="0" y="0" width="396" height="496" fill="${bg}"/>
     <path d="M44 410 L198 92 L352 410 Z" fill="${sub}" fill-opacity="0.9"/>
     <circle cx="198" cy="252" r="54" fill="${accent}"/>
     <rect x="44" y="54" width="308" height="1.5" fill="${fg}" fill-opacity="0.35"/>`,
    `<rect x="46" y="64" width="92" height="368" fill="${fg}" fill-opacity="0.86"/>
     <rect x="152" y="64" width="92" height="368" fill="${accent}" fill-opacity="0.9"/>
     <rect x="258" y="64" width="92" height="368" fill="${sub}" fill-opacity="0.75"/>
     <circle cx="198" cy="248" r="42" fill="${bg}"/>`,
    `<circle cx="198" cy="224" r="126" fill="none" stroke="${fg}" stroke-width="1.5" stroke-opacity="0.3"/>
     <circle cx="198" cy="224" r="82" fill="${sub}"/>
     <rect x="92" y="328" width="212" height="96" fill="${accent}" fill-opacity="0.92"/>
     <line x1="36" y1="224" x2="360" y2="224" stroke="${fg}" stroke-width="1.5" stroke-opacity="0.45"/>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 396 496" width="396" height="496">
    <rect width="396" height="496" fill="${bg}"/>
    ${compositions[variant % compositions.length]}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_CASE_STUDY_CONFIG: CaseStudyRevealConfig = {
  bgColor: '#fbf9f5',
  inkColor: '#141414',
  mutedColor: '#73706b',
  accentColor: '#443000',
  borderColor: '#e8e4dc',
  transitionDuration: 0.85,
  fadeDuration: 0.42,
  useWindowScroll: true,
};

export const DEFAULT_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'copenhagen-fashion-week',
    slug: 'copenhagen-fashion-week',
    indexLabel: '01',
    title: 'copenhagen fashion week',
    category: 'ART DIRECTION',
    year: '2024',
    client: 'BESTSELLER',
    collaborators: 'Damn Good People',
    tags: ['DIGITAL, PRINT & SPATIAL DESIGN'],
    image: makeEditorialPosterSvg('#ded7cb', '#161513', '#8c3b2b', '#26231f', 0),
    imageAlt: 'Copenhagen Fashion Week exhibition installation and print direction',
    description:
      'Creative direction and hands-on execution across digital, print and spatial design for Bestseller’s first exhibition at CIFF during Copenhagen Fashion Week. In collaboration with Damn Good People, we designed and built the experience from the ground up, spanning digital touchpoints, invitations, large-scale installations, a private client dinner and a Diana Ross concert.',
  },
  {
    id: 'kvadrat-acoustic-pavilion',
    slug: 'kvadrat-acoustic-pavilion',
    indexLabel: '02',
    title: 'Kvadrat Acoustic Pavilion',
    category: 'Spatial & Identity',
    year: '2024',
    client: 'Kvadrat',
    collaborators: 'Studio Kvadrat',
    tags: ['Spatial Design', 'Art Direction', 'Typography'],
    image: makeEditorialPosterSvg('#d8ddd4', '#181b16', '#56634a', '#242920', 1),
    imageAlt: 'Kvadrat Acoustic Pavilion architectural textile study',
    description:
      'Architectural textile pavilion and tactile wayfinding system conceived for Milan Design Week. Layered wool baffles, bespoke stencil typography, and a restrained digital companion guide visitors through an intimate acoustic sanctuary.',
  },
  {
    id: 'nordic-form-archive',
    slug: 'nordic-form-archive',
    indexLabel: '03',
    title: 'Nordic Form Archive',
    category: 'Digital Monograph',
    year: '2023',
    client: 'Dansk Arkitektur Center',
    collaborators: 'Archival Press',
    tags: ['Editorial', 'Web Experience', 'Motion'],
    image: makeEditorialPosterSvg('#e4ded4', '#141414', '#443000', '#b8ad9c', 2),
    imageAlt: 'Nordic Form Archive editorial grid composition',
    description:
      'An interactive archival monograph cataloging fifty years of Scandinavian industrial and furniture prototypes. Designed with strict Swiss grid discipline, fluid page-to-object transitions, and high-resolution plate inspection.',
  },
  {
    id: 'olafur-light-study',
    slug: 'olafur-light-study',
    indexLabel: '04',
    title: 'Solaris Light Study',
    category: 'Print & Exhibition',
    year: '2023',
    client: 'Kunsthal Charlottenborg',
    collaborators: 'Atelier Nord',
    tags: ['Print', 'Exhibition', 'Digital'],
    image: makeEditorialPosterSvg('#dfd9cf', '#111111', '#b4532a', '#2c2925', 3),
    imageAlt: 'Solaris Light Study exhibition poster and spatial geometry',
    description:
      'Visual identity, catalogue design, and kinetic web presence for a seasonal light and perception exhibition. Warm paper stocks and calibrated color fields echo the shifting daylight inside the main gallery.',
  },
  {
    id: 'louisiana-channel-edition',
    slug: 'louisiana-channel-edition',
    indexLabel: '05',
    title: 'Louisiana Edition',
    category: 'Digital & Editorial',
    year: '2023',
    client: 'Louisiana Museum',
    collaborators: 'Copenhagen Press',
    tags: ['Art Direction', 'Digital', 'Typography'],
    image: makeEditorialPosterSvg('#d6d3cc', '#141414', '#3d4a3e', '#262420', 0),
    imageAlt: 'Louisiana Edition typographic monograph and exhibition study',
    description:
      'A quiet digital reading room and limited-edition print series documenting contemporary Nordic architecture and sculpture.',
  },
  {
    id: 'bang-olufsen-atelier',
    slug: 'bang-olufsen-atelier',
    indexLabel: '06',
    title: 'Atelier Sound Object',
    category: 'Creative Direction',
    year: '2022',
    client: 'Bang & Olufsen',
    collaborators: 'Struer Lab',
    tags: ['Spatial', 'Digital', 'Print'],
    image: makeEditorialPosterSvg('#e2dcd0', '#121212', '#6b4c35', '#2a2621', 2),
    imageAlt: 'Atelier Sound Object anodized aluminum study',
    description:
      'Bespoke launch installation, tactile specimen book, and interactive acoustic showcase for a limited anodized aluminum edition.',
  },
];
