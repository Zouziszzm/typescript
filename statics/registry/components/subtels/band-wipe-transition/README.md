# Horizontal Band Wipe (`band-wipe-transition`)

Scroll-scrubbed horizontal band/slat section transition recreated from [pxpush.com](https://pxpush.com/). As the user scrolls from the hero section into the section below, a 1-column, 10-row CSS Grid overlay (`[data-overlay-in]`) inside the outgoing section scales its horizontal bars from `scaleY(0)` to `scaleY(1.01)` around their bottom edges (`transform-origin: 50% 100%`).

Because the GSAP `ScrollTrigger` stagger runs from bottom to top (`stagger: { grid: [10, 1], from: "end", each: 0.04 }`, `ease: "power4.out"`), the lowest bars solidify into the incoming section's exact background color (`#71737d`) first — seamlessly meeting the rising top edge of the next section while the upper bars progressively shutter closed over the hero.

## Mechanics

1. **Grid Overlay (`.overlay[effect__overlayIn]`)**:
   - Positioned `absolute inset-0` inside the outgoing section with `grid-template-rows: repeat(10, minmax(0, 1fr))` (`10` bands on desktop, configurable from `4` to `24`).
   - Each bar starts at `scaleY(0)` with `transform-origin: 50% 100%` and `background-color` matching the incoming section below.
   - Scrubbed via `ScrollTrigger` from `start: "top 0%"` to `end: "top -80%"`.
2. **Companion Scroll Effects**:
   - **Hero Parallax (`[data-fade-out-video]`)**: Translates the hero background `yPercent: 0 -> 50` and fades `opacity: 1 -> 0` from `start: "top top"` to `end: "top -100%"`.
   - **Marquee Blur-Out (`[data-fade-out-marquee]`)**: Blurs (`filter: blur(0px) -> blur(20px)`) and fades out the hero marquee from `start: "top 0%"` to `end: "top -35%"`.

## Usage

### Self-Contained Interactive Showcase

```tsx
import BandWipeTransition from "@/components/statics/band-wipe-transition/component";

export default function SectionTakeoverDemo() {
  return <BandWipeTransition />;
}
```

### Wrapping Custom Hero & Incoming Sections

```tsx
import BandWipeTransition from "@/components/statics/band-wipe-transition/component";

export default function LandingPage() {
  return (
    <BandWipeTransition
      useWindowScroll
      heroContent={<div className="h-full w-full bg-[#003c6a]">Hero Content</div>}
      nextContent={<div className="p-16">Incoming Section Content</div>}
    />
  );
}
```

## Dependencies

- `gsap` (`ScrollTrigger`)
