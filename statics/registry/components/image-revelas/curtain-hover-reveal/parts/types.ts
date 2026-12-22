export type RevealClipDirection = 'bottom-up' | 'top-down' | 'left-right' | 'center-split';

export type HoverRevealVariant = 'skew-stripes' | 'curtain-inset';

export type CurtainThemeId = 'gallery-light' | 'carbon-studio' | 'warm-stone';

export interface CurtainTheme {
  id: CurtainThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  curtainColor: string;
  accent: string;
  border: string;
}

export interface CurtainRevealItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  imageUrl: string;
  detailUrl: string;
  alt: string;
  aspectRatio?: string;
}

export interface CurtainHoverRevealConfig {
  theme: CurtainTheme;
  variant: HoverRevealVariant;
  clipDirection: RevealClipDirection;
  stripes: number;
  skew: number;
  curtainDuration: number;
  curtainStagger: number;
  hoverScale: number;
  hoverDuration: number;
  showSecondaryClip: boolean;
}

export interface CurtainHoverRevealProps {
  items?: CurtainRevealItem[];
  config?: Partial<CurtainHoverRevealConfig>;
  replayKey?: number;
  className?: string;
}
