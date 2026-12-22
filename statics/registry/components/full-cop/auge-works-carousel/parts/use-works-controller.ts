import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { scrambleTextElement } from './text-animations';
import type { AugeWorkItem } from './types';
import {
  AugeWorksWebglSurface,
  type SurfaceImageSource,
  type SurfacePlaneDraw,
  type SurfaceSolidDraw,
  type SurfaceTextDraw,
} from './webgl-surface';

export const WORKS_GROUPS_PER_SIDE = 1;
export const WORKS_STRIP_GROUPS = 2 * WORKS_GROUPS_PER_SIDE + 1; // 3 wrapped groups
export const HERO_SLOT_COUNT = 2;

const DIST_FALLOFF = [0.35, 0.15, 0.06, 0.02, 0];
const DESKTOP_REF_WIDTH = 1920;

const COLOR_LIGHT: [number, number, number, number] = [0.961, 0.949, 0.922, 1]; // #f5f2eb
const COLOR_DARK: [number, number, number, number] = [0.078, 0.078, 0.078, 1]; // #141414

interface WorksLayout {
  isMobile: boolean;
  mediaLeft: number;
  mediaWidth: number;
  mediaHeight: number;
  centerX: number;
  thumbFarLeft: number;
  thumbFarWidth: number;
  thumbCenterLeft: number;
  thumbCenterWidth: number;
  indexCenterRight: number;
  titleCenterLeft: number;
  titleNearLeft: number;
}

function getFalloffValue(index: number, base: number): number {
  if (index <= 0) return base;
  return DIST_FALLOFF[Math.min(index - 1, DIST_FALLOFF.length - 1)] ?? 0;
}

function interpolateFalloff(distance: number, base: number): number {
  const d = Math.max(0, distance);
  const fl = Math.floor(d);
  const v0 = getFalloffValue(fl, base);
  const v1 = getFalloffValue(fl + 1, base);
  return v0 + (v1 - v0) * (d - fl);
}

function computeWorksLayout(width: number, height: number, isDesktop: boolean): WorksLayout {
  if (!isDesktop) {
    const gutter = Math.max(16, width * 0.045);
    return {
      isMobile: true,
      mediaLeft: 0,
      mediaWidth: width,
      mediaHeight: height,
      centerX: width / 2,
      thumbFarLeft: 0,
      thumbFarWidth: 0,
      thumbCenterLeft: 0,
      thumbCenterWidth: 0,
      indexCenterRight: gutter,
      titleCenterLeft: width - gutter,
      titleNearLeft: width,
    };
  }

  const scale = width / DESKTOP_REF_WIDTH;
  const labelGap = 60 * scale;
  const gutter = Math.max(24, width * 0.0208);
  const gap = Math.max(12, width * 0.0104);
  const colWidth = (width - 2 * gutter - 11 * gap) / 12;
  const mediaWidth = Math.round(5 * colWidth + 4 * gap);
  const mediaLeft = Math.round((width - mediaWidth) / 2);
  const mediaHeight = Math.round(mediaWidth / 1.6);
  const thumbCenterLeft = -colWidth - 20;

  return {
    isMobile: false,
    mediaLeft,
    mediaWidth,
    mediaHeight,
    centerX: width / 2,
    thumbFarLeft: gutter,
    thumbFarWidth: colWidth * 0.9,
    thumbCenterLeft,
    thumbCenterWidth: colWidth,
    indexCenterRight: mediaLeft - labelGap,
    titleCenterLeft: mediaLeft + mediaWidth + labelGap,
    titleNearLeft: mediaLeft + mediaWidth,
  };
}

function createWheelGesture(smoothing = 0.5) {
  let lastTime = -Infinity;
  let lastDir = 0;
  let velocity = 0;
  let stepCount = 0;
  let pendingCorrection = 0;

  return {
    read(e: WheelEvent, rowStep: number) {
      const raw =
        e.deltaMode === 1
          ? 22 * e.deltaY
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      if (raw === 0) return { delta: 0, startsGesture: false };

      const now = performance.now();
      const dir = raw > 0 ? 1 : -1;
      const dt = now - lastTime;
      const startsGesture = dir !== lastDir || dt > 500;
      let correction = 0;

      if (pendingCorrection !== 0) {
        if (!startsGesture && dt < 50) {
          correction = -pendingCorrection;
          stepCount -= 1;
        }
        pendingCorrection = 0;
      }

      if (startsGesture) {
        lastDir = dir;
        velocity = 0;
        stepCount = 0;
      }

      const isDiscreteStep = (e.deltaMode !== 0 || Math.abs(raw) >= 40) && (startsGesture || dt >= 50);
      const delta = isDiscreteStep ? rowStep * dir : raw;

      if (isDiscreteStep) {
        stepCount += 1;
        if (startsGesture && e.deltaMode === 0) {
          pendingCorrection = delta - raw;
        }
      }

      if (!startsGesture && dt > 0) {
        velocity = velocity * (1 - smoothing) + (delta / dt) * smoothing;
      }

      lastTime = now;
      return { delta: delta + correction, startsGesture };
    },
    releaseVelocity() {
      return stepCount > 0 ? velocity : 0;
    },
    reset() {
      lastTime = -Infinity;
      lastDir = 0;
      velocity = 0;
      stepCount = 0;
      pendingCorrection = 0;
    },
  };
}

export interface UseWorksControllerOptions {
  items: AugeWorkItem[];
  autoAdvance: boolean;
  hoverDistortion: boolean;
  curtainWipe: boolean;
  onProjectClick?: (item: AugeWorkItem, index: number) => void;
}

