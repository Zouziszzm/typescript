export type FaqThemeId = 'editorial-light' | 'obsidian-ink' | 'warm-paper';

export interface FaqTheme {
  id: FaqThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
  hoverBg: string;
  hoverInk: string;
}

export interface FaqEntry {
  id: string;
  index: string;
  question: string;
  answer: string;
}

export interface FaqGroup {
  id: string;
  code: string;
  label: string;
  items: FaqEntry[];
}

export interface EditorialFaqConfig {
  theme: FaqTheme;
  allowMultiple: boolean;
  wipeDuration: number;
  expandDuration: number;
}

export interface EditorialAccordionFaqProps {
  eyebrow?: string;
  headline?: string;
  groups?: FaqGroup[];
  defaultOpenIds?: string[];
  config?: Partial<EditorialFaqConfig>;
  className?: string;
}
