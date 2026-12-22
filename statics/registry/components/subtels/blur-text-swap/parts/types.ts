export type BlurSwapEase = 'power2.out' | 'power3.out' | 'expo.out';

export type BlurThemeId = 'editorial-light' | 'obsidian-ink' | 'warm-paper';

export interface BlurSwapTheme {
  id: BlurThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface BlurSlideItem {
  id: string;
  category: string;
  title: string;
  description: string;
  year: string;
  image: string;
  alt: string;
}

export interface BlurTextSwapConfig {
  theme: BlurSwapTheme;
  blurPx: number;
  blurInDuration: number;
  holdMs: number;
  resolveDuration: number;
  staggerMs: number;
  ease: BlurSwapEase;
  autoPlay: boolean;
  intervalMs: number;
}

export interface BlurTextSwapProps {
  items?: BlurSlideItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  config?: Partial<BlurTextSwapConfig>;
  className?: string;
}
