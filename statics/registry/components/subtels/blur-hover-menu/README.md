# Blur Hover Menu

Sibling-blurring navigation menu inspired by `huyml.co`. Hovering any menu item keeps that item sharp (with optional editorial serif contrast) while smoothly blurring all sibling items with GSAP (`power2.out`) and gliding the `→` indicator arrow.

## Usage

```tsx
import BlurHoverMenu from "@/components/statics/blur-hover-menu/component";

export default function SiteNav() {
  return <BlurHoverMenu />;
}
```

## Dependencies

- `gsap`
