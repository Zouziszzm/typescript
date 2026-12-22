'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from '../styles.module.css';

interface MenuButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MenuButton({ isOpen, onToggle }: MenuButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineOneRef = useRef<SVGPathElement>(null);
  const lineTwoRef = useRef<SVGPathElement>(null);
  const lineThreeRef = useRef<SVGPathElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const lineOne = lineOneRef.current;
    const lineTwo = lineTwoRef.current;
    const lineThree = lineThreeRef.current;
    const group = groupRef.current;
    if (!svg || !lineOne || !lineTwo || !lineThree || !group) return;

    gsap.set(lineThree, { opacity: 0 });
    const tl = gsap.timeline({ paused: true });

    tl.to(btnRef.current, { padding: '0 2px 0 0', duration: 0.1 }, 0)
      .to(svg, { width: 24, duration: 0.2 }, 0)
      .to(
        lineTwo,
        {
          y: -3.5,
          rotate: -45,
          transformOrigin: '50% 50%',
          duration: 0.35,
          ease: 'power2.out',
        },
        0
      )
      .to(
        group,
        {
          y: 3.5,
          rotate: 45,
          transformOrigin: '50% 50%',
          duration: 0.35,
          ease: 'power2.out',
        },
        0
      );

    tlRef.current = tl;
    return () => {
      tl.kill();
    };
  }, []);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isOpen) {
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.4).reverse();
    }
  }, [isOpen]);

  return (
    <button
      ref={btnRef}
      type="button"
      className={styles.menuButton}
      data-open={isOpen ? 'true' : 'false'}
      aria-expanded={isOpen}
      aria-label="Toggle navigation menu"
      onClick={onToggle}
    >
      <span className={styles.menuButtonText} aria-hidden="true">
        {isOpen ? 'Close' : 'Menu'}
      </span>
      <svg
        ref={svgRef}
        className={styles.menuLineSvg}
        viewBox="0 0 29 29"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          ref={lineTwoRef}
          d="M4 18H25"
          stroke="currentColor"
          strokeLinecap="round"
        />
        <g ref={groupRef}>
          <path
            ref={lineOneRef}
            d="M4 11H25"
            stroke="currentColor"
            strokeLinecap="round"
          />
          <path
            ref={lineThreeRef}
            d="M4 11H25"
            stroke="currentColor"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </button>
  );
}
