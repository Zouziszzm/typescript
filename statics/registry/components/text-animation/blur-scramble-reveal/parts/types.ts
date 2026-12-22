import type React from 'react';

export type ScramblePattern = 'every-2nd' | 'all' | 'none';

export type BlurScrambleThemeId = 'oimachi-paper' | 'obsidian-ink' | 'warm-stone';

export interface BlurScrambleTheme {
  id: BlurScrambleThemeId;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface BlurScrambleBlockItem {
  id: string;
  eyebrow: string;
  /** Supports *italic* markers which render as serif-italic spans like Oimachi's .is-serif-italic */
  text: string;
  variant?: 'h1' | 'h2' | 'body-lg';
}

export interface BlurScrambleConfig {
  theme: BlurScrambleTheme;
  /** Initial CSS filter blur radius in px (Oimachi default: 10) */
  blurAmount: number;
  /** Line blur-to-clear tween duration in seconds (Oimachi default: 1.0) */
  lineDuration: number;
  /** Delay stagger between each .ta-line in seconds (Oimachi default: 0.15) */
  lineStagger: number;
  /** Character scramble duration per line in seconds (Oimachi default: 0.4) */
  scrambleDuration: number;
  /** Number of random character flip steps during scramble (Oimachi default: 4) */
  scrambleSteps: number;
  /** Offset after line start before character scramble begins (Oimachi default: 0.05) */
  scrambleDelayOffset: number;
  /** Which alphanumeric characters scramble (Oimachi default: 'every-2nd' -> i % 2 === 0) */
  scramblePattern: ScramblePattern;
  /** GSAP easing function for the blur + opacity reveal (Oimachi default: 'power2.out') */
  ease: 'power2.out' | 'power3.out' | 'expo.out';
  /** ScrollTrigger start position (Oimachi default: 'top 90%') */
  triggerStart: string;
  /** Whether blocks wait for scroll entry into viewport or play immediately */
  triggerOnScroll: boolean;
}

export interface BlurScrambleRevealProps {
  /** Optional single headline/paragraph string (supports *italic* markers for serif-italic spans) */
  text?: string;
  /** Optional eyebrow label above a single block */
  eyebrow?: string;
  /** Optional multiple editorial blocks for scroll-triggered sequence showcase */
  blocks?: BlurScrambleBlockItem[];
  /** Optional custom JSX children to animate directly (supports nested <em>, <i>, or spans) */
  children?: React.ReactNode;
  /** HTML tag to render when using single text/children mode */
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  /** Animation & theme configuration overrides */
  config?: Partial<BlurScrambleConfig>;
  /** Increment to force re-splitting and replaying the animation */
  replayKey?: number;
  /** Optional additional className */
  className?: string;
}