export function useWorksController({
  items,
  autoAdvance,
  hoverDistortion,
  curtainWipe,
  onProjectClick,
}: UseWorksControllerOptions) {
  const [webglReady, setWebglReady] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curtainDarkRef = useRef<HTMLDivElement | null>(null);
  const curtainLightRef = useRef<HTMLDivElement | null>(null);

  // 2-slot center hero media refs
  const heroSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroCounterScaleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroZoomWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroCoverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroImageRefs = useRef<(HTMLImageElement | null)[]>([]);

  // Row refs (WORKS_STRIP_GROUPS * items.length)
  const rowHitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowThumbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowThumbImageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const rowIndexRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowTitleWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowTitleLineRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const rowCategoryWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowCategoryTextRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const hoverDistortionRef = useRef(hoverDistortion);
  const curtainWipeRef = useRef(curtainWipe);
  const onProjectClickRef = useRef(onProjectClick);

  useEffect(() => {
    hoverDistortionRef.current = hoverDistortion;
    curtainWipeRef.current = curtainWipe;
    onProjectClickRef.current = onProjectClick;
  }, [hoverDistortion, curtainWipe, onProjectClick]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const count = items.length;
    if (!stage || !canvas || count === 0) return;

    const stageEl = stage;
    const canvasEl = canvas;

    const totalRows = WORKS_STRIP_GROUPS * count;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopQuery = window.matchMedia('(min-width: 1024px)');

    const surface = new AugeWorksWebglSurface();
    const hasWebgl = !prefersReducedMotion && surface.init(canvas);
    setWebglReady(hasWebgl);

    let isDesktop = desktopQuery.matches;
    let stageW = stage.clientWidth;
    let stageH = stage.clientHeight;
    let rowStep = stageH / 2 / 6;
    let cycleHeight = count * rowStep;
    let layout = computeWorksLayout(stageW, stageH, isDesktop);

    let scrollPos = 0;
    let targetPos = 0;
    let springVel = 0;
    let springActive = false;
    let releaseReady = false;
    let wheelIdleTimer: ReturnType<typeof setTimeout> | undefined;
    let autoTimer: ReturnType<typeof setTimeout> | undefined;

    let velocityY = 0;
    let prevScrollPos = 0;
    let prevTickTime = gsap.ticker.time;

    let pointerX = stageW / 2;
    let pointerY = stageH / 2;
    let smoothPointerX = stageW / 2;
    let smoothPointerY = stageH / 2;

    let pulseX = stageW / 2;
    let pulseY = stageH / 2;
    let pulseRadius = 0;
    let pulseAmplitude = 0;
    let pulseTween: gsap.core.Tween | null = null;

    let settleTween: gsap.core.Tween | null = null;
    let activeDisplayIndex: number | null = null;
    let entryReady = false;
    let entrySweepDone = false;
    let initializedScroll = false;
    let lastDirection = 1;
    let lastHeroFraction = 0;
    let lastScrollStart = 0;
    let hoveringHero = false;
    let hoveredRowIndex: number | null = null;

    let heroHoverZoom = 1;
    let heroHoverTween: gsap.core.Tween | null = null;
    const heroStates = Array.from({ length: HERO_SLOT_COUNT }, () => ({
      progress: 0,
      cover: 0,
      zIndex: 1,
      itemIdx: 0,
    }));

    let titleBaseFontSize = layout.isMobile ? 30 : 60;
    let titleActiveFontSize = layout.isMobile ? 20 : 40;
    let titleHeights: number[] = [];
    let titleWidths: number[] = [];
    let indexWidths: number[] = [];
    let cachedIndexFont = '400 12px monospace';
    let cachedTitleFontFamily = 'sans-serif';
    let cachedCatFont = '400 12px monospace';

    let sceneDirty = true;
    let textsDirty = true;
    let lastRenderedScroll = NaN;
    let lastRenderedPointerX = NaN;
    let lastRenderedPointerY = NaN;

    const activeScrambles = new Map<HTMLElement, () => void>();
    const wheelGesture = createWheelGesture(0.5);

    // Preload full-resolution offscreen images (rasterizing SVGs to 1600x1000 canvas for crisp WebGL textures)
    const loadedTextureMap = new Map<
      string,
      { source: SurfaceImageSource; width: number; height: number }
    >();
    for (const item of items) {
      if (loadedTextureMap.has(item.imageUrl)) continue;
      const url = item.imageUrl;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (url.startsWith('data:image/svg+xml')) {
          const off = document.createElement('canvas');
          off.width = 1600;
          off.height = 1000;
          const ctx = off.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 1600, 1000);
            loadedTextureMap.set(url, { source: off, width: 1600, height: 1000 });
          } else {
            loadedTextureMap.set(url, { source: img, width: img.naturalWidth || 1600, height: img.naturalHeight || 1000 });
          }
        } else {
          loadedTextureMap.set(url, {
            source: img,
            width: img.naturalWidth || 1600,
            height: img.naturalHeight || 1000,
          });
        }
        sceneDirty = true;
      };
      img.src = url;
    }

    function triggerScramble(el: HTMLElement | null, text: string, duration = 0.36, delay = 0) {
      if (!el || prefersReducedMotion) {
        if (el) el.textContent = text;
        return;
      }
      activeScrambles.get(el)?.();
      const cancel = scrambleTextElement(el, text, duration, delay);
      activeScrambles.set(el, cancel);
    }

    function clearScramble(el: HTMLElement | null, restoreText?: string) {
      if (!el) return;
      activeScrambles.get(el)?.();
      activeScrambles.delete(el);
      if (restoreText !== undefined) el.textContent = restoreText;
    }

    function setHeroSlot(slot: number, progress: number, cover: number, zIndex: number, itemIdx: number) {
      heroStates[slot] = { progress, cover, zIndex, itemIdx };
      const el = heroSlotRefs.current[slot];
      if (!el) return;

      gsap.set(el, {
        scaleY: progress,
        transformOrigin: 'bottom',
        autoAlpha: progress > 0 ? 1 : 0,
        zIndex,
      });

      const counterWrap = heroCounterScaleRefs.current[slot];
      if (counterWrap) {
        gsap.set(counterWrap, {
          scaleY: 1 / Math.max(progress, 0.001),
          transformOrigin: 'bottom',
        });
      }

      const zoomWrap = heroZoomWrapRefs.current[slot];
      if (zoomWrap) {
        const coverScale = 1.2 + (1 - 1.2) * cover;
        gsap.set(zoomWrap, { scale: coverScale * (slot === getActiveHeroSlot() ? heroHoverZoom : 1) });
      }

      const coverEl = heroCoverRefs.current[slot];
      if (coverEl) {
        gsap.set(coverEl, { autoAlpha: 0.3 * cover });
      }

      const imgEl = heroImageRefs.current[slot];
      const item = items[itemIdx];
      if (imgEl && item && imgEl.src !== item.imageUrl) {
        imgEl.src = item.imageUrl;
        imgEl.alt = item.imageAlt ?? item.titleLines.join(' ');
      }
    }

    function getActiveHeroSlot() {
      if (rowStep <= 0) return 0;
      return (((Math.round(scrollPos / rowStep) % HERO_SLOT_COUNT) + HERO_SLOT_COUNT) % HERO_SLOT_COUNT);
    }

    function updateHeroSlots() {
      if (rowStep <= 0) return;
      const t = scrollPos / rowStep;
      const rounded = Math.round(t);
      const snapped = Math.abs(t - rounded) < 1e-6 ? rounded : t;
      const baseIndex = Math.floor(snapped);
      const frac = gsap.utils.clamp(0, 1, snapped - baseIndex);

      const prevFloor = Math.floor(lastHeroFraction);
      const delta = snapped - lastHeroFraction;
      if (delta !== 0 && (baseIndex !== prevFloor || lastHeroFraction === prevFloor)) {
        lastDirection = delta > 0 ? 1 : -1;
      }
      lastHeroFraction = snapped;

      const coverSlot = frac === 0 || prefersReducedMotion ? -1 : lastDirection > 0 ? 1 : 0;
      const coverAmt = lastDirection > 0 ? frac : 1 - frac;

      for (let i = 0; i < HERO_SLOT_COUNT; i++) {
        const idx = baseIndex + 1 - i;
        const slot = ((idx % HERO_SLOT_COUNT) + HERO_SLOT_COUNT) % HERO_SLOT_COUNT;
        const itemIdx = ((idx % count) + count) % count;
        const progress = gsap.utils.clamp(0, 1, snapped - idx + 1);
        setHeroSlot(slot, progress, i === coverSlot ? coverAmt : 0, HERO_SLOT_COUNT - i, itemIdx);
      }
    }

    function hideCategory(rowIdx: number) {
      const wrap = rowCategoryWrapRefs.current[rowIdx];
      const textEl = rowCategoryTextRefs.current[rowIdx];
      if (wrap) gsap.set(wrap, { autoAlpha: 0 });
      if (textEl) {
        clearScramble(textEl, items[rowIdx % count]?.category ?? '');
        gsap.killTweensOf(textEl);
        gsap.set(textEl, { yPercent: 115 });
      }
    }

    function revealActiveCategory() {
      if (activeDisplayIndex === null) return;
      const wrap = rowCategoryWrapRefs.current[activeDisplayIndex];
      const textEl = rowCategoryTextRefs.current[activeDisplayIndex];
      const category = items[activeDisplayIndex % count]?.category ?? '';
      if (!wrap || !textEl) return;

      gsap.killTweensOf(textEl);
      gsap.set(wrap, { autoAlpha: 1 });
      if (prefersReducedMotion) {
        textEl.textContent = category;
        gsap.set(textEl, { yPercent: 0 });
        return;
      }
      gsap.set(textEl, { yPercent: 115 });
      gsap.to(textEl, {
        yPercent: 0,
        duration: 0.55,
        ease: 'expo.out',
        onUpdate: () => {
          sceneDirty = true;
          textsDirty = true;
        },
      });
      triggerScramble(textEl, category, 0.45, 0.04);
    }

    function computeAutoAdvanceAllowed() {
      return (
        autoAdvance &&
        entryReady &&
        rowStep > 0 &&
        !hoveringHero &&
        !isDragging &&
        !springActive &&
        !prefersReducedMotion
      );
    }

    function clearAutoAdvance() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = undefined;
      }
    }

    function scheduleAutoAdvance() {
      clearAutoAdvance();
      if (!computeAutoAdvanceAllowed()) return;
      autoTimer = setTimeout(() => {
        autoTimer = undefined;
        if (!computeAutoAdvanceAllowed()) return;
        animateScrollTo(scrollPos + autoDirection * rowStep, {
          duration: 1.3,
          ease: 'expo.out',
        });
      }, 5000);
    }

    let autoDirection = 1;
    function updateDirection(target: number) {
      const diff = target - lastScrollStart;
      if (Math.abs(diff) > 6) autoDirection = Math.sign(diff);
    }

    let isDragging = false;

    function animateScrollTo(
      target: number,
      opts: { duration: number; ease?: string; onUpdate?: () => void; onComplete?: () => void }
    ) {
      if (prefersReducedMotion) {
        scrollPos = target;
        sceneDirty = true;
        textsDirty = true;
        renderFrame();
        opts.onComplete?.();
        revealActiveCategory();
        return;
      }
      settleTween?.kill();
      const proxy = { value: scrollPos };
      settleTween = gsap.to(proxy, {
        value: target,
        duration: opts.duration,
        ease: opts.ease ?? 'expo.out',
        onUpdate: () => {
          scrollPos = proxy.value;
          sceneDirty = true;
          textsDirty = true;
          opts.onUpdate?.();
        },
        onComplete: () => {
          scrollPos = target;
          sceneDirty = true;
          textsDirty = true;
          renderFrame();
          opts.onComplete?.();
          revealActiveCategory();
          scheduleAutoAdvance();
        },
      });
    }

    function computeSnapOffset(velPxPerMs: number) {
      if (rowStep === 0) return 0;
      const maxJump = 4 * rowStep;
      return Math.abs(velPxPerMs) > 0.05
        ? gsap.utils.clamp(-maxJump, maxJump, 260 * velPxPerMs)
        : 0;
    }

    function snapWithVelocity(velPxPerMs = 0) {
      if (rowStep === 0) return;
      const target = Math.round((scrollPos + computeSnapOffset(velPxPerMs)) / rowStep) * rowStep;
      updateDirection(target);
      const steps = Math.abs(target - scrollPos) / rowStep;
      animateScrollTo(target, {
        duration: gsap.utils.clamp(0.9, 1.8, 0.9 + 0.36 * steps),
        ease: 'expo.out',
      });
    }

    function triggerSurfacePulse(cx: number, cy: number) {
      if (!hasWebgl) return;
      pulseX = cx;
      pulseY = cy;
      pulseTween?.kill();
      const maxR = Math.hypot(stageW, stageH) * 0.72;
      const state = { r: 10, amp: 28 };
      pulseTween = gsap.to(state, {
        r: maxR,
        amp: 0,
        duration: 0.78,
        ease: 'expo.out',
        onUpdate: () => {
          pulseRadius = state.r;
          pulseAmplitude = state.amp;
          sceneDirty = true;
        },
        onComplete: () => {
          pulseAmplitude = 0;
          sceneDirty = true;
        },
      });
    }

    function measureAndLayout() {
      isDesktop = desktopQuery.matches;
      stageW = stageEl.clientWidth;
      stageH = stageEl.clientHeight;
      rowStep = stageH / 2 / 6;
      cycleHeight = count * rowStep;

      if (rowStep > 0) {
        if (initializedScroll) {
          scrollPos = Math.round(scrollPos / rowStep) * rowStep;
        } else {
          initializedScroll = true;
          scrollPos = prefersReducedMotion ? 0 : -Math.round(10) * rowStep;
        }
      }

      layout = computeWorksLayout(stageW, stageH, isDesktop);
      const scale = stageW / DESKTOP_REF_WIDTH;
      titleBaseFontSize = layout.isMobile ? 30 : Math.max(30, 60 * scale);
      titleActiveFontSize = layout.isMobile ? 20 : Math.max(20, 40 * scale);

      const heroY = Math.round(stageH / 2 - layout.mediaHeight / 2);
      for (const el of heroSlotRefs.current) {
        if (el) {
          gsap.set(el, {
            x: layout.mediaLeft,
            y: heroY,
            width: layout.mediaWidth,
            height: layout.mediaHeight,
          });
        }
      }
      for (const el of rowHitRefs.current) {
        if (el) gsap.set(el, { height: rowStep });
      }
      for (const el of rowTitleWrapRefs.current) {
        if (el) gsap.set(el, { fontSize: titleBaseFontSize });
      }
      titleWidths = rowTitleWrapRefs.current.map((el) => el?.offsetWidth ?? 0);
      titleHeights = rowTitleWrapRefs.current.map((el) => el?.offsetHeight ?? 0);
      for (const el of rowIndexRefs.current) {
        if (el) gsap.set(el, { width: 'auto' });
      }
      indexWidths = rowIndexRefs.current.map((el) => el?.offsetWidth ?? 0);

      const sampleIdxEl = rowIndexRefs.current[0];
      if (sampleIdxEl) {
        const cs = getComputedStyle(sampleIdxEl);
        cachedIndexFont = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      }
      const sampleTitleEl = rowTitleWrapRefs.current[0];
      if (sampleTitleEl) {
        cachedTitleFontFamily = getComputedStyle(sampleTitleEl).fontFamily;
      }
      const sampleCatEl = rowCategoryTextRefs.current[0];
      if (sampleCatEl) {
        const cs = getComputedStyle(sampleCatEl);
        cachedCatFont = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      }

      sceneDirty = true;
      textsDirty = true;
      renderFrame();
    }

    function renderFrame() {
      const now = gsap.ticker.time;
      const dt = now - prevTickTime;
      if (dt > 0 && dt <= 0.1) {
        velocityY = 0.6 * velocityY + ((scrollPos - prevScrollPos) / dt) * 0.4;
      }
      prevTickTime = now;
      prevScrollPos = scrollPos;

      if (!entrySweepDone && initializedScroll && scrollPos >= 0) {
        entrySweepDone = true;
      }

      const wrappedPos = cycleHeight > 0 ? ((scrollPos % cycleHeight) + cycleHeight) % cycleHeight : scrollPos;
      const curtainPos = entrySweepDone ? scrollPos : 0;

      // 1. Alternating light/dark curtain wipe
      let curtainDarkScale = 0;
      let curtainLightScale = 1;
      let darkOnTop = false;

      if (curtainWipeRef.current && !layout.isMobile && count > 1 && rowStep > 0) {
        const modPos = cycleHeight > 0 ? ((curtainPos % cycleHeight) + cycleHeight) % cycleHeight : curtainPos;
        const progress = gsap.utils.clamp(0, 1, (modPos / rowStep) / count);
        const cycleIdx = ((Math.floor(curtainPos / cycleHeight) % 2) + 2) % 2;
        darkOnTop = cycleIdx === 0;
        if (darkOnTop) {
          curtainDarkScale = progress;
          curtainLightScale = 1;
        } else {
          curtainLightScale = progress;
          curtainDarkScale = 1;
        }
        if (curtainDarkRef.current) {
          gsap.set(curtainDarkRef.current, { scaleY: curtainDarkScale, zIndex: darkOnTop ? 1 : 0 });
        }
        if (curtainLightRef.current) {
          gsap.set(curtainLightRef.current, { scaleY: curtainLightScale, zIndex: darkOnTop ? 0 : 1 });
        }
      } else {
        if (curtainDarkRef.current) gsap.set(curtainDarkRef.current, { scaleY: 0, zIndex: 0 });
        if (curtainLightRef.current) gsap.set(curtainLightRef.current, { scaleY: 1, zIndex: 1 });
      }

      // 2. Center hero 2-slot reveal update
      updateHeroSlots();

      // 3. Find closest active row
      if (rowStep > 0) {
        let closestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < totalRows; i++) {
          const d = Math.abs((i - WORKS_GROUPS_PER_SIDE * count) * rowStep - wrappedPos);
          if (d < minDist) {
            minDist = d;
            closestIdx = i;
          }
        }
        if (closestIdx !== activeDisplayIndex) {
          if (activeDisplayIndex !== null) hideCategory(activeDisplayIndex);
          activeDisplayIndex = closestIdx;
          hideCategory(activeDisplayIndex);
        }
      }

      // 4. Compute row positions & collect WebGL draw lists
      const scale = stageW / DESKTOP_REF_WIDTH;
      const thumbCurveShift = 60 * scale;
      const labelOffset = 110 * scale;
      const centerY = stageH / 2;
      const spread = layout.isMobile ? 180 - rowStep : layout.mediaHeight / 2 + 80 * scale - rowStep;
      const indexFalloffBase =
        (layout.centerX - layout.indexCenterRight) / Math.max(1, layout.centerX - layout.mediaLeft);
      const titleFalloffBase =
        (layout.titleCenterLeft - layout.centerX) / Math.max(1, layout.titleNearLeft - layout.centerX);

      const solids: SurfaceSolidDraw[] = [];
      const planes: SurfacePlaneDraw[] = [];
      const texts: SurfaceTextDraw[] = [];

      if (hasWebgl) {
        if (darkOnTop) {
          solids.push({ rect: [0, 0, stageW, stageH], color: COLOR_LIGHT });
          if (curtainDarkScale > 0.001) {
            const h = stageH * curtainDarkScale;
            solids.push({ rect: [0, stageH - h, stageW, h], color: COLOR_DARK });
          }
        } else {
          solids.push({ rect: [0, 0, stageW, stageH], color: COLOR_DARK });
          if (curtainLightScale > 0.001) {
            const h = stageH * curtainLightScale;
            solids.push({ rect: [0, stageH - h, stageW, h], color: COLOR_LIGHT });
          }
        }
      }

      for (let i = 0; i < totalRows; i++) {
        const hitEl = rowHitRefs.current[i];
        const thumbEl = rowThumbRefs.current[i];
        const indexEl = rowIndexRefs.current[i];
        const titleEl = rowTitleWrapRefs.current[i];
        const catWrapEl = rowCategoryWrapRefs.current[i];
        if (!hitEl || !thumbEl || !indexEl || !titleEl || !catWrapEl) continue;

        const rawY = (i - WORKS_GROUPS_PER_SIDE * count) * rowStep - wrappedPos;
        const normDist = rowStep > 0 ? rawY / rowStep : 0;
        const absNorm = gsap.utils.clamp(0, 6, Math.abs(normDist));
        const clamped = gsap.utils.clamp(0, 1, Math.abs(normDist));
        const rowY = centerY + rawY + Math.sign(rawY) * spread * clamped;

        let thumbX = 0;
        let thumbY = 0;
        let thumbW = 0;
        let thumbH = 0;

        if (!layout.isMobile) {
          gsap.set(hitEl, { y: rowY - rowStep / 2 });
          const centerProximity = 1 - clamped;
          thumbW = layout.thumbFarWidth + (layout.thumbCenterWidth - layout.thumbFarWidth) * centerProximity;
          thumbH = thumbW / 1.6;
          const curveFactor = absNorm / 6;
          thumbX =
            layout.thumbFarLeft +
            (layout.thumbCenterLeft - layout.thumbFarLeft) * centerProximity +
            curveFactor * thumbCurveShift;
          thumbY = rowY - thumbH / 2;
          gsap.set(thumbEl, { x: thumbX, y: thumbY, width: thumbW, height: thumbH });
        }

        const mobilePow = layout.isMobile
          ? interpolateFalloff(absNorm, 1)
          : interpolateFalloff(absNorm, 1);
        const indexT = interpolateFalloff(absNorm, indexFalloffBase);
        const mediaLeftBlend = layout.centerX - (layout.centerX - layout.mediaLeft) * indexT;
        const activeBlend = Math.min(absNorm, 1);
        const currentFontSize = titleBaseFontSize + (titleActiveFontSize - titleBaseFontSize) * activeBlend;
        const titleScale = titleBaseFontSize > 0 ? currentFontSize / titleBaseFontSize : 1;

        const scaledTitleH = (titleHeights[i] ?? 0) * titleScale;
        const scaledTitleW = (titleWidths[i] ?? 0) * titleScale;
        const idxW = layout.isMobile ? (indexWidths[i] ?? 0) : labelOffset;
        const pairWidth = idxW + 20 + scaledTitleW;
        const gapBalance = Math.max(0, (layout.titleCenterLeft - layout.indexCenterRight - pairWidth) / 2);
        const invMobile = 1 - mobilePow;

        const indexX = layout.isMobile
          ? layout.indexCenterRight + gapBalance * invMobile
          : mediaLeftBlend - labelOffset;
        const indexY = rowY - 8;
        gsap.set(indexEl, { x: indexX, y: indexY, width: idxW });

        const titleT = interpolateFalloff(absNorm, titleFalloffBase);
        const desktopTitleX = layout.centerX + (layout.titleNearLeft - layout.centerX) * titleT;
        const mobileTitleRight = layout.titleCenterLeft - gapBalance * invMobile;
        const titleX = layout.isMobile ? mobileTitleRight - stageW : desktopTitleX;
        const titleY = rowY - scaledTitleH / 2;

        gsap.set(titleEl, {
          x: titleX,
          y: titleY,
          scale: titleScale,
          transformOrigin: layout.isMobile ? 'right top' : 'left top',
        });
        gsap.set(catWrapEl, { x: titleX, y: titleY + scaledTitleH + 8 });

        if (hasWebgl) {
          // Thumbnail plane (always use full-resolution rasterized source)
          if (!layout.isMobile && thumbW > 0 && thumbH > 0) {
            const url = items[i % count].imageUrl;
            const entry = loadedTextureMap.get(url);
            if (entry) {
              planes.push({
                image: entry.source,
                sourceKey: url,
                sourceWidth: entry.width,
                sourceHeight: entry.height,
                clip: [thumbX, thumbY, thumbW, thumbH],
                plane: [thumbX, thumbY, thumbW, thumbH],
                zoom: 1,
                alpha: 1,
              });
            }
          }

          // Row text for WebGL difference layer
          const indexText = `(${String((i % count) + 1).padStart(3, '0')})`;
          texts.push({
            text: indexText,
            x: indexX,
            y: indexY,
            width: idxW,
            height: 16,
            font: cachedIndexFont,
            color: '#ffffff',
            alpha: 1,
            align: layout.isMobile ? 'left' : 'right',
            blendDifference: true,
          });

          const lineSpans = rowTitleLineRefs.current[i] ?? [];
          const lineCount = Math.max(1, lineSpans.length);
          const lineStep = scaledTitleH / lineCount;
          lineSpans.forEach((span, lIdx) => {
            if (!span) return;
            texts.push({
              text: span.textContent ?? '',
              x: layout.isMobile ? mobileTitleRight - scaledTitleW : titleX,
              y: titleY + lIdx * lineStep,
              width: scaledTitleW,
              height: lineStep,
              font: `800 ${currentFontSize}px ${cachedTitleFontFamily}`,
              color: '#ffffff',
              alpha: 1,
              align: layout.isMobile ? 'right' : 'left',
              blendDifference: true,
            });
          });

          // Active category text
          if (i === activeDisplayIndex) {
            const catEl = rowCategoryTextRefs.current[i];
            const catAlpha = Number(gsap.getProperty(catWrapEl, 'opacity')) || 0;
            if (catEl && catAlpha > 0.01) {
              const catYOffset = (Number(gsap.getProperty(catEl, 'yPercent')) || 0) * 0.16;
              const catX = layout.isMobile ? mobileTitleRight - 160 : titleX;
              const catY = titleY + scaledTitleH + 8 + catYOffset;
              texts.push({
                text: catEl.textContent ?? '',
                x: catX,
                y: catY,
                width: 240,
                height: 18,
                font: cachedCatFont,
                color: '#ffffff',
                alpha: catAlpha,
                align: layout.isMobile ? 'right' : 'left',
                clip: [
                  layout.isMobile ? mobileTitleRight - 240 : titleX,
                  titleY + scaledTitleH + 8,
                  240,
                  24,
                ],
                blendDifference: true,
              });
            }
          }
        }
      }

      // 5. Center hero planes on top of thumbnails
      if (hasWebgl) {
        const heroY = Math.round(stageH / 2 - layout.mediaHeight / 2);
        const activeSlot = getActiveHeroSlot();
        const orderedSlots = [0, 1].sort((a, b) => heroStates[a].zIndex - heroStates[b].zIndex);

        for (const slot of orderedSlots) {
          const st = heroStates[slot];
          if (st.progress <= 0.001) continue;
          const url = items[st.itemIdx].imageUrl;
          const entry = loadedTextureMap.get(url);
          if (!entry) continue;

          const clipH = layout.mediaHeight * st.progress;
          const clipY = heroY + layout.mediaHeight - clipH;
          const coverScale = 1.2 + (1 - 1.2) * st.cover;
          const zoom = coverScale * (slot === activeSlot ? heroHoverZoom : 1);

          planes.push({
            image: entry.source,
            sourceKey: url,
            sourceWidth: entry.width,
            sourceHeight: entry.height,
            clip: [layout.mediaLeft, clipY, layout.mediaWidth, clipH],
            plane: [layout.mediaLeft, heroY, layout.mediaWidth, layout.mediaHeight],
            zoom,
            alpha: 1,
            coverAlpha: 0.3 * st.cover,
          });
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scrollChanged = scrollPos !== lastRenderedScroll;
        surface.render(canvasEl, {
          width: stageW,
          height: stageH,
          dpr,
          solids,
          planes,
          texts,
          textsDirty: textsDirty || scrollChanged || activeScrambles.size > 0,
          hoverDistortion: hoverDistortionRef.current,
          pointerX: smoothPointerX,
          pointerY: smoothPointerY,
          velocityY,
          pulseX,
          pulseY,
          pulseRadius,
          pulseAmplitude,
        });
        lastRenderedScroll = scrollPos;
        lastRenderedPointerX = smoothPointerX;
        lastRenderedPointerY = smoothPointerY;
        sceneDirty = false;
        textsDirty = false;
      }
    }

    // Spring + pointer smoothing ticker (idle-aware: 0 work when nothing changes)
    const tick = () => {
      const pointerDx = pointerX - smoothPointerX;
      const pointerDy = pointerY - smoothPointerY;
      const pointerMoving = Math.abs(pointerDx) > 0.05 || Math.abs(pointerDy) > 0.05;
      if (pointerMoving) {
        smoothPointerX += pointerDx * 0.16;
        smoothPointerY += pointerDy * 0.16;
      }

      if (springActive) {
        if (releaseReady && rowStep > 0) {
          const releaseOff = computeSnapOffset(wheelGesture.releaseVelocity());
          if (releaseOff !== 0) {
            const absVel = Math.abs(springVel);
            springActive = false;
            releaseReady = false;
            springVel = 0;
            wheelGesture.reset();
            const target = Math.round((targetPos + releaseOff) / rowStep) * rowStep;
            updateDirection(target);
            const dist = Math.abs(target - scrollPos);
            animateScrollTo(target, {
              duration:
                absVel > 30
                  ? gsap.utils.clamp(0.23, 1.8, (2 * dist) / absVel)
                  : gsap.utils.clamp(0.9, 1.8, 0.9 + (dist / rowStep) * 0.36),
              ease: 'expo.out',
            });
            return;
          }
        }

        if (Math.abs(targetPos - scrollPos) < 0.5 && Math.abs(springVel) < 30) {
          springVel = 0;
          if (scrollPos !== targetPos) {
            scrollPos = targetPos;
          }
          if (releaseReady) {
            springActive = false;
            releaseReady = false;
            const relVel = wheelGesture.releaseVelocity();
            wheelGesture.reset();
            snapWithVelocity(relVel);
          }
        } else if (prefersReducedMotion) {
          springVel = 0;
          scrollPos = targetPos;
        } else {
          const dt = gsap.ticker.deltaRatio(60) / 60;
          const k = 8.695652173913043;
          const decay = Math.exp(-k * dt);
          const diff = scrollPos - targetPos;
          const tmp = (springVel + k * diff) * dt;
          springVel = (springVel - k * tmp) * decay;
          scrollPos = targetPos + (diff + tmp) * decay;
        }
      }

      const scrollChanged = scrollPos !== lastRenderedScroll;
      const pointerChanged =
        Math.abs(smoothPointerX - lastRenderedPointerX) > 0.05 ||
        Math.abs(smoothPointerY - lastRenderedPointerY) > 0.05;
      const pulseActive = pulseAmplitude > 0.01;
      const velocityDecaying = Math.abs(velocityY) > 0.5 && !scrollChanged;

      if (velocityDecaying) {
        velocityY *= 0.72;
        if (Math.abs(velocityY) <= 0.5) velocityY = 0;
      }

      if (sceneDirty || scrollChanged || pointerChanged || pulseActive || velocityDecaying || activeScrambles.size > 0) {
        renderFrame();
      }
    };

    gsap.ticker.add(tick);
    measureAndLayout();

    const resizeObserver = new ResizeObserver(measureAndLayout);
    resizeObserver.observe(stage);

    // Entry sweep
    entryReady = false;
    if (prefersReducedMotion) {
      entryReady = true;
      const sampleIdxEl = rowIndexRefs.current[0];
      if (sampleIdxEl) {
        const cs = getComputedStyle(sampleIdxEl);
        cachedIndexFont = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      }
      const sampleTitleEl = rowTitleWrapRefs.current[0];
      if (sampleTitleEl) {
        cachedTitleFontFamily = getComputedStyle(sampleTitleEl).fontFamily;
      }
      const sampleCatEl = rowCategoryTextRefs.current[0];
      if (sampleCatEl) {
        const cs = getComputedStyle(sampleCatEl);
        cachedCatFont = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      }

      sceneDirty = true;
      textsDirty = true;
      renderFrame();
      revealActiveCategory();
    } else {
      const threshold = 0.15 * Math.abs(scrollPos);
      animateScrollTo(0, {
        duration: 2.6,
        ease: 'expo.out',
        onUpdate: () => {
          if (!entryReady && Math.abs(scrollPos) <= threshold) {
            entryReady = true;
          }
        },
        onComplete: () => {
          entryReady = true;
        },
      });
    }

    // Pointer & wheel interaction
    let dragStartY = 0;
    let dragStartScroll = 0;
    let lastDragY = 0;
    let lastDragTime = 0;
    let dragVel = 0;
    let dragMoved = false;
    let downOnHero = false;
    let downRowIdx: number | null = null;

    function getRowIndexFromTarget(target: EventTarget | null): number | null {
      if (!(target instanceof HTMLElement)) return null;
      const el = target.closest<HTMLElement>('[data-display-index]');
      if (!el) return null;
      const val = Number(el.dataset.displayIndex);
      return Number.isNaN(val) ? null : val;
    }

    function isHeroTarget(target: EventTarget | null): boolean {
      return target instanceof HTMLElement && target.closest('[data-hover-target="media"]') !== null;
    }

    function setHeroHover(active: boolean) {
      if (active === hoveringHero) return;
      hoveringHero = active;
      heroHoverTween?.kill();
      heroHoverTween = gsap.to(
        { val: heroHoverZoom },
        {
          val: active ? 1.06 : 1,
          duration: 0.45,
          ease: 'expo.out',
          onUpdate: function () {
            heroHoverZoom = this.targets()[0].val;
            sceneDirty = true;
          },
        }
      );
      if (active) clearAutoAdvance();
      else scheduleAutoAdvance();
    }

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      clearAutoAdvance();
      if (!entryReady || rowStep === 0) return;

      const res = wheelGesture.read(e, rowStep);
      if (res.delta === 0) return;

      const wasTweening = settleTween?.isActive() ?? false;
      settleTween?.kill();
      clearTimeout(wheelIdleTimer);
      setHeroHover(false);

      if (!springActive || res.startsGesture) {
        springActive = true;
        targetPos = scrollPos;
        lastScrollStart = scrollPos;
        if (wasTweening) springVel = velocityY;
      }
      releaseReady = false;
      const clampRange = 6 * rowStep;
      targetPos = gsap.utils.clamp(scrollPos - clampRange, scrollPos + clampRange, targetPos + res.delta);
      updateDirection(targetPos);

      wheelIdleTimer = setTimeout(() => {
        releaseReady = true;
      }, 150);
    };

    const handlePointerDown = (e: PointerEvent) => {
      clearAutoAdvance();
      if (!entryReady || rowStep === 0) return;

      isDragging = true;
      dragStartY = e.clientY;
      dragStartScroll = scrollPos;
      lastScrollStart = scrollPos;
      lastDragY = e.clientY;
      lastDragTime = performance.now();
      dragVel = 0;
      downOnHero = isHeroTarget(e.target);
      downRowIdx = getRowIndexFromTarget(e.target);
      dragMoved = false;

      settleTween?.kill();
      clearTimeout(wheelIdleTimer);
      springActive = false;
      releaseReady = false;
      wheelGesture.reset();
      targetPos = scrollPos;
      springVel = 0;

      stage.setPointerCapture(e.pointerId);
      e.preventDefault();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;

      if (!entryReady) return;

      const overHero = isHeroTarget(e.target);
      setHeroHover(overHero && !isDragging && !springActive);

      if (!isDragging && !springActive) {
        const hoverRow = overHero ? activeDisplayIndex : getRowIndexFromTarget(e.target);
        if (hoverRow !== hoveredRowIndex) {
          hoveredRowIndex = hoverRow;
          if (hoverRow !== null) {
            const item = items[hoverRow % count];
            const spans = rowTitleLineRefs.current[hoverRow];
            if (item && spans) {
              spans.forEach((span, idx) => {
                const line = item.titleLines[idx];
                if (span && line !== undefined) triggerScramble(span, line, 0.34, idx * 0.04);
              });
            }
            if (hoverRow === activeDisplayIndex && item?.category) {
              const catEl = rowCategoryTextRefs.current[hoverRow];
              if (catEl && !gsap.isTweening(catEl)) {
                triggerScramble(catEl, item.category, 0.34, 0.06);
              }
            }
          }
        }
      }

      if (!isDragging) return;
      if (Math.abs(e.clientY - dragStartY) > 6) dragMoved = true;

      const now = performance.now();
      const dt = now - lastDragTime;
      if (dt > 0) {
        const v = -(e.clientY - lastDragY) / dt;
        dragVel = 0.5 * dragVel + 0.5 * v;
      }
      lastDragY = e.clientY;
      lastDragTime = now;
      scrollPos = dragStartScroll - (e.clientY - dragStartY);
      updateDirection(scrollPos);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!entryReady || !isDragging) return;
      isDragging = false;

      if (!dragMoved) {
        const rect = stage.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;

        if (downOnHero) {
          triggerSurfacePulse(cx, cy);
          if (activeDisplayIndex !== null) {
            const idx = activeDisplayIndex % count;
            onProjectClickRef.current?.(items[idx], idx);
          }
          return;
        }

        if (downRowIdx !== null) {
          if (downRowIdx === activeDisplayIndex) {
            triggerSurfacePulse(cx, cy);
            const idx = activeDisplayIndex % count;
            onProjectClickRef.current?.(items[idx], idx);
            scheduleAutoAdvance();
            return;
          }
          const currentWrapped =
            cycleHeight > 0 ? ((scrollPos % cycleHeight) + cycleHeight) % cycleHeight : scrollPos;
          const delta = (downRowIdx - WORKS_GROUPS_PER_SIDE * count) * rowStep - currentWrapped;
          animateScrollTo(scrollPos + delta, {
            duration: gsap.utils.clamp(0.9, 1.8, 0.9 + 0.0009 * Math.abs(delta)),
            ease: 'expo.out',
          });
          return;
        }
      }

      snapWithVelocity(dragVel);
    };

    const handlePointerLeave = () => {
      setHeroHover(false);
      hoveredRowIndex = null;
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    stage.addEventListener('pointerdown', handlePointerDown);
    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerup', handlePointerUp);
    stage.addEventListener('pointercancel', handlePointerUp);
    stage.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      clearAutoAdvance();
      clearTimeout(wheelIdleTimer);
      settleTween?.kill();
      heroHoverTween?.kill();
      pulseTween?.kill();
      for (const cancel of activeScrambles.values()) cancel();
      activeScrambles.clear();
      resizeObserver.disconnect();
      gsap.ticker.remove(tick);
      stage.removeEventListener('wheel', handleWheel);
      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerup', handlePointerUp);
      stage.removeEventListener('pointercancel', handlePointerUp);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      surface.dispose();
    };
  }, [items, autoAdvance]);

  return {
    webglReady,
    stageRef,
    canvasRef,
    curtainDarkRef,
    curtainLightRef,
    heroSlotRefs,
    heroCounterScaleRefs,
    heroZoomWrapRefs,
    heroCoverRefs,
    heroImageRefs,
    rowHitRefs,
    rowThumbRefs,
    rowThumbImageRefs,
    rowIndexRefs,
    rowTitleWrapRefs,
    rowTitleLineRefs,
    rowCategoryWrapRefs,
    rowCategoryTextRefs,
  };
}
