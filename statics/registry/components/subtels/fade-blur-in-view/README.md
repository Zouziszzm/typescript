# Fade Blur In View

Viewport-triggered opacity and Gaussian blur text reveal inspired by [bleibtgleich.dev](https://bleibtgleich.dev).

## How It Works

- Initializes target text blocks (`[data-fade-blur-item]`) at `opacity: 0` and `filter: blur(20px)`.
- Uses `IntersectionObserver` to detect when the element enters the viewport (or a custom scroll container).
- Tweens to `opacity: 1` and `filter: blur(0px)` over `1.2s` with `power2.out` easing and a `0.1s` stagger, then clears `filter` and `willChange` on completion.
- Supports `once` or continuous enter/leave reveals and respects `prefers-reduced-motion`.
