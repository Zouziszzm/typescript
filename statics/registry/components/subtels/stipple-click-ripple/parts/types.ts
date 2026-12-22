export type StippleRippleThemeId =
  | 'warm-ivory'
  | 'editorial-stone'
  | 'pressed-newsprint'
  | 'carbon-obsidian';

export interface StippleRippleTheme {
  id: StippleRippleThemeId;
  label: string;
  /** Base paper background hex (e.g. #fbf9f5) */
  paper: string;
  /** Stipple dot & text ink hex (e.g. #141414) */
  ink: string;
  /** Muted secondary copy hex */
  muted: string;
  /** Hairline border hex */
  border: string;
  /** Accent indicator hex */
  accent: string;
  /** Whether the theme is dark */
  isDark: boolean;
}

export interface StippleClickRippleConfig {
  /** Ring lifetime in milliseconds (default 1900ms) */
  ringLifeMs: number;
  /** Gaussian wavefront half-width in viewport-height units (default 0.05) */
  frontWidth: number;
  /** Comet tail length behind the ring front in viewport-height units (default 0.28) */
  tailLength: number;
  /** 45°-rotated print cell lattice pitch in drawing-buffer pixels (default 6.0) */
  pitch: number;
  /** Stipple dot ink contrast / opacity multiplier (default 0.52) */
  wakeDots: number;
  /** Subtle ambient paper fiber & halftone grain intensity (0..1, default 0.35) */
  paperGrain: number;
  /** Whether moving the pointer also leaves a stippled wake trail */
  pointerWake: boolean;
  /** Active color palette (defaults to light-themed Warm Ivory #fbf9f5) */
  theme: StippleRippleTheme;
}

export interface StippleClickRippleProps {
  /** Optional config overrides */
  config?: Partial<StippleClickRippleConfig>;
  /** Incremented key to trigger a centered demonstration pulse ring */
  replayKey?: number;
  /** Additional root className */
  className?: string;
}
