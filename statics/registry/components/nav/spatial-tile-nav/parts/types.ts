export type SpatialRouteId = 'cases' | 'about';

export interface AboutProfileData {
  headline: string;
  bio: string[];
  location: string;
}

export interface SpatialTileNavConfig {
  bgColor: string;
  inkColor: string;
  mutedColor: string;
  overlayBgColor: string;
  brandTop: string;
  brandBottom: string;
  badgeTop: string;
  badgeBottom: string;
  cardScale: number;
  cardCutPercent: number;
  transitionDuration: number;
}

export interface SpatialTileNavProps {
  initialRoute?: SpatialRouteId;
  activeRoute?: SpatialRouteId;
  onRouteChange?: (route: SpatialRouteId) => void;
  config?: Partial<SpatialTileNavConfig>;
  className?: string;
}
