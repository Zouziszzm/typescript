export type GalleryAspect = 'landscape' | 'portrait' | 'square' | 'wide';

export type PinnedGalleryVariant = 'masonry' | 'stack';

export interface PinnedGalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  aspect?: GalleryAspect;
  width?: number;
  height?: number;
}

export interface PinnedSplitGalleryProps {
  title?: string;
  description?: string;
  images?: PinnedGalleryImage[];
  variant?: PinnedGalleryVariant;
  showVariantToggle?: boolean;
  className?: string;
}
