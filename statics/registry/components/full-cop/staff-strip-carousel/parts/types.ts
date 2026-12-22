export interface StripTile {
  id: string;
  imageSrc: string;
  imageAlt?: string;
  aspect?: number;
}

export interface StripProject {
  id: string;
  title: string;
  href?: string;
  tiles: StripTile[];
}

export interface StaffStripCarouselProps {
  projects?: StripProject[];
  ctaLabel?: string;
  onSelectProject?: (project: StripProject) => void;
  className?: string;
}
