export type NavHeightMode = 'staggered' | 'uniform';

export interface EdgeNavTheme {
  id: string;
  label: string;
  bg: string;
  tileBg: string;
  tileHoverBg: string;
  text: string;
  muted: string;
  border: string;
  pillBg: string;
  pillText: string;
}

export interface EdgeNavSection {
  id: string;
  index: string;
  label: string;
  href: string;
  meta?: string;
  /** Percentage height (40–100) used when heightMode === 'staggered' */
  heightPct: number;
}

export interface EdgeStaggerNavConfig {
  /** 'staggered' for varied bleibtgleich-style heights, 'uniform' for equal height */
  heightMode: NavHeightMode;
  /** Maximum panel height in px */
  panelHeightPx: number;
  /** Open wipe duration in seconds (bleibtgleich.dev durM: 0.8) */
  openDuration: number;
  /** Close wipe duration in seconds (bleibtgleich.dev durS: 0.4) */
  closeDuration: number;
  /** Per-section stagger in seconds (bleibtgleich.dev: 0.1) */
  stagger: number;
  /** Color theme */
  theme: EdgeNavTheme;
}

export interface EdgeStaggerNavProps {
  /** Navigation sections spanning edge-to-edge */
  sections?: EdgeNavSection[];
  /** Currently active section id */
  activeId?: string;
  /** Controlled open state */
  open?: boolean;
  /** Default open state when uncontrolled */
  defaultOpen?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Callback when a section is clicked */
  onSelect?: (section: EdgeNavSection) => void;
  /** Config overrides */
  config?: Partial<EdgeStaggerNavConfig>;
  /** Additional class names */
  className?: string;
}
