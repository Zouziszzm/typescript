import type {
  EditorialFaqConfig,
  FaqGroup,
  FaqTheme,
  FaqThemeId,
} from './types';

export const FAQ_THEMES: Record<FaqThemeId, FaqTheme> = {
  'editorial-light': {
    id: 'editorial-light',
    label: 'EDITORIAL LIGHT',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#69635a',
    accent: '#6d1e1a',
    border: '#e8e4dc',
    hoverBg: '#141414',
    hoverInk: '#fbf9f5',
  },
  'obsidian-ink': {
    id: 'obsidian-ink',
    label: 'OBSIDIAN INK',
    surface: '#121212',
    ink: '#f4f2ed',
    muted: '#a19b92',
    accent: '#e05344',
    border: 'rgba(244, 242, 237, 0.14)',
    hoverBg: '#f4f2ed',
    hoverInk: '#121212',
  },
  'warm-paper': {
    id: 'warm-paper',
    label: 'WARM PAPER',
    surface: '#fbf9f5',
    ink: '#141414',
    muted: '#69635a',
    accent: '#6d1e1a',
    border: 'rgba(20, 20, 20, 0.12)',
    hoverBg: '#141414',
    hoverInk: '#fbf9f5',
  },
};

export const DEFAULT_FAQ_CONFIG: EditorialFaqConfig = {
  theme: FAQ_THEMES['editorial-light'],
  allowMultiple: false,
  wipeDuration: 0.35,
  expandDuration: 0.45,
};

export const DEFAULT_FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'general',
    code: '(A)',
    label: 'General',
    items: [
      {
        id: 'faq-01',
        index: '01',
        question: 'How are these motion components structured?',
        answer:
          'Each component is built as a self-contained module with typed configuration, isolated styles, and zero external state dependencies.',
      },
      {
        id: 'faq-02',
        index: '02',
        question: 'Can I customize timing, easing, and color tokens?',
        answer:
          'Yes. Every surface, ink, border, and animation duration can be overridden through the config prop without modifying core component logic.',
      },
      {
        id: 'faq-03',
        index: '03',
        question: 'Does the accordion support keyboard navigation?',
        answer:
          'All triggers are native button elements with aria-expanded and aria-controls attributes for full keyboard and screen-reader accessibility.',
      },
    ],
  },
  {
    id: 'integration',
    code: '(B)',
    label: 'Integration',
    items: [
      {
        id: 'faq-04',
        index: '01',
        question: 'Which frameworks are supported out of the box?',
        answer:
          'Components target React 19+ and Next.js App Router with TypeScript, using GSAP for deterministic height and wipe transitions.',
      },
      {
        id: 'faq-05',
        index: '02',
        question: 'Can multiple items remain expanded simultaneously?',
        answer:
          'Set allowMultiple to true in the configuration to allow independent toggling across rows, or false for strict single-item focus.',
      },
    ],
  },
];
