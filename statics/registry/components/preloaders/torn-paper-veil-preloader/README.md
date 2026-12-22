# Torn-Paper Veil Preloader

A print-shop inspired WebGL2 torn-paper curtain preloader (`torn-paper-veil-preloader`) modeled after Carter Ogunsola's **Veil** preloader.

## Key Features
- **Coupled Stepped Odometer + Right-Edge Vertical Climb**:
  - Uses a curated odometer strip (`[0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100]` in `climb` mode) that rolls vertically inside a `1em` mask while physically climbing from `24px` bottom-right to `24px` top-right along the viewport edge.
  - Hops two cells at a time with `CustomEase('veilHopRoll', 'M0,0 C0.4,0 0.2,1 1,1')`, pausing at rest stops (`9 → 27 → 52 → 78`) before sprinting to `100`.
- **WebGL2 Fibrous Torn-Paper Curtain Shader (`parts/webgl-veil.ts`)**:
  - Generates a `512×512` procedural cotton pulp & fiber canvas texture (`3200` fiber strands, `260` pulp ellipses, `380` flecks).
  - Renders a multi-octave FBM jagged tear strip (`inStrip` / `inSheet`), deckle rim shadow, soft cast shadow onto the revealed page underneath, and a viewport-fixed 45° rotated halftone dot screen.
- **Interactive Tweak Station**:
  - Live controls for **Tear Pulp Width**, **Tear Jaggedness**, **Wipe Duration**, **Cast Shadow**, **Deckle Rim**, **Rest Hold**, **Hold Tear Mid-Flight**, **Paper Fusion**, **Odometer Strip Presets** (`Climb`, `Eager`, `Stall`, `Brisk`), and **Paper Stock Themes**.
