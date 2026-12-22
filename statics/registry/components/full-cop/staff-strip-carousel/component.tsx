'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';
import { DEFAULT_STRIP_PROJECTS } from './parts/data';
import type { StaffStripCarouselProps, StripProject } from './parts/types';

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function formatIndex(idx: number): string {
  return String(idx + 1).padStart(2, '0');
}

export default function StaffStripCarousel({
  projects = DEFAULT_STRIP_PROJECTS,
  ctaLabel = 'View Project',
  onSelectProject,
  className = '',
}: StaffStripCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const floatingTagRef = useRef<HTMLDivElement>(null);
  const pickerWrapRef = useRef<HTMLDivElement>(null);
  const pickerDrawerRef = useRef<HTMLUListElement>(null);
  const groupRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const [focusedIdx, setFocusedIdx] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const scrollState = useRef({
    current: 0,
    target: 0,
    dragging: false,
    startX: 0,
    lastX: 0,
    velocity: 0,
    ptrX: -9999,
    ptrY: -9999,
    playheadX: 0,
    focusedIdx: 0,
  });

  useEffect(() => {
    const wrap = pickerWrapRef.current;
    const drawer = pickerDrawerRef.current;
    if (!wrap || !drawer) return;
    wrap.style.minWidth = `${Math.ceil(drawer.offsetWidth)}px`;
  }, [projects]);

  const jumpToProject = useCallback((index: number) => {
    const root = rootRef.current;
    const track = trackRef.current;
    const group = groupRefs.current[index];
    if (!root || !track || !group) return;

    const vw = root.clientWidth;
    const targetX = vw * 0.5 - (group.offsetLeft + group.offsetWidth * 0.5);
    scrollState.current.target = targetX;
    setPickerOpen(false);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const firstGroup = groupRefs.current[0];
    if (firstGroup) {
      const initX =
        root.clientWidth * 0.5 -
        (firstGroup.offsetLeft + firstGroup.offsetWidth * 0.5);
      scrollState.current.current = initX;
      scrollState.current.target = initX;
    }

    const getBounds = () => {
      const vw = root.clientWidth;
      const first = groupRefs.current[0];
      const last = groupRefs.current[projects.length - 1];
      if (!first || !last) return { min: -2000, max: 500 };
      const max = vw * 0.5 - (first.offsetLeft + first.offsetWidth * 0.5);
      const min = vw * 0.5 - (last.offsetLeft + last.offsetWidth * 0.5);
      return { min, max };
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const { min, max } = getBounds();
      scrollState.current.target = clamp(
        scrollState.current.target - delta * 1.15,
        min,
        max
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a, ul')) return;
      scrollState.current.dragging = true;
      scrollState.current.startX = e.clientX;
      scrollState.current.lastX = e.clientX;
      scrollState.current.velocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      scrollState.current.ptrX = e.clientX - rect.left;
      scrollState.current.ptrY = e.clientY - rect.top;

      if (!scrollState.current.dragging) return;
      const dx = e.clientX - scrollState.current.lastX;
      scrollState.current.lastX = e.clientX;
      scrollState.current.velocity = dx;

      const { min, max } = getBounds();
      scrollState.current.target = clamp(
        scrollState.current.target + dx * 1.2,
        min,
        max
      );
    };

    const onPointerUp = () => {
      if (!scrollState.current.dragging) return;
      scrollState.current.dragging = false;
      const { min, max } = getBounds();
      scrollState.current.target = clamp(
        scrollState.current.target + scrollState.current.velocity * 12,
        min,
        max
      );
    };

    const onPointerLeave = () => {
      scrollState.current.ptrX = -9999;
      scrollState.current.ptrY = -9999;
      scrollState.current.dragging = false;
    };

    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    const tick = () => {
      const s = scrollState.current;
      const vw = root.clientWidth;
      const vh = root.clientHeight;

      s.current += (s.target - s.current) * 0.095;
      track.style.transform = `translate3d(${s.current}px, -50%, 0)`;

      const targetPlayhead =
        s.ptrX > 0 && s.ptrX < vw
          ? vw * 0.5 + (s.ptrX - vw * 0.5) * 0.14
          : vw * 0.5;
      if (s.playheadX === 0) s.playheadX = vw * 0.5;
      s.playheadX += (targetPlayhead - s.playheadX) * 0.15;

      if (playheadRef.current) {
        playheadRef.current.style.transform = `translate3d(${s.playheadX}px, 0, 0)`;
      }
      if (floatingTagRef.current) {
        floatingTagRef.current.style.transform = `translate3d(${s.playheadX}px, 0, 0)`;
      }

      let bestIdx = 0;
      let bestDist = Infinity;

      projects.forEach((proj, pIdx) => {
        const group = groupRefs.current[pIdx];
        if (!group) return;
        const groupCenter =
          s.current + group.offsetLeft + group.offsetWidth * 0.5;
        const dist = Math.abs(groupCenter - s.playheadX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = pIdx;
        }

        proj.tiles.forEach((tile, tIdx) => {
          const el = tileRefs.current.get(tile.id);
          if (!el) return;

          const tileCenterX =
            s.current + group.offsetLeft + el.offsetLeft + el.offsetWidth * 0.5;
          const tileCenterY = vh * 0.5;
          const u = tileCenterX - s.playheadX;

          const rawJ = 1 - clamp(Math.abs(u) / (vw * 0.24), 0, 1);
          const j = rawJ * rawJ * (3 - 2 * rawJ);

          const seed = pIdx * 31 + tIdx;
          const nx = seededUnit(seed + 101) * 2 - 1;
          const ny = (tIdx % 2 === 0 ? -1 : 1) * (0.45 + seededUnit(seed) * 0.55);
          const bloomScale = 1.35 + seededUnit(seed + 211) * 0.55;

          let hoverAmt = 0;
          if (s.ptrX > -5000 && j < 0.05) {
            const dPtr = Math.hypot(
              tileCenterX - s.ptrX,
              tileCenterY - s.ptrY
            );
            const rawH = 1 - clamp(dPtr / (vw * 0.12), 0, 1);
            hoverAmt = rawH * rawH * (3 - 2 * rawH);
          }

          const scale = Math.max(
            1 + (bloomScale - 1) * j,
            1 + 0.35 * hoverAmt
          );
          const ox = nx * el.offsetHeight * 0.9 * j + u * -0.18 * j;
          const oy = ny * vh * 0.19 * j;

          el.style.zIndex = String(Math.round((j + hoverAmt) * 20) + 1);
          el.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        });
      });

      if (bestIdx !== s.focusedIdx) {
        s.focusedIdx = bestIdx;
        setFocusedIdx(bestIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      root.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [projects]);

  const activeProject = projects[focusedIdx] ?? projects[0];

  return (
    <div ref={rootRef} className={`${styles.root} ${className}`}>
      <div className={styles.rules} aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span
            key={i}
            className={styles.rule}
            style={{ top: `${((i + 1) / 8) * 100}%` }}
          />
        ))}
      </div>

      <div ref={playheadRef} className={styles.playhead} aria-hidden="true">
        <span className={styles.playheadLine} />
      </div>

      <div ref={floatingTagRef} className={styles.floatingTag} aria-hidden="true">
        <span className={styles.floatingPill}>
          <span>{activeProject?.title}</span>
          <sup>{formatIndex(focusedIdx)}</sup>
        </span>
      </div>

      <div className={styles.stripViewport}>
        <div ref={trackRef} className={styles.stripTrack}>
          {projects.map((project, pIdx) => (
            <div
              key={project.id}
              ref={(el) => {
                groupRefs.current[pIdx] = el;
              }}
              className={styles.projectGroup}
            >
              {project.tiles.map((tile) => (
                <div
                  key={tile.id}
                  ref={(el) => {
                    if (el) {
                      tileRefs.current.set(tile.id, el);
                    } else {
                      tileRefs.current.delete(tile.id);
                    }
                  }}
                  className={styles.tileWrap}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tile.imageSrc}
                    alt={tile.imageAlt ?? project.title}
                    className={styles.tileImg}
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <footer className={styles.footer}>
        <span className={styles.footerIndex}>{formatIndex(focusedIdx)}</span>

        <div className={styles.footerRight}>
          <div
            ref={pickerWrapRef}
            className={styles.pickerWrap}
            onMouseEnter={() => setPickerOpen(true)}
            onMouseLeave={() => setPickerOpen(false)}
          >
            <ul
              ref={pickerDrawerRef}
              className={styles.pickerDrawer}
              data-open={pickerOpen ? 'true' : 'false'}
            >
              {projects.map((proj, idx) => (
                <li
                  key={proj.id}
                  className={styles.pickerItem}
                  onClick={() => jumpToProject(idx)}
                >
                  <span className="text-[11px] opacity-60">
                    {formatIndex(idx)}
                  </span>
                  <span className={styles.pickerItemLabel}>{proj.title}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={styles.pickerBtn}
              data-open={pickerOpen ? 'true' : 'false'}
              onClick={() => setPickerOpen((o) => !o)}
            >
              <span>{activeProject?.title}</span>
              <svg width="8" height="7" viewBox="0 0 8 7" fill="none" aria-hidden="true">
                <path d="M4 0L7.8 6.75H0.2L4 0Z" fill="currentColor" />
              </svg>
            </button>
          </div>

          <a
            href={activeProject?.href ?? '#'}
            className={styles.footerLink}
            onClick={(e) => {
              if (onSelectProject && activeProject) {
                e.preventDefault();
                onSelectProject(activeProject);
              }
            }}
          >
            {ctaLabel}
          </a>
        </div>
      </footer>
    </div>
  );
}
