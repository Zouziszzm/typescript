export interface FocusMarket {
  id: string;
  label: string;
  href: string;
  bgColor: string;
  secondaryColor: string;
  textColor: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface ContactBlock {
  heading: string;
  detail: string;
}

export interface FocusShiftNavProps {
  brandName?: string;
  showFocusPill?: boolean;
  markets?: FocusMarket[];
  activeMarketId?: string;
  onMarketChange?: (market: FocusMarket) => void;
  exploreLinks?: NavLinkItem[];
  companyLinks?: NavLinkItem[];
  socialLinks?: NavLinkItem[];
  contactBlocks?: ContactBlock[];
  onNavigate?: (href: string, label: string) => void;
  contained?: boolean;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}
