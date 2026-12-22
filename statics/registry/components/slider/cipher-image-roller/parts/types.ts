export interface EditorialCanvasSpec {
  bg: string;
  accentA: string;
  accentB: string;
  ink: string;
  variant: number;
  aspectRatio: number;
  label?: string;
}

export interface CipherRollerItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  /** Optional image URL (e.g. from /public or data URI) */
  imageUrl?: string;
  /** Aspect ratio (width / height), defaults to 1.58 (16:10) */
  aspectRatio?: number;
  /** Standard Statics geometric editorial artwork spec */
  canvasSpec?: EditorialCanvasSpec;
}

export type CipherThemeId = 'gallery-light' | 'warm-stone' | 'carbon-studio';

export interface CipherRollerTheme {
  id: CipherThemeId;
  label: string;
  background: string;
  ink: string;
  muted: string;
  border: string;
  panelBg: string;
}

export interface CipherRollerConfig {
  /** Scroll & drag WebGL wave distortion intensity (0 = flat, default: 0.25) */
  scrollDistortion: number;
  /** Velocity-driven RGB chromatic shift intensity (default: 0.2) */
  rgbShift: number;
  /** Horizontal semi-major radius as a fraction of stage width (default: 0.28) */
  radiusXRatio: number;
  /** Vertical semi-minor radius as a fraction of stage height (default: 0.27) */
  radiusYRatio: number;
  /** Diagonal ellipse tilt angle in degrees (default: -22) */
  tiltDeg: number;
  /** Base card width as a fraction of stage width (default: 0.175) */
  cardWidthRatio: number;
  /** Inner texture orbital parallax intensity (default: 0.12) */
  innerParallax: number;
  /** Continuous subtle ambient orbit speed in rad/s (default: 0.06) */
  autoOrbitSpeed: number;
  /** Inertial damping speed (default: 7.5) */
  damping: number;
  /** Visual color theme (defaults to Gallery Light #fbf9f5) */
  theme: CipherRollerTheme;
}

export interface CipherImageRollerProps {
  /** Array of items arranged around the elliptical WebGL roller */
  items?: CipherRollerItem[];
  /** Configuration overrides for the WebGL elliptical roller */
  config?: Partial<CipherRollerConfig>;
  /** Increment to replay the radial spiral entrance animation */
  replayKey?: number;
  /** Callback fired when a card is clicked / focused */
  onSelectItem?: (item: CipherRollerItem | null) => void;
  /** Additional root container class names */
  className?: string;
}
