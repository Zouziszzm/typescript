# Pinned Split Gallery

Full-width editorial layout inspired by `huyml.co/playground`: a sticky left column displays the live image counter (with an optical blur swap on scroll), component title, and description while the right column scrolls through a vertical stack of images.

## Usage

```tsx
import PinnedSplitGallery from "@/components/statics/pinned-split-gallery/component";

export default function GalleryPage() {
  return (
    <PinnedSplitGallery
      title="Pinned Split Gallery"
      description="Editorial split layout with a sticky index and scrolling image stack."
    />
  );
}
```

## Dependencies

- `gsap`
