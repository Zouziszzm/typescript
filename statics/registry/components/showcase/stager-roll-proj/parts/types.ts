export interface StagerRollImage {
  src: string;
  alt: string;
}

export interface StagerRollItem {
  id: string;
  index: string;
  title: string;
  date: string;
  href?: string;
  images: StagerRollImage[];
}

export type StagerPresetId = 'oxblood-archive' | 'obsidian-roll' | 'signal-crimson';

export type StagerDirection = 'rtl' | 'ltr';

export interface StagerTheme {
  id: StagerPresetId;
  label: string;
  surface: string;
  ink: string;
  accent: string;
  hoverInk: string;
}

export interface StagerRollConfig {
  preset: StagerPresetId;
  theme: StagerTheme;
  direction: StagerDirection;
  trackDuration: number;
  stripeOpacity: number;
  staggerMs: number;
  revealDuration: number;
  rowPadY: number;
  hoverPadY: number;
  thumbWidth: number;
  thumbGap: number;
}

export interface StagerRollProjProps {
  /** List of projects or exhibitions to display. Defaults to 6 original showcase items. */
  items?: StagerRollItem[];
  /** Label rendered above the date on each row. Defaults to "Project Date:". */
  dateLabel?: string;
  /** Optional override for the rolling track accent color. */
  accentColor?: string;
  /** Optional item ID to keep pinned in its active/hovered state initially. */
  defaultActiveId?: string;
  /** Optional controlled active item ID. */
  activeId?: string | null;
  /** Optional callback when active item ID changes. */
  onActiveIdChange?: (id: string | null) => void;
  /** Optional configuration overrides for theme, timing, and layout. */
  config?: Partial<StagerRollConfig>;
  /** Optional additional class name on the root section. */
  className?: string;
}
