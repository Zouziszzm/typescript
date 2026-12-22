# Edge Stagger Nav

Edge-to-edge multi-section navigation dropdown with GSAP directional `clipPath` wipes and toggleable staggered or uniform section heights, inspired by [bleibtgleich.dev](https://bleibtgleich.dev).

## How It Works

- Renders an edge-to-edge grid of navigation sections (`lg:grid-flow-col lg:auto-cols-fr`) spanning from one viewport edge to the other.
- Supports `heightMode: 'staggered'` (varied per-section heights via `heightPct`) and `heightMode: 'uniform'` (all sections equal height).
- Animates open with `clipPath: inset(0% 0% 100% 0%) → inset(0% 0% 0% 0%)` on desktop (and horizontal wipe on mobile `< 992px`) using GSAP `CustomEase` (`Out` / `In`), rolling hover labels, scroll-to-close, `Escape` key dismissal, and `prefers-reduced-motion`.
