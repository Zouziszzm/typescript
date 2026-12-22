export type FadeBlurEase = 'power2.out' | 'power3.out' | 'expo.out' | 'sine.out';

export interface FadeBlurTheme {
  id: string;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
}

export interface FadeBlurInViewConfig {
  /** Initial CSS blur radius in px (bleibtgleich.dev default: 20) */
  blurPx: number;
  /** Reveal duration in seconds (bleibtgleich.dev durL: 1.2) */
  duration: number;
  /** Hide duration in seconds (bleibtgleich.dev durS: 0.4) */
  hideDuration: number;
  /** Delay before reveal in seconds (bleibtgleich.dev default: 0.1) */
  delay: number;
  /** Stagger between child text blocks in seconds (bleibtgleich.dev default: 0.1) */
  stagger: number;
  /** IntersectionObserver threshold (0 to 1) */
  threshold: number;
  /** Only animate once when entering view */
  once: boolean;
  /** GSAP easing */
  ease: FadeBlurEase;
  /** Color theme */
  theme: FadeBlurTheme;
}

export interface FadeBlurTextSection {
  id: string;
  index: string;
  eyebrow: string;
  heading: string;
  body: string;
}

export interface FadeBlurInViewProps {
  /** Optional custom children to reveal when scrolled into view */
  children?: React.ReactNode;
  /** Optional text sections for the built-in scrollable showcase */
  sections?: FadeBlurTextSection[];
  /** Config overrides */
  config?: Partial<FadeBlurInViewConfig>;
  /** Increment to replay the animation */
  replayKey?: number;
  /** Additional class names */
  className?: string;
}
