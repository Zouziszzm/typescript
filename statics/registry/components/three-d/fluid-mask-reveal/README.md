# Fluid Mask Reveal

Full-page WebGL2 (`#version 300 es`) ping-pong fluid simulation that melts away a surface mask on mouse/touch movement to reveal an underlying image, inspired by [bleibtgleich.dev](https://bleibtgleich.dev).

## How It Works

- Renders a full-viewport (`h-screen`) container with a background `<img>` behind a `<canvas>` WebGL2 context.
- Maintains a pair of `RGBA16F` (`HALF_FLOAT`) ping-pong framebuffers (`EXT_color_buffer_float`).
- **Splat pass:** Injects Gaussian density and clamped pointer velocity along the interpolated cursor path.
- **Step pass:** Advects coordinates by velocity, diffuses neighbors with 2D FBM wobble, and applies grain-modulated decay and friction.
- **Composite pass:** Outputs `vec4(maskColor, 1.0 - smoothstep(edge.x, edge.y, d))` so moving the cursor organically exposes the underlying artwork.
- Cleans up all WebGL textures, framebuffers, programs, buffers, observers, and context on unmount, and respects `prefers-reduced-motion`.
