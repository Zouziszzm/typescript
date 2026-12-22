# Stipple Click Ripple Ground

A full-viewport **WebGL2** interactive background component inspired by [carterogunsola.com](https://carterogunsola.com). Clicking anywhere on the screen spawns an expanding stippled/dithered ring wave (`uR0..uR5`) across a 45°-rotated halftone print lattice on a light-themed paper ground (`#fbf9f5`).

## Key Mechanics

1. **45°-Rotated Print Lattice & Whole-Cell Sampling**:
   - Rotates sheet pixel coordinates by `R45 = mat2(0.7071, 0.7071, -0.7071, 0.7071)` and divides by cell pitch (`6px` default).
   - Evaluates ring and wake energy (`Tc`) at the discrete cell center `cvp` so entire circular halftone dots pop on/off cleanly without slicing individual dots in half.
2. **Wavefront + Comet Tail Energy (`ringE`)**:
   - Combines a Gaussian leading wavefront (`exp(-((r - radius) / frontWidth)^2)`) with a trailing comet tail (`smoothstep(tailLength, 0.0, behind) * step(0.0, behind) * 0.14`) so lit cells wink off organically after the wave passes.
   - Tests combined energy `Tc` against a per-cell hash threshold (`hash(cid + 0.7) * 0.85 + 0.06`).
3. **Ping-Pong Pointer Wake FBO**:
   - Simulates an anisotropic pointer trail at 1/8th viewport resolution (`R8` ping-pong framebuffers) with 4-neighbor diffusion (`0.94` decay) that feeds into the same 45° stipple lattice.
