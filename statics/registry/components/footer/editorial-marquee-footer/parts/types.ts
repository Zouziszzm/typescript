export type FooterThemeId = 'chalk-editorial' | 'carbon-noir' | 'oxblood-press';

export type MarqueeDirection = 'rtl' | 'ltr';

export interface FooterTheme {
  id: FooterThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface FooterInfoItem {
  label: string;
  value: string;
  href?: string;
}

export interface FooterNavLink {
  label: string;
  href: string;
}

export interface EditorialFooterConfig {
  theme: FooterTheme;
  marqueeText: string;
  marqueeDuration: number;
  marqueeScale: number;
  marqueeDirection: MarqueeDirection;
  marqueePaused: boolean;
  pauseOnHover: boolean;
  hoverSpeed: number;
  showTopArrow: boolean;
  showCreditLine: boolean;
}

export interface EditorialMarqueeFooterProps {
  infoItems?: FooterInfoItem[];
  indexLinks?: FooterNavLink[];
  socialLinks?: FooterNavLink[];
  legalLinks?: FooterNavLink[];
  copyright?: string;
  creditLabel?: string;
  creditHref?: string;
  config?: Partial<EditorialFooterConfig>;
  onScrollTop?: () => void;
  className?: string;
}
