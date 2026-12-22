'use client';

import React from 'react';
import PinnedSplitGallery from './component';
import { PINNED_GALLERY_IMAGES } from './parts/data';
import type { PinnedSplitGalleryProps } from './parts/types';

export default function PinnedSplitGalleryPreview({
  className,
}: PinnedSplitGalleryProps) {
  return (
    <PinnedSplitGallery
      title="Pinned Split Gallery"
      description="A space for varied-orientation visual studies on the right with a pinned image count, component title, and description on the left."
      images={PINNED_GALLERY_IMAGES}
      variant="masonry"
      showVariantToggle
      className={className}
    />
  );
}
