export interface UpdateItem {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  href?: string;
  imageSrc: string;
  imageAlt?: string;
}

export interface LatestUpdatesHoverProps {
  heading?: string;
  items?: UpdateItem[];
  ctaLabel?: string;
  ctaHref?: string;
  onItemClick?: (item: UpdateItem) => void;
  onCtaClick?: () => void;
  className?: string;
}
