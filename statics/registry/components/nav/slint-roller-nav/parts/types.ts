export type NavVariantId =
  | 'safds-mono'
  | 'archive-cream'
  | 'obsidian-invert'
  | 'signal-hazard';

export type NavTriggerMode = 'both' | 'click' | 'hover';

export type NavDockAlign = 'left' | 'center' | 'right';

export type RollerDirection = 'rtl' | 'ltr';

export type ActiveDrawer = 'none' | 'menu' | 'cart';

export interface NavVariantTheme {
  id: NavVariantId;
  label: string;
  surface: string;
  ink: string;
  border: string;
  burgerBg: string;
  burgerInk: string;
  burgerActiveBg: string;
  burgerActiveInk: string;
  itemHoverBg: string;
  itemHoverInk: string;
  mutedInk: string;
  stripePrimary: string;
  stripeSecondary: string;
}

export interface MenuItemData {
  id: string;
  label: string;
  href: string;
}

export interface CartItemData {
  id: string;
  title: string;
  code: string;
  price: number;
  qty: number;
}

export interface SlintNavConfig {
  variant: NavVariantId;
  theme: NavVariantTheme;
  triggerMode: NavTriggerMode;
  dockAlign: NavDockAlign;
  rollerDirection: RollerDirection;
  alwaysSpinRoller: boolean;
  boxWidth: number;
  headerHeight: number;
  logoWidth: number;
  trackHeight: number;
  stripePitch: number;
  rollerDuration: number;
  expandDuration: number;
  itemPaddingY: number;
  itemIndentHover: number;
}

export interface SlintRollerNavProps {
  /** Optional configuration overrides for theme, sizing, and roller animation. */
  config?: Partial<SlintNavConfig>;
  /** Optional controlled active drawer state. */
  activeDrawer?: ActiveDrawer;
  /** Optional callback when active drawer changes. */
  onActiveDrawerChange?: (drawer: ActiveDrawer) => void;
  /** Optional controlled pinned-by-click state. */
  pinnedByClick?: boolean;
  /** Optional callback when pinned-by-click state changes. */
  onPinnedByClickChange?: (pinned: boolean) => void;
}
