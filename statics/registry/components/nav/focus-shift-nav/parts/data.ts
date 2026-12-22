import type { FocusMarket, NavLinkItem } from './types';

export const DEFAULT_MARKETS: FocusMarket[] = [
  {
    id: 'housing',
    label: 'Housing',
    href: '#housing',
    bgColor: 'rgb(98, 86, 83)',
    secondaryColor: 'rgb(123, 105, 100)',
    textColor: '#ffffff',
  },
  {
    id: 'interiors',
    label: 'Interiors',
    href: '#interiors',
    bgColor: 'rgb(146, 84, 52)',
    secondaryColor: 'rgb(178, 113, 80)',
    textColor: '#ffffff',
  },
  {
    id: 'higher-education',
    label: 'Higher Education',
    href: '#higher-education',
    bgColor: 'rgb(201, 211, 223)',
    secondaryColor: 'rgb(222, 231, 243)',
    textColor: 'rgb(38, 38, 38)',
  },
  {
    id: 'civic',
    label: 'Civic',
    href: '#civic',
    bgColor: 'rgb(112, 117, 105)',
    secondaryColor: 'rgb(180, 198, 184)',
    textColor: '#ffffff',
  },
  {
    id: 'commercial',
    label: 'Commercial',
    href: '#commercial',
    bgColor: 'rgb(227, 193, 170)',
    secondaryColor: 'rgb(241, 214, 196)',
    textColor: 'rgb(38, 38, 38)',
  },
];

export const DEFAULT_EXPLORE_LINKS: NavLinkItem[] = [
  { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
];

export const DEFAULT_COMPANY_LINKS: NavLinkItem[] = [
  { id: 'latest', label: 'Latest Updates', href: '#latest' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'culture', label: 'Culture', href: '#culture' },
  { id: 'careers', label: 'Careers', href: '#careers' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const DEFAULT_SOCIAL_LINKS: NavLinkItem[] = [
  { id: 'instagram', label: 'Instagram', href: '#instagram' },
  { id: 'linkedin', label: 'LinkedIn', href: '#linkedin' },
];
