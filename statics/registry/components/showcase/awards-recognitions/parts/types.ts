export type AwardsEase = 'Out' | 'power2.out' | 'power3.out' | 'expo.out';

export interface AwardsTheme {
  id: string;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  certBg: string;
  certText: string;
  certAccent: string;
}

export interface AwardItem {
  id: string;
  year: string;
  organization: string;
  project: string;
  recognition: string;
  certificateNo: string;
  date: string;
  accentColor: string;
  imageUrl: string;
}

export interface AwardsRecognitionsConfig {
  /** Reveal/hide duration in seconds (bleibtgleich.dev durS: 0.4) */
  duration: number;
  /** Initial scale of the floating certificate (bleibtgleich.dev default: 0.9) */
  initialScale: number;
  /** Subtle rotation angle in degrees on reveal */
  tiltDeg: number;
  /** GSAP easing */
  ease: AwardsEase;
  /** Color theme */
  theme: AwardsTheme;
}

export interface AwardsRecognitionsProps {
  /** Section heading */
  title?: string;
  /** Award rows to render */
  items?: AwardItem[];
  /** Config overrides */
  config?: Partial<AwardsRecognitionsConfig>;
  /** Additional class names */
  className?: string;
}
