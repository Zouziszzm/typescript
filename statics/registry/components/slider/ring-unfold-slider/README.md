# Ring Unfold Slider

Tri-mode CSS 3D cylindrical ring showcase, horizontal parallax slider, and vertical index list. Uses `perspective: 1600px` and `transform-style: preserve-3d` driven by a custom `requestAnimationFrame` physics and smoothstep interpolation loop.

## Features

- **Small-to-Full 3D Ring Unfold Intro (`8px` → `240px`)**: Starts with a tiny `8px × 8px` center square that fills solid ink (`0%` → `100%`) alongside a right-edge percentage counter, then fans all 7 thumbnails out around a 3D cylinder while spinning `-360°` around the Y-axis and smoothstep-scaling them simultaneously to full square cards.
- **3-Way 3D Morphing Modes (`SHOWCASE`, `LIST`, `SLIDER`)**:
  - **Showcase (3D Cylinder)**: Places cards on a `680px`-radius 3D ring with backface mirror correction (`scaleX(-1)` beyond `±90°`), velocity-driven `skewX` (`±22°`) and scale (`0.86`–`1.0`) deformation, 2-axis drag (horizontal spin + vertical `rotateX` pitch spring), and magnetic integer snap.
  - **Slider (Horizontal 2D Strip)**: Infinite wrapped horizontal strip with counter-moving inner media parallax (`108%` width, `translateX` shift) and active index/title header.
  - **List (Vertical 2D Strip + Synchronized Ticker)**: Infinite vertical strip with distance opacity falloff, synchronized left-edge vertical project ticker (`15px` step), and 3-column metadata row (`CATEGORY`, `SERVICE`, `INDEX`).
- **Interactive Tweak Station**: Live scrubbers for Intro Duration, Start Thumbnail Size (`8px`–`48px`), Full Card Size, 3D Ring Radius, Velocity Skew, Inner Parallax, View Mode, Theme Presets, and Auto-Rotate.
