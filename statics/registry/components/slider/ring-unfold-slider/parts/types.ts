export interface EditorialCanvasSpec {
  bg: string;
  accentA: string;
  accentB: string;
  ink: string;
  variant: number;
  aspectRatio: number;
}

export interface RingSlideItem {
  id: string;
  index: string;
  title: string;
  category: string;
  service: string;
  year: string;
  /** Image or SVG data URI */
  imageUrl: string;
  /** Standard Statics geometric editorial artwork spec */
  canvasSpec?: EditorialCanvasSpec;
}

export type RingViewMode = 'showcase' | 'slider' | 'list';

export type RingThemeId = 'gallery-light' | 'warm-stone' | 'carbon-studio';

export interface RingSliderTheme {
  id: RingThemeId;
  label: string;
  background: string;
  ink: string;
  muted: string;
  faint: string;
  border: string;
  cardBg: string;
  panelBg: string;
}

export interface RingUnfoldSliderConfig {
  /** Initial active layout mode ('showcase' = 3D ring, 'slider' = horizontal strip, 'list' = vertical index) */
  initialMode: RingViewMode;
  /** Duration of the small-to-full 3D ring unfold intro in milliseconds (default: 4200ms) */
  introDurationMs: number;
  /** Starting thumbnail square size in px before expanding to full cardSize (default: 8px) */
  initialThumbSize: number;
  /** Full 1:1 square card dimension in px (default: 240px) */
  cardSize: number;
  /** Gap between cards in Slider and List modes in px (default: 6px) */
  cardGap: number;
  /** 3D cylinder radius in px for Showcase mode and intro unfold (default: 680px) */
  ringRadius: number;
  /** Velocity-driven skewX multiplier in Showcase mode (default: 55, max ±22deg) */
  velocitySkew: number;
  /** Inner media parallax factor in Slider and List modes (default: 0.08) */
  innerParallax: number;
  /** Continuous auto-rotation speed in slides/frame (0 = paused) */
  autoRotateSpeed: number;
  /** Visual color palette (defaults to Gallery Light #fbf9f5) */
  theme: RingSliderTheme;
}

export interface RingUnfoldSliderProps {
  /** Array of project items arranged around the 3D cylinder */
  items?: RingSlideItem[];
  /** Configuration overrides */
  config?: Partial<RingUnfoldSliderConfig>;
  /** Increment to replay the small-to-full 3D ring intro animation */
  replayKey?: number;
  /** Callback fired when the active center project is clicked to open */
  onSelectItem?: (item: RingSlideItem | null) => void;
  /** Optional className for root stage container */
  className?: string;
}
