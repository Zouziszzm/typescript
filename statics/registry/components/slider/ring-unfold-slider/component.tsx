'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_RING_CONFIG, DEFAULT_RING_ITEMS } from './parts/data';
import type {
  RingSlideItem,
  RingUnfoldSliderConfig,
  RingUnfoldSliderProps,
  RingViewMode,
} from './parts/types';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(
    1,
    Math.max(0, (x - edge0) / Math.max(1e-6, edge1 - edge0))
  );
  return t * t * (3 - 2 * t);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function modPositive(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export default function RingUnfoldSlider({
  items = DEFAULT_RING_ITEMS,
  config: configOverrides,
  replayKey = 0,
  onSelectItem,
  className = '',
}: RingUnfoldSliderProps) {
  const config: RingUnfoldSliderConfig = useMemo(
    () => ({
      ...DEFAULT_RING_CONFIG,
      ...configOverrides,
      theme: {
        ...DEFAULT_RING_CONFIG.theme,
        ...configOverrides?.theme,
      },
    }),
    [configOverrides]
  );

  const [viewMode, setViewMode] = useState<RingViewMode>(config.initialMode);
  const [isSwitching, setIsSwitching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(2);
  const [isCenterHover, setIsCenterHover] = useState(false);
  const [isDraggingState, setIsDraggingState] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<RingSlideItem | null>(
    null
  );
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [localReplayCount, setLocalReplayCount] = useState(0);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSwitchingRef = useRef(false);

  const openProject = useCallback(
    (item: RingSlideItem | null) => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (!item) {
        setIsProjectOpen(false);
        closeTimerRef.current = setTimeout(() => {
          setInspectedItem(null);
        }, 320);
        onSelectItem?.(null);
        return;
      }
      setInspectedItem(item);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsProjectOpen(true);
        });
      });
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const galleryFrameRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cloneLeftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cloneLeftMediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cloneRightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cloneRightMediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tickerItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const pctRef = useRef<HTMLDivElement | null>(null);
  const centerFillRef = useRef<HTMLSpanElement | null>(null);

  const configRef = useRef<RingUnfoldSliderConfig>(config);
  const itemsRef = useRef<RingSlideItem[]>(items);
  const viewModeRef = useRef<RingViewMode>(viewMode);
  const hoveredCardRef = useRef<number>(-1);
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const triggerModeSwitch = useCallback((nextMode: RingViewMode) => {
    if (nextMode === viewModeRef.current) return;
    viewModeRef.current = nextMode;
    isSwitchingRef.current = true;
    setViewMode(nextMode);
    setIsSwitching(true);
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    switchTimerRef.current = setTimeout(() => {
      isSwitchingRef.current = false;
      setIsSwitching(false);
    }, 940);
  }, []);

  useEffect(() => {
    if (config.initialMode !== viewModeRef.current) {
      const id = requestAnimationFrame(() => {
        triggerModeSwitch(config.initialMode);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [config.initialMode, triggerModeSwitch]);

  const physicsRef = useRef({
    o: 2,
    p: 2,
    prevO: 2,
    f: 0,
    T: 0,
    yTarget: null as number | null,
    tiltX: 0,
    introStartTime: 0,
    inIntro: true,
    lastActiveIdx: 2,
    lastCenterHover: false,
  });

  useEffect(() => {
    const st = physicsRef.current;
    st.o = 2;
    st.p = 2;
    st.prevO = 2;
    st.f = 0;
    st.T = 0;
    st.yTarget = null;
    st.tiltX = 0;
    st.introStartTime = performance.now();
    st.inIntro = true;
    const id = requestAnimationFrame(() => {
      setIntroComplete(false);
      setIsProjectOpen(false);
      setInspectedItem(null);
    });
    return () => cancelAnimationFrame(id);
  }, [replayKey, localReplayCount]);

  useEffect(() => {
    const stage = stageRef.current;
    const gallery = galleryRef.current;
    if (!stage || !gallery) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stageRect = stage.getBoundingClientRect();
    let isDragging = false;
    let pointerMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartO = 2;
    let dragStartTiltX = 0;
    let wheelSnapTimer: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    physicsRef.current.introStartTime = performance.now();
    if (prefersReducedMotion) {
      physicsRef.current.inIntro = false;
    }

    const stepToCard = (targetIndex: number) => {
      const h = Math.max(1, itemsRef.current.length);
      const st = physicsRef.current;
      if (viewModeRef.current !== 'showcase') {
        let delta = modPositive(targetIndex - st.p, h);
        if (delta > h / 2) delta -= h;
        st.p = st.p + delta;
        return;
      }
      const base = st.yTarget === null ? Math.round(st.o) : st.yTarget;
      let delta = modPositive(targetIndex - base, h);
      if (delta > h / 2) delta -= h;
      st.yTarget = base + delta;
      st.f = 0;
    };

    let markedIntroDone = false;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);

      const cfg = configRef.current;
      const currentItems = itemsRef.current;
      const h = Math.max(1, currentItems.length);
      const st = physicsRef.current;

      if (!st.inIntro && !markedIntroDone) {
        markedIntroDone = true;
        setIntroComplete(true);
      }

      const vw = Math.max(320, stageRect.width);
      const vh = Math.max(380, stageRect.height);
      const isCompact = vw <= 640 || (vw <= 780 && vh > vw);

      const baseCard = cfg.cardSize;
      const baseRadius = isCompact ? cfg.ringRadius * 0.47 : cfg.ringRadius;
      const maxRingScale = Math.min(
        1,
        (vw * 1.02) / (1.08 * baseRadius + baseCard),
        (vh * 0.85) / baseCard
      );
      const ringScale = clamp(maxRingScale, 0.44, 1);

      // 1. INTRO ANIMATION PHASE (Tiny 8x8px -> 3D Ring Spin -> Full Square)
      if (st.inIntro) {
        const totalMs = Math.max(1200, cfg.introDurationMs);
        const elapsed = now - st.introStartTime;
        const pct = clamp(elapsed / totalMs, 0, 1);

        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(pct * 100)}%`;
          pctRef.current.style.opacity = pct < 0.98 ? '1' : '0';
        }

        const unfoldStartMs = totalMs * 0.259;
        const unfoldDurationMs = totalMs - unfoldStartMs;
        const fillStartMs = totalMs * 0.111;
        const mediaShowMs = totalMs * 0.204;

        if (centerFillRef.current) {
          const fillProgress = smoothstep(
            fillStartMs,
            fillStartMs + totalMs * 0.06,
            elapsed
          );
          centerFillRef.current.style.height = `${(fillProgress * 100).toFixed(1)}%`;
          centerFillRef.current.style.opacity =
            elapsed >= mediaShowMs ? '0' : '1';
        }

        const r = clamp(
          (elapsed - unfoldStartMs) / Math.max(1, unfoldDurationMs),
          0,
          1
        );
        const angleStep = 360 / h;
        const startThumb = cfg.initialThumbSize;

        const ringSpinDeg = -360 * smoothstep(0.16, 1.0, r);
        const ringZ = baseRadius * smoothstep(0.05, 1.0, r);
        const currentCardDim =
          startThumb + (baseCard - startThumb) * smoothstep(0.55, 1.0, r);

        gallery.style.transform = `scale(${ringScale.toFixed(4)}) translateZ(${-ringZ.toFixed(2)}px) rotateY(${ringSpinDeg.toFixed(2)}deg)`;

        for (let s = 0; s < h; s++) {
          const cardEl = cardRefs.current[s];
          const mediaEl = mediaRefs.current[s];
          const cLeft = cloneLeftRefs.current[s];
          const cRight = cloneRightRefs.current[s];
          if (cLeft) cLeft.style.display = 'none';
          if (cRight) cRight.style.display = 'none';
          if (!cardEl) continue;

          let slotOffset = s - 2;
          slotOffset -= h * Math.round(slotOffset / h);
          const targetAngle = slotOffset * angleStep;

          const staggerNorm =
            (slotOffset + (h - 1) * 0.5) / Math.max(1, h - 1);

          const c =
            r <= 0
              ? 0
              : smoothstep(
                  0.1 + 0.24 * staggerNorm,
                  0.46 + 0.24 * staggerNorm,
                  r
                );
          const cardRotY = targetAngle * c;
          const cardTransZ = ringZ * c;

          let worldAngle = (((ringSpinDeg + cardRotY) % 360) + 360) % 360;
          if (worldAngle > 180) worldAngle -= 360;
          const mirrorX = Math.abs(worldAngle) > 90 ? -1 : 1;

          const offsetLeft = (baseCard - currentCardDim) * 0.5;
          const offsetTop = -currentCardDim * 0.5;

          cardEl.style.width = `${currentCardDim.toFixed(2)}px`;
          cardEl.style.height = `${currentCardDim.toFixed(2)}px`;
          cardEl.style.left = `${offsetLeft.toFixed(2)}px`;
          cardEl.style.top = `${offsetTop.toFixed(2)}px`;
          cardEl.style.transform = `rotateY(${cardRotY.toFixed(2)}deg) translateZ(${cardTransZ.toFixed(2)}px) scaleX(${mirrorX})`;
          cardEl.style.zIndex = '';

          if (slotOffset === 0) {
            cardEl.style.opacity = '1';
            cardEl.style.boxShadow =
              r < 0.55 ? `inset 0 0 0 1px ${cfg.theme.ink}` : 'none';
            if (mediaEl) {
              const mediaFade = smoothstep(
                mediaShowMs,
                mediaShowMs + totalMs * 0.09,
                elapsed
              );
              mediaEl.style.opacity = mediaFade.toFixed(3);
              mediaEl.style.transform = '';
            }
          } else {
            const cardAlpha =
              r <= 0
                ? 0
                : smoothstep(
                    0.1 * staggerNorm,
                    0.12 + 0.1 * staggerNorm,
                    r
                  );
            cardEl.style.opacity = cardAlpha.toFixed(3);
            cardEl.style.boxShadow = 'none';
            if (mediaEl) {
              mediaEl.style.opacity = '1';
              mediaEl.style.transform = '';
            }
          }
        }

        if (pct >= 1) {
          st.inIntro = false;
          markedIntroDone = true;
          setIntroComplete(true);
          if (cfg.initialMode !== 'showcase') {
            triggerModeSwitch(cfg.initialMode);
          }
        }
        return;
      }

      // 2. INTERACTIVE PHYSICS LOOP (SHOWCASE 3D / SLIDER 2D / LIST 2D)
      const mode = viewModeRef.current;

      if (mode === 'showcase') {
        if (!isDragging) {
          if (cfg.autoRotateSpeed !== 0) {
            st.o += cfg.autoRotateSpeed;
          } else if (st.yTarget !== null) {
            st.o += (st.yTarget - st.o) * 0.12;
            st.f = 0;
            if (Math.abs(st.yTarget - st.o) < 0.001) {
              st.o = st.yTarget;
              st.yTarget = null;
            }
          } else {
            st.o += st.f;
            st.f *= 0.93;
            if (Math.abs(st.f) < 0.02) {
              st.o += (Math.round(st.o) - st.o) * 0.05;
              if (Math.abs(st.f) < 3e-5) st.f = 0;
            }
          }
        }
        st.p = st.o;
        if (!isDragging && cfg.autoRotateSpeed === 0) {
          st.tiltX += (0 - st.tiltX) * 0.08;
        }
        gallery.style.transform = `scale(${ringScale.toFixed(4)}) translateZ(${-baseRadius.toFixed(1)}px) rotateX(${st.tiltX.toFixed(2)}deg)`;
      } else {
        if (!isDragging && cfg.autoRotateSpeed !== 0) {
          st.p += cfg.autoRotateSpeed;
        }
        st.o += (st.p - st.o) * 0.075;
        if (Math.abs(st.p - st.o) < 5e-4) st.o = st.p;
        gallery.style.transform = `scale(${ringScale.toFixed(4)})`;
      }

      const frameDeltaO = st.o - st.prevO;
      st.prevO = st.o;
      st.T += (frameDeltaO - st.T) * 0.25;

      const skewDeg = clamp(st.T * cfg.velocitySkew, -22, 22);
      const velScale = 1 - Math.min(Math.abs(st.T) * 1.4, 0.14);

      const stepPx = baseCard + cfg.cardGap;
      const totalTrackPx = h * stepPx;
      const tickerStepPx = 15;
      const totalTickerPx = h * tickerStepPx;
      const angleStep = 360 / h;

      for (let s = 0; s < h; s++) {
        const cardEl = cardRefs.current[s];
        const mediaEl = mediaRefs.current[s];
        const tickerEl = tickerItemRefs.current[s];

        const rawOffset = (s - st.o) * stepPx;
        const wrappedOffset =
          rawOffset - totalTrackPx * Math.round(rawOffset / totalTrackPx);

        if (cardEl) {
          cardEl.style.width = `${baseCard}px`;
          cardEl.style.height = `${baseCard}px`;
          cardEl.style.left = '0px';
          cardEl.style.top = `${-baseCard * 0.5}px`;
          cardEl.style.boxShadow = 'none';

          if (mode === 'showcase') {
            let slotDelta = s - st.o;
            slotDelta -= h * Math.round(slotDelta / h);
            const rotY = slotDelta * angleStep;
            const backfaceFix = Math.abs(rotY) > 90 ? ' scaleX(-1)' : '';

            cardEl.style.transform = `rotateY(${rotY.toFixed(2)}deg) translateZ(${baseRadius.toFixed(1)}px) scale(${velScale.toFixed(3)}) skewX(${skewDeg.toFixed(2)}deg)${backfaceFix}`;
            cardEl.style.opacity = '1';
            cardEl.style.zIndex = '';
            if (mediaEl) {
              mediaEl.style.opacity = '1';
              mediaEl.style.transform = '';
            }
          } else if (mode === 'slider') {
            cardEl.style.transform = `translateX(${wrappedOffset.toFixed(1)}px)`;
            cardEl.style.opacity = '1';
            cardEl.style.zIndex = '';
            if (mediaEl) {
              const pxShift = clamp(
                -wrappedOffset * cfg.innerParallax,
                -14,
                14
              );
              mediaEl.style.opacity = '1';
              mediaEl.style.transform = `translateX(${pxShift.toFixed(1)}px)`;
            }
          } else {
            const distCards = Math.abs(wrappedOffset) / stepPx;
            const listAlpha = clamp(
              1 - Math.max(0, distCards - 2.4) * 0.55,
              0.12,
              1
            );
            cardEl.style.transform = `translateY(${wrappedOffset.toFixed(1)}px)`;
            cardEl.style.opacity = listAlpha.toFixed(3);
            cardEl.style.zIndex = String(100 - Math.round(distCards * 10));
            if (mediaEl) {
              const pyShift = clamp(
                -wrappedOffset * cfg.innerParallax,
                -14,
                14
              );
              mediaEl.style.opacity = '1';
              mediaEl.style.transform = `translateY(${pyShift.toFixed(1)}px)`;
            }
          }
        }

        // Position seamless infinite wrap clones (-totalTrackPx and +totalTrackPx) for SLIDER & LIST
        const clonePairs: [
          HTMLDivElement | null,
          HTMLDivElement | null,
          number,
        ][] = [
          [
            cloneLeftRefs.current[s],
            cloneLeftMediaRefs.current[s],
            wrappedOffset - totalTrackPx,
          ],
          [
            cloneRightRefs.current[s],
            cloneRightMediaRefs.current[s],
            wrappedOffset + totalTrackPx,
          ],
        ];
        for (const [cloneEl, cloneMedia, cloneOffset] of clonePairs) {
          if (!cloneEl) continue;
          if (mode === 'showcase' || isSwitchingRef.current) {
            cloneEl.style.display = 'none';
            continue;
          }
          cloneEl.style.display = 'block';
          cloneEl.style.width = `${baseCard}px`;
          cloneEl.style.height = `${baseCard}px`;
          cloneEl.style.top = `${-baseCard * 0.5}px`;
          if (mode === 'slider') {
            cloneEl.style.transform = `translateX(${cloneOffset.toFixed(1)}px)`;
            cloneEl.style.opacity = '1';
            cloneEl.style.zIndex = '';
            if (cloneMedia) {
              const pxShift = clamp(
                -cloneOffset * cfg.innerParallax,
                -14,
                14
              );
              cloneMedia.style.transform = `translateX(${pxShift.toFixed(1)}px)`;
            }
          } else {
            const distCards = Math.abs(cloneOffset) / stepPx;
            const listAlpha = clamp(
              1 - Math.max(0, distCards - 2.4) * 0.55,
              0.12,
              1
            );
            cloneEl.style.transform = `translateY(${cloneOffset.toFixed(1)}px)`;
            cloneEl.style.opacity = listAlpha.toFixed(3);
            cloneEl.style.zIndex = String(100 - Math.round(distCards * 10));
            if (cloneMedia) {
              const pyShift = clamp(
                -cloneOffset * cfg.innerParallax,
                -14,
                14
              );
              cloneMedia.style.transform = `translateY(${pyShift.toFixed(1)}px)`;
            }
          }
        }

        if (tickerEl) {
          const rawTicker = (s - st.o) * tickerStepPx;
          const wrappedTicker =
            rawTicker - totalTickerPx * Math.round(rawTicker / totalTickerPx);
          tickerEl.style.transform = `translateY(${wrappedTicker.toFixed(1)}px)`;
          const absT = Math.abs(wrappedTicker);
          const centerPeak = clamp(1 - absT / (tickerStepPx * 0.5), 0, 1);
          const edgeFade = clamp(
            (totalTickerPx * 0.5 - absT) / (tickerStepPx * 0.5),
            0,
            1
          );
          tickerEl.style.opacity = (
            (0.32 + 0.68 * centerPeak) *
            edgeFade
          ).toFixed(3);
        }
      }

      const currentActive = modPositive(Math.round(st.o), h);
      if (currentActive !== st.lastActiveIdx) {
        st.lastActiveIdx = currentActive;
        setActiveIndex(currentActive);
      }

      const centerHovered = hoveredCardRef.current === currentActive;
      if (centerHovered !== st.lastCenterHover) {
        st.lastCenterHover = centerHovered;
        setIsCenterHover(centerHovered);
      }
    };

    const scheduleSliderSnap = (delay = 140) => {
      if (wheelSnapTimer) clearTimeout(wheelSnapTimer);
      wheelSnapTimer = setTimeout(() => {
        physicsRef.current.p = Math.round(physicsRef.current.p);
      }, delay);
    };

    const onWheel = (e: WheelEvent) => {
      if (physicsRef.current.inIntro) return;
      e.preventDefault();
      const st = physicsRef.current;
      st.yTarget = null;
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

      if (viewModeRef.current === 'showcase') {
        st.f += delta * 0.00028;
      } else {
        st.p += delta * 0.0016;
        scheduleSliderSnap(140);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (physicsRef.current.inIntro) return;
      if ((e.target as HTMLElement | null)?.closest('button, [data-no-drag]')) {
        return;
      }
      isDragging = true;
      pointerMoved = false;
      setIsDraggingState(true);
      physicsRef.current.yTarget = null;
      physicsRef.current.f = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartO =
        viewModeRef.current === 'showcase'
          ? physicsRef.current.o
          : physicsRef.current.p;
      dragStartTiltX = physicsRef.current.tiltX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (!pointerMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        pointerMoved = true;
      }

      const st = physicsRef.current;
      const stepPx = configRef.current.cardSize + configRef.current.cardGap;

      if (viewModeRef.current === 'showcase') {
        const nextO = dragStartO - dx / stepPx;
        st.f = nextO - st.o;
        st.o = nextO;
        st.tiltX = clamp(dragStartTiltX + dy * 0.18, -14, 14);
      } else if (viewModeRef.current === 'slider') {
        st.p = dragStartO - dx / stepPx;
      } else {
        st.p = dragStartO - dy / stepPx;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      setIsDraggingState(false);

      if (!pointerMoved) {
        const cardAnchor = (e.target as HTMLElement | null)?.closest(
          '[data-card-index]'
        ) as HTMLElement | null;
        if (cardAnchor) {
          const idx = Number(cardAnchor.dataset.cardIndex);
          const h = Math.max(1, itemsRef.current.length);
          const currentCenter = modPositive(
            Math.round(physicsRef.current.o),
            h
          );
          if (idx === currentCenter) {
            const selected = itemsRef.current[idx] ?? null;
            openProject(selected);
          } else {
            stepToCard(idx);
          }
        }
      } else if (viewModeRef.current !== 'showcase') {
        physicsRef.current.p = Math.round(physicsRef.current.p);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (physicsRef.current.inIntro) return;
      const st = physicsRef.current;
      if (e.key === 'Escape' && inspectedItem) {
        openProject(null);
        return;
      }
      if (viewModeRef.current === 'showcase') {
        const base = st.yTarget === null ? Math.round(st.o) : st.yTarget;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          st.yTarget = base + 1;
          st.f = 0;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          st.yTarget = base - 1;
          st.f = 0;
        }
      } else {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          st.p = Math.round(st.p + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          st.p = Math.round(st.p - 1);
        }
      }
    };

    const handleResize = () => {
      stageRect = stage.getBoundingClientRect();
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(stage);

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (wheelSnapTimer) clearTimeout(wheelSnapTimer);
      ro.disconnect();
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, replayKey, localReplayCount]);

  const { theme, cardSize } = config;
  const activeItem = items[activeIndex] ?? items[0];

  const handleCardAction = (idx: number) => {
    const h = Math.max(1, items.length);
    const currentCenter = modPositive(Math.round(physicsRef.current.o), h);
    if (idx === currentCenter) {
      const selected = items[idx] ?? null;
      openProject(selected);
    } else {
      const st = physicsRef.current;
      if (viewModeRef.current !== 'showcase') {
        let delta = modPositive(idx - st.p, h);
        if (delta > h / 2) delta -= h;
        st.p = st.p + delta;
      } else {
        const base = st.yTarget === null ? Math.round(st.o) : st.yTarget;
        let delta = modPositive(idx - base, h);
        if (delta > h / 2) delta -= h;
        st.yTarget = base + delta;
        st.f = 0;
      }
    }
  };

  return (
    <section
      ref={stageRef}
      aria-label="3D Ring Unfold Showcase, List, and Slider"
      className={`relative z-30 h-[calc(100vh-220px)] min-h-[460px] max-h-[680px] w-full overflow-hidden select-none ${
        viewMode === 'showcase'
          ? isDraggingState
            ? 'cursor-grabbing touch-none'
            : 'cursor-grab touch-none'
          : ''
      } ${className}`}
      style={{
        backgroundColor:
          theme.id === 'gallery-light' ? 'transparent' : theme.background,
        color: theme.ink,
      }}
    >
      {/* Centered View Mode Switcher (Reveals after Small-to-Full Intro) */}
      <nav
        data-no-drag
        aria-label="Gallery view modes"
        className="pointer-events-auto absolute top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-6 font-mono text-[11px] uppercase tracking-[0.12em]"
      >
        {(
          [
            { id: 'showcase', label: 'SHOWCASE' },
            { id: 'list', label: 'LIST' },
            { id: 'slider', label: 'SLIDER' },
          ] as { id: RingViewMode; label: string }[]
        ).map((tab, i) => {
          const active = viewMode === tab.id;
          return (
            <span key={tab.id} className="inline-block overflow-hidden">
              <button
                type="button"
                onClick={() => triggerModeSwitch(tab.id)}
                className="cursor-pointer border-0 bg-transparent p-0 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-250"
                style={{
                  color: active ? theme.ink : theme.faint,
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  transitionDelay: `${i * 50}ms`,
                  transform: introComplete
                    ? 'translateY(0)'
                    : 'translateY(115%)',
                }}
              >
                {tab.label}
              </button>
            </span>
          );
        })}
      </nav>

      {/* Right-Edge Preload Percentage Counter (0% -> 100% during Small-to-Full Intro) */}
      <div
        ref={pctRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-6 z-40 -translate-y-1/2 font-mono text-[11px] font-normal tabular-nums transition-opacity duration-400"
        style={{ color: theme.ink }}
      >
        0%
      </div>

      {/* Left Vertical Synchronized Project Ticker (Visible in LIST mode) */}
      <ul
        data-no-drag
        className={`absolute top-1/2 left-6 z-20 m-0 h-0 w-[260px] list-none p-0 font-mono transition-opacity duration-600 ${
          viewMode === 'list' && introComplete
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        {items.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <li
              key={item.id}
              ref={(el) => {
                tickerItemRefs.current[idx] = el;
              }}
              onClick={() => handleCardAction(idx)}
              className="absolute top-[-7.5px] left-0 h-[15px] max-w-[240px] cursor-pointer overflow-hidden text-[11px] leading-[15px] text-ellipsis whitespace-nowrap uppercase will-change-[transform,opacity]"
              style={{
                color: theme.ink,
                fontWeight: isCurrent ? 600 : 400,
              }}
            >
              <span
                className="block truncate transition-transform duration-700"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  transform:
                    viewMode === 'list' ? 'translateY(0)' : 'translateY(105%)',
                }}
              >
                {item.title}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Horizontal 3-Column Metadata Row (Visible in LIST mode) */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden -translate-y-1/2 font-mono transition-opacity duration-600 lg:block ${
          viewMode === 'list' && introComplete ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="absolute left-[310px] h-[14px] overflow-hidden text-[11px] leading-[14px] uppercase"
          style={{ color: theme.muted }}
        >
          <span
            className="inline-block transition-transform duration-600"
            style={{
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transitionDelay: '20ms',
              transform:
                viewMode === 'list' ? 'translateY(0)' : 'translateY(110%)',
            }}
          >
            {activeItem?.category}
          </span>
        </div>

        <div
          className="absolute right-[110px] h-[14px] overflow-hidden text-[11px] leading-[14px] uppercase"
          style={{ color: theme.muted }}
        >
          <span
            className="inline-block transition-transform duration-600"
            style={{
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transitionDelay: '100ms',
              transform:
                viewMode === 'list' ? 'translateY(0)' : 'translateY(110%)',
            }}
          >
            {activeItem?.service}
          </span>
        </div>

        <div
          className="absolute right-6 h-[14px] overflow-hidden text-right text-[11px] leading-[14px] uppercase"
          style={{ color: theme.ink }}
        >
          <span
            className="inline-block transition-transform duration-600"
            style={{
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transitionDelay: '180ms',
              transform:
                viewMode === 'list' ? 'translateY(0)' : 'translateY(110%)',
            }}
          >
            {activeItem?.index}
          </span>
        </div>
      </div>

      {/* Active Slide Header Bar (Visible in SLIDER mode above the center square card) */}
      <div
        className={`pointer-events-none absolute z-20 flex justify-between gap-4 font-mono text-[11px] uppercase transition-opacity duration-600 ${
          viewMode === 'slider' && introComplete ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: `${cardSize}px`,
          left: `calc(50% - ${cardSize * 0.5}px)`,
          top: `calc(50% - ${cardSize * 0.5 + 20}px)`,
          color: theme.ink,
        }}
      >
        <span className="shrink-0">{activeItem?.index}</span>
        <span className="truncate">{activeItem?.title}</span>
      </div>

      {/* 3D Perspective Gallery Frame (perspective: 1600px, preserve-3d) */}
      <div
        ref={galleryFrameRef}
        className="gallery-frame absolute top-1/2 z-10 h-0"
        style={{
          width: `${cardSize}px`,
          left: `calc(50% - ${cardSize * 0.5}px)`,
          perspective: '1600px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        <div
          ref={galleryRef}
          className="gallery absolute top-0 left-0 will-change-transform"
          style={{
            width: `${cardSize}px`,
            transformStyle:
              viewMode === 'showcase' || isSwitching || !introComplete
                ? 'preserve-3d'
                : 'flat',
            transition: isSwitching
              ? 'transform 0.9s cubic-bezier(0.45, 0, 0.15, 1), opacity 0.9s ease'
              : 'none',
          }}
        >
          {items.map((item, idx) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-card-index={idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={(e) => e.preventDefault()}
              onMouseEnter={() => {
                hoveredCardRef.current = idx;
                if (idx === physicsRef.current.lastActiveIdx) {
                  setIsCenterHover(true);
                }
              }}
              onMouseLeave={() => {
                if (hoveredCardRef.current === idx) {
                  hoveredCardRef.current = -1;
                  setIsCenterHover(false);
                }
              }}
              draggable={false}
              className="case absolute left-0 block overflow-hidden"
              style={{
                width: `${cardSize}px`,
                height: `${cardSize}px`,
                top: `${-cardSize * 0.5}px`,
                backgroundColor: theme.cardBg,
                transformOrigin: '50% 50%',
                backfaceVisibility: 'visible',
                transition: isSwitching
                  ? 'transform 0.9s cubic-bezier(0.45, 0, 0.15, 1), opacity 0.9s ease'
                  : 'none',
              }}
            >
              {/* Tiny 8x8px ink fill bar during the initial preload phase */}
              {idx === 2 && !introComplete && (
                <span
                  ref={centerFillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 block"
                  style={{
                    height: '0%',
                    backgroundColor: theme.ink,
                  }}
                />
              )}
              <div
                role="img"
                aria-label={item.title}
                ref={(el) => {
                  mediaRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute bg-cover bg-center"
                style={{
                  backgroundImage: `url("${item.imageUrl}")`,
                  width: viewMode === 'slider' ? '108%' : '100%',
                  left: viewMode === 'slider' ? '-4%' : '0%',
                  height: viewMode === 'list' ? '108%' : '100%',
                  top: viewMode === 'list' ? '-4%' : '0%',
                }}
              />
            </a>
          ))}

          {/* Seamless infinite wrap clones (-totalTrackPx & +totalTrackPx) for SLIDER & LIST */}
          {items.map((item, idx) => (
            <React.Fragment key={`${item.id}-clones`}>
              <div
                aria-hidden="true"
                data-card-index={idx}
                ref={(el) => {
                  cloneLeftRefs.current[idx] = el;
                }}
                className="pointer-events-auto absolute left-0 hidden overflow-hidden"
                style={{
                  width: `${cardSize}px`,
                  height: `${cardSize}px`,
                  top: `${-cardSize * 0.5}px`,
                  backgroundColor: theme.cardBg,
                }}
              >
                <div
                  ref={(el) => {
                    cloneLeftMediaRefs.current[idx] = el;
                  }}
                  className="pointer-events-none absolute bg-cover bg-center"
                  style={{
                    backgroundImage: `url("${item.imageUrl}")`,
                    width: viewMode === 'slider' ? '108%' : '100%',
                    left: viewMode === 'slider' ? '-4%' : '0%',
                    height: viewMode === 'list' ? '108%' : '100%',
                    top: viewMode === 'list' ? '-4%' : '0%',
                  }}
                />
              </div>
              <div
                aria-hidden="true"
                data-card-index={idx}
                ref={(el) => {
                  cloneRightRefs.current[idx] = el;
                }}
                className="pointer-events-auto absolute left-0 hidden overflow-hidden"
                style={{
                  width: `${cardSize}px`,
                  height: `${cardSize}px`,
                  top: `${-cardSize * 0.5}px`,
                  backgroundColor: theme.cardBg,
                }}
              >
                <div
                  ref={(el) => {
                    cloneRightMediaRefs.current[idx] = el;
                  }}
                  className="pointer-events-none absolute bg-cover bg-center"
                  style={{
                    backgroundImage: `url("${item.imageUrl}")`,
                    width: viewMode === 'slider' ? '108%' : '100%',
                    left: viewMode === 'slider' ? '-4%' : '0%',
                    height: viewMode === 'list' ? '108%' : '100%',
                    top: viewMode === 'list' ? '-4%' : '0%',
                  }}
                />
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Center 8x8px Difference-Blend Hover Reticle ("OPEN PROJECT") */}
        {introComplete && (
          <button
            type="button"
            aria-label="Open project"
            onClick={() => handleCardAction(activeIndex)}
            className="pointer-events-none absolute z-20 h-2 w-2 border-0 bg-transparent p-0"
            style={{
              left: `${cardSize * 0.5 - 4}px`,
              top: '-4px',
              mixBlendMode: 'difference',
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 block border-[0.5px] border-white transition-transform duration-350 ease-out"
              style={{
                transform: isCenterHover
                  ? 'rotate(180deg) scale(1.6)'
                  : 'rotate(0deg) scale(1)',
              }}
            />
            <span
              aria-hidden="true"
              className="inset-0 m-auto block h-[3px] w-[3px] bg-white transition-all duration-350 ease-out"
              style={{
                position: 'absolute',
                opacity: isCenterHover ? 1 : 0,
                transform: isCenterHover ? 'scale(1.6)' : 'scale(1)',
              }}
            />
            <span
              className="absolute top-[-2px] left-4 font-mono text-[10px] whitespace-nowrap text-white uppercase transition-all duration-250 ease-out"
              style={{
                opacity: isCenterHover ? 1 : 0,
                transform: isCenterHover ? 'translateX(0)' : 'translateX(-4px)',
              }}
            >
              OPEN PROJECT
            </span>
          </button>
        )}
      </div>

      {/* Inspected Case Study Overlay (smooth scale-up + backdrop fade) */}
      {inspectedItem && (
        <div
          data-no-drag
          className="absolute inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm transition-opacity duration-350"
          style={{
            backgroundColor: 'rgba(14, 14, 15, 0.5)',
            opacity: isProjectOpen ? 1 : 0,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onClick={() => openProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-md flex-col gap-4 border p-5 font-mono transition-all duration-450"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.border,
              color: theme.ink,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              opacity: isProjectOpen ? 1 : 0,
              transform: isProjectOpen
                ? 'scale(1) translateY(0px)'
                : 'scale(0.58) translateY(14px)',
            }}
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
              <span>
                {inspectedItem.index} · {inspectedItem.category}
              </span>
              <button
                type="button"
                onClick={() => openProject(null)}
                className="cursor-pointer border-0 bg-transparent p-0 text-[10px] uppercase underline underline-offset-4"
                style={{ color: theme.ink }}
              >
                [ CLOSE · ESC ]
              </button>
            </div>
            <div
              role="img"
              aria-label={inspectedItem.title}
              className="aspect-square w-full overflow-hidden bg-cover bg-center"
              style={{
                backgroundImage: `url("${inspectedItem.imageUrl}")`,
              }}
            />
            <div className="flex items-baseline justify-between gap-4 text-[11px] uppercase">
              <span className="truncate font-medium">
                {inspectedItem.title}
              </span>
              <span className="shrink-0" style={{ color: theme.muted }}>
                {inspectedItem.service}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Readout & Quick Controls */}
      <footer
        data-no-drag
        className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex items-center justify-between px-6 font-mono text-[10px] tracking-[0.14em] uppercase"
      >
        <button
          type="button"
          onClick={() => setLocalReplayCount((c) => c + 1)}
          className="pointer-events-auto cursor-pointer border px-2.5 py-1.5 text-[10px] uppercase transition-colors hover:opacity-80"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.panelBg,
            color: theme.ink,
          }}
        >
          Replay Intro
        </button>

        <div
          className="hidden items-center gap-3 sm:flex"
          style={{ color: theme.muted }}
        >
          <span>
            {activeItem?.index} · {activeItem?.title}
          </span>
          <span>—</span>
          <span>SCROLL OR DRAG TO ORBIT</span>
        </div>
      </footer>
    </section>
  );
}
