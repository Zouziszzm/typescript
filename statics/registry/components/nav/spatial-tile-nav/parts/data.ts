import type { AboutProfileData, SpatialRouteId, SpatialTileNavConfig } from './types';

export const DEFAULT_SPATIAL_NAV_CONFIG: SpatialTileNavConfig = {
  bgColor: '#fbf9f5',
  inkColor: '#141414',
  mutedColor: '#73706b',
  overlayBgColor: '#6b7356',
  brandTop: "STATIC'S",
  brandBottom: 'STUDIO',
  badgeTop: 'SITE OF THE DAY',
  badgeBottom: "24 NOV '26",
  cardScale: 0.78,
  cardCutPercent: 52,
  transitionDuration: 0.65,
};

export const ROUTE_ORDER: SpatialRouteId[] = ['cases', 'about'];

export const ABOUT_DATA: AboutProfileData = {
  headline:
    "Static's Studio is an independent design & motion practice crafting tactile web interfaces, spatial navigations, and kinetic brand systems.",
  bio: [
    'We treat the browser viewport as an architectural surface where typography, pacing, and spatial transitions carry the same weight as print editorial.',
  ],
  location: 'ZÜRICH / REMOTE',
};
