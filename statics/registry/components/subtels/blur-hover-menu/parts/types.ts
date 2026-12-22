export type BlurMenuThemeId = 'editorial-light' | 'obsidian-ink' | 'warm-paper';

export interface BlurMenuTheme {
  id: BlurMenuThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface BlurHoverMenuItem {
  id: string;
  label: string;
  href?: string;
}

export interface BlurHoverMenuConfig {
  theme: BlurMenuTheme;
  blurPx: number;
  blurInDuration: number;
  blurOutDuration: number;
  serifOnFocus: boolean;
  indentOnFocus: boolean;
}

export interface BlurHoverMenuProps {
  items?: BlurHoverMenuItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onSelect?: (index: number, item: BlurHoverMenuItem) => void;
  config?: Partial<BlurHoverMenuConfig>;
  className?: string;
}
