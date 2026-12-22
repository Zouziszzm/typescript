export type TransitionThemeId = 'editorial-light' | 'obsidian-ink' | 'warm-paper';
export type PageTransitionMode = 'curtain-wipe' | 'slide-reveal';

export interface PageTransitionTheme {
  id: TransitionThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
  curtainColor: string;
}

export interface PageSceneData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
}

export interface CurtainPageTransitionConfig {
  theme: PageTransitionTheme;
  mode: PageTransitionMode;
  duration: number;
  parallaxRatio: number;
}

export interface CurtainPageTransitionProps {
  scenes?: [PageSceneData, PageSceneData];
  config?: Partial<CurtainPageTransitionConfig>;
  className?: string;
}
