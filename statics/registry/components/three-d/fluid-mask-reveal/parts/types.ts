export interface FluidTheme {
  id: string;
  label: string;
  maskColor: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
}

export interface FluidBackdropPreset {
  id: string;
  label: string;
  src: string;
}

export interface FluidMaskRevealConfig {
  /** Splat radius (bleibtgleich.dev default: 0.004) */
  radius: number;
  /** Density decay rate (bleibtgleich.dev default: 1.5) */
  decay: number;
  /** Diffusion spread factor (bleibtgleich.dev default: 0.79) */
  spread: number;
  /** FBM wobble strength (bleibtgleich.dev default: 2.6) */
  wobble: number;
  /** Velocity friction (bleibtgleich.dev default: 3.0) */
  friction: number;
  /** Color & mask theme */
  theme: FluidTheme;
  /** Underlying abstract backdrop preset */
  backdrop: FluidBackdropPreset;
}

export interface FluidMaskRevealProps {
  /** Custom background image URL revealed behind the fluid mask */
  imageUrl?: string;
  /** Optional foreground content rendered with pointer-events-none */
  children?: React.ReactNode;
  /** Full-viewport height (h-screen) vs container height */
  fullPage?: boolean;
  /** Config overrides */
  config?: Partial<FluidMaskRevealConfig>;
  /** Additional class names */
  className?: string;
}
