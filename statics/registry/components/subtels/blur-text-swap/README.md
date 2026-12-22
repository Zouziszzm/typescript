# Blur Text Swap

Two-phase optical blur transition for text synced to image changes, inspired by `huyml.co`. When the active image switches, text elements quickly defocus (`blur(8px)` in `0.18s`), swap at peak blur (`120ms` hold), and smoothly resolve back into sharp focus (`0.8s`), with `16px` padding / `-16px` negative margin to prevent Gaussian blur clipping.

## Usage

```tsx
import BlurTextSwap from "@/components/statics/blur-text-swap/component";

export default function Showcase() {
  return <BlurTextSwap />;
}
```

### Standalone `BlurText` Primitive

You can also wrap any dynamic text in `<BlurText>` and pass a `triggerKey` (such as the active image index):

```tsx
import { BlurText } from "@/components/statics/blur-text-swap/parts/blur-text";

<BlurText as="h2" triggerKey={activeImageIndex}>
  {slides[activeImageIndex].title}
</BlurText>
```

## Dependencies

- `gsap`
