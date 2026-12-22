# Cipher Image Roller

Full-viewport WebGL2 (`#version 300 es`) elliptical image roller slider inspired by [cipher.tv](https://cipher.tv). Arranges 13 upright cinema still frames around a `-22°` diagonally tilted orbital ellipse with velocity-driven GLSL wave bending, RGB chromatic shift, inner orbital parallax, hover neighbor-parting, and click-to-focus center inspection.

## Features

- **Tilted Elliptical Orbit (`-22°`)**: Positions upright `16:10` frames along an inclined elliptical ring with depth-sorted painter's layering and staggered spiral entrance easing.
- **GLSL 300 es Subdivided Plane Shaders**: Each frame is rendered as a `28×28` subdivided mesh that bends along the local orbital tangent vector $\vec{T}(\theta)$ and normal $\vec{N}(\theta)$ proportional to angular scroll/drag velocity, paired with 3D pointer-tilt perspective and velocity-driven RGB chromatic aberration.
- **Wheel, Drag, Keyboard & Auto-Orbit**: Supports smooth inertial wheel scrolling, circular/linear pointer dragging, `ArrowLeft`/`ArrowRight` stepping, and click-to-focus center expansion (`Escape` to return).
- **Zero External Runtime Dependencies**: Self-contained WebGL2 renderer with automatic resource cleanup and `prefers-reduced-motion` support.
