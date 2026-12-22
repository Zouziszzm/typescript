import type React from 'react';

export type BandStaggerDirection = 'end' | 'start' | 'center' | 'edges';

export type BandOriginVertical = '100%' | '0%' | '50%';

export type BandTransitionEase = 'power4.out' | 'power3.out' | 'expo.out' | 'none';

export type BandThemeId = 'paper-to-slate' | 'paper-to-obsidian' | 'obsidian-to-paper';

export interface BandTransitionTheme {
  id: BandThemeId;
  label: string;
  /** Section 1 (Outgoing Text UI) colors */
  sec1Surface: string;
  sec1Ink: string;
  sec1Muted: string;
  sec1Accent: string;
  sec1Border: string;
  /** Section 2 (Incoming Matrix UI + Horizontal Wipe Bands) colors */
  sec2Surface: string;
  sec2Ink: string;
  sec2Muted: string;
  sec2Accent: string;
  sec2Border: string;
  sec2CardBg: string;
}

export interface TextUiCopy {
  eyebrow: string;
  headline: string;
  body: string;
  ctaLabel: string;
}

export interface MatrixModuleItem {
  id: string;
  code: string;
  title: string;
  category: string;
  latency: string;
  fps: string;
  summary: string;
  specs: { label: string; value: string }[];
}

export interface BandWipeTransitionConfig {
  theme: BandTransitionTheme;
  /** Number of horizontal bands/slats in the overlay grid (default: 10) */
  bandCount: number;
  /** Stagger interval between each band (default: 0.04) */
  staggerEach: number;
  /** Stagger direction across the bands (default: 'end' -> bottom-to-top) */
  staggerFrom: BandStaggerDirection;
  /** Vertical transform-origin of each band (default: '100%' -> bottom edge of each band) */
  bandOriginY: BandOriginVertical;
  /** Scroll distance (% of section height) over which the bands close (default: 80 -> 'top -80%') */
  scrollSpanPct: number;
  /** GSAP easing applied to each band's scaleY tween (default: 'power4.out') */
  ease: BandTransitionEase;
  /** Enable outgoing section content parallax (yPercent: 0 -> 35, opacity: 1 -> 0) */
  heroParallax: boolean;
  /** Enable outgoing headline optical blur-out on scroll (filter: blur(0px -> 16px)) */
  headlineBlurOut: boolean;
}

export interface BandWipeTransitionProps {
  /** Optional copy for the first section's Text UI */
  copy?: TextUiCopy;
  /** Custom outgoing first section content (overrides default Text UI when paired with nextContent) */
  heroContent?: React.ReactNode;
  /** Custom incoming second section content */
  nextContent?: React.ReactNode;
  /** Optional slot rendered inside the second section (e.g. Tweak Station in playground) */
  controlsSlot?: React.ReactNode;
  /** Callback to randomize quote copy in playground */
  onRandomizeCopy?: () => void;
  /** Configuration overrides */
  config?: Partial<BandWipeTransitionConfig>;
  /** Increment to force ScrollTrigger rebuild */
  replayKey?: number;
  /** Additional root className */
  className?: string;
}
