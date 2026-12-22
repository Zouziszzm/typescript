'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { BlurSwapEase } from './types';

export interface BlurTextProps {
  children: React.ReactNode;
  triggerKey: string | number;
  blurPx?: number;
  blurInDuration?: number;
  holdMs?: number;
  resolveDuration?: number;
  delayMs?: number;
  ease?: BlurSwapEase;
  as?: 'div' | 'span' | 'p' | 'h1' | 'h2' | 'h3';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Two-phase optical blur text transition:
 * fast defocus -> brief peak-blur swap -> slow focus-resolve.
 */
export function BlurText({
  children,
  triggerKey,
  blurPx = 8,
  blurInDuration = 0.18,
  holdMs = 120,
  resolveDuration = 0.8,
  delayMs = 0,
  ease = 'power2.out',
  as: Tag = 'div',
  className = '',
  style,
}: BlurTextProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const resolveTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);
  const [rendered, setRendered] = useState<React.ReactNode>(children);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const clearTimers = () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = null;
      }
      if (resolveTimerRef.current !== null) {
        window.clearTimeout(resolveTimerRef.current);
        resolveTimerRef.current = null;
      }
    };

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      gsap.set(el, {
        filter: 'blur(0px)',
        WebkitFilter: 'blur(0px)',
      });
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || blurPx <= 0) {
      tweenRef.current?.kill();
      clearTimers();
      gsap.set(el, { filter: 'blur(0px)', WebkitFilter: 'blur(0px)' });
      swapTimerRef.current = window.setTimeout(() => {
        setRendered(children);
      }, 0);
      return () => clearTimers();
    }

    tweenRef.current?.kill();
    clearTimers();

    const blurValue = `blur(${blurPx}px)`;
    const swapDelay = Math.max(30, Math.round(blurInDuration * 1000 * 0.65));

    tweenRef.current = gsap.to(el, {
      filter: blurValue,
      WebkitFilter: blurValue,
      duration: blurInDuration,
      ease,
    });

    swapTimerRef.current = window.setTimeout(() => {
      setRendered(children);
    }, swapDelay);

    resolveTimerRef.current = window.setTimeout(() => {
      tweenRef.current?.kill();
      tweenRef.current = gsap.to(el, {
        filter: 'blur(0px)',
        WebkitFilter: 'blur(0px)',
        duration: resolveDuration,
        ease,
      });
    }, Math.max(swapDelay, holdMs + delayMs));

    return () => {
      tweenRef.current?.kill();
      clearTimers();
    };
    // Intentionally keyed by triggerKey so text swaps only when the active slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey]);

  return (
    <Tag
      ref={elRef as React.RefObject<never>}
      className={className}
      style={{
        // Pad and negatively offset so the Gaussian blur halo never clips at box edges.
        padding: '16px',
        margin: '-16px',
        overflow: 'visible',
        boxSizing: 'border-box',
        willChange: 'filter',
        ...style,
      }}
    >
      {rendered}
    </Tag>
  );
}
