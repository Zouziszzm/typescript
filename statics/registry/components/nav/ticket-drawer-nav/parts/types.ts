export interface NavLinkItem {
  label: string;
  href: string;
}

export interface SocialLinkItem {
  label: string;
  href: string;
}

export interface NewsTicketItem {
  id: string;
  source: string;
  date: string;
  year: string;
  summary: string;
  tag: string;
  href: string;
  imageSrc: string;
}

export interface TicketDrawerNavProps {
  /** Primary navigation items shown in the right-hand drawer. */
  navItems?: NavLinkItem[];
  /** Currently active route/label (defaults to the first nav item). */
  activeLabel?: string;
  /** Social links rendered at the bottom of the drawer under "Media". */
  socialLinks?: SocialLinkItem[];
  /** News ticket items rendered in the collapsible stack beside the menu. */
  newsItems?: NewsTicketItem[];
  /** Number of news tickets shown before clicking "More News". Defaults to 5. */
  initialNewsCount?: number;
  /** Optional sound toggle callback (renders the pulse icon button beside the menu trigger). */
  showSoundToggle?: boolean;
  /** Initial open state (useful for demos). Defaults to false. */
  defaultOpen?: boolean;
  /** Callback when a navigation item is clicked. */
  onNavigate?: (item: NavLinkItem) => void;
  /** Additional classes for the fixed header container. */
  className?: string;
}
