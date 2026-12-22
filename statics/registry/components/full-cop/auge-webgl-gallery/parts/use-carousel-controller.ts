import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { AugeGalleryItem } from './types';
import { animateCardTextReveal } from './text-animations';
import { AugeWebglSurface, type SurfacePlaneDraw, type SurfaceTextDraw } from './webgl-surface';

const DESKTOP_HEIGHT_STOPS = [60, 70, 80, 90, 100];
const MOBILE_HEIGHT_STOPS = [80, 90, 100];
export const STRIP_GROUPS = 3;

function sampleHeightCurve(progress: number, stops: number[], minIndex: number): number {
  const maxIndex = minIndex + stops.length - 1;
  const clamped = Math.min(Math.max(progress, minIndex), maxIndex);
  const idx = Math.floor(clamped);
  const nextIdx = Math.min(idx + 1, maxIndex);
  const t = clamped - idx;
  return stops[idx - minIndex] + (stops[nextIdx - minIndex] - stops[idx - minIndex]) * t;
}

interface UseCarouselControllerParams {
  items: AugeGalleryItem[];
  autoDrift: boolean;
  hoverDistortion?: boolean;
}

export function useCarouselController({
  items,
  autoDrift,
  hoverDistortion = true,
}: UseCarouselControllerParams) {
  const hoverDistortionRef = useRef(hoverDistortion);
  useEffect(() => {
    hoverDistortionRef.current = hoverDistortion;
  }, [hoverDistortion]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const titleLineRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const categoryRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [webglReady, setWebglReady] = useState(false);
  const totalCards = STRIP_GROUPS * items.length;

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!stage || !track || items.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const surface = !prefersReducedMotion && canvas ? new AugeWebglSurface() : null;
    const hasWebgl = surface && canvas ? surface.init(canvas) : false;
    setWebglReady(hasWebgl);

    const count = items.length;
    const zooms = new Array<number>(totalCards).fill(1);
    const zoomTweens = new Map<number, gsap.core.Tween>();
    const textTweens = new Map<number, gsap.core.Tween[]>();
    const scrambleCancels = new Map<number, (() => void)[]>();

    for (let i = 0; i < totalCards; i++) {
      for (const lineEl of titleLineRefs.current[i] ?? []) {
        if (lineEl) gsap.set(lineEl, { yPercent: 110 });
      }
      const cat = categoryRefs.current[i];
      if (cat) gsap.set(cat, { yPercent: 110 });
    }

    const revealCardText = (index: number, show: boolean) => {
      textTweens.get(index)?.forEach((tw) => tw.kill());
      scrambleCancels.get(index)?.forEach((fn) => fn());

      const item = items[index % count];
      const result = animateCardTextReveal(
        titleLineRefs.current[index] ?? [],
        categoryRefs.current[index] ?? null,
        item?.titleLines ?? [],
        item?.category ?? '',
        show,
        prefersReducedMotion
      );
      textTweens.set(index, result.tweens);
      scrambleCancels.set(index, result.cancels);
    };

    const state = {
      width: track.clientWidth,
      height: track.clientHeight,
      isDesktop: desktopMq.matches,
      cardWidth: 0,
      gutter: 0,
      period: 0,
      scrollX: 0,
      targetX: 0,
      velocityX: 0,
      lastScrollX: 0,
      lastTime: performance.now(),
      cruiseActive: autoDrift && desktopMq.matches && canHover && !prefersReducedMotion,
      cruiseDir: 1 as 1 | -1,
      cruiseSpeed: 0,
      hoverPausing: false,
      entryDone: false,
      wheelStartX: 0,
      wheelActive: false,
      wheelEnding: false,
      wheelTimer: 0 as ReturnType<typeof setTimeout> | number,
      wheelReleaseTime: 0,
      wheelVelocity: 0,
      dragging: false,
      dragStartX: 0,
      dragStartScrollX: 0,
      dragLastX: 0,
      dragLastTime: 0,
      dragVelocity: 0,
      hoveredIndex: null as number | null,
      revealedIndex: null as number | null,
      pointerX: -9999,
      pointerY: -9999,
      settleTween: null as gsap.core.Tween | null,
    };

    const updateDirection = (delta: number) => {
      if (Math.abs(delta) > 6) {
        state.cruiseDir = delta >= 0 ? 1 : -1;
      }
    };

    const syncRevealedText = () => {
      const isMoving =
        state.dragging ||
        state.wheelActive ||
        Boolean(state.settleTween?.isActive()) ||
        (state.cruiseActive && Math.abs(state.velocityX) > 35 && !state.hoverPausing);

      let nextRevealed: number | null = null;
      if (!isMoving) {
        if (canHover) {
          nextRevealed = state.hoveredIndex;
        } else if (state.cardWidth > 0 && state.period > 0) {
          const wrapped = ((state.scrollX % state.period) + state.period) % state.period;
          nextRevealed = count + Math.round(wrapped / state.cardWidth);
        }
      }

      if (nextRevealed !== state.revealedIndex) {
        if (state.revealedIndex !== null) revealCardText(state.revealedIndex, false);
        state.revealedIndex = nextRevealed;
        if (state.revealedIndex !== null) revealCardText(state.revealedIndex, true);
      }
    };

    const mountTime = performance.now();

    interface CachedGlTextNode {
      el: HTMLElement;
      font: string;
      color: string;
      letterSpacing: string;
      isUpper: boolean;
      overflowParent: HTMLElement | null;
      cardIndex: number | null;
    }

    const cardTextMap = new Map<HTMLElement, number>();
    for (let i = 0; i < totalCards; i++) {
      for (const lineEl of titleLineRefs.current[i] ?? []) {
        if (lineEl) cardTextMap.set(lineEl, i);
      }
      const cat = categoryRefs.current[i];
      if (cat) cardTextMap.set(cat, i);
    }

    let cachedTextNodes: CachedGlTextNode[] = [];
    let staticTextsCache: SurfaceTextDraw[] | null = null;
    let lastTextSig = '';

    const rebuildTextCache = () => {
      const nodes = stage.querySelectorAll<HTMLElement>('[data-gl-text="true"]');
      cachedTextNodes = [];
      nodes.forEach((el) => {
        const cs = getComputedStyle(el);
        const parent = el.parentElement;
        const pcs = parent ? getComputedStyle(parent) : null;
        const hasHiddenParent = Boolean(
          pcs && (pcs.overflow === 'hidden' || pcs.overflowY === 'hidden')
        );
        cachedTextNodes.push({
          el,
          font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
          color: el.getAttribute('data-gl-color') || '#141414',
          letterSpacing: cs.letterSpacing,
          isUpper: cs.textTransform === 'uppercase',
          overflowParent: hasHiddenParent ? parent : null,
          cardIndex: cardTextMap.get(el) ?? null,
        });
      });
      staticTextsCache = null;
      lastTextSig = '';
    };

    const measure = () => {
      state.isDesktop = desktopMq.matches;
      state.width = track.clientWidth;
      state.height = track.clientHeight;
      rebuildTextCache();

      if (state.isDesktop) {
        state.cardWidth = Math.round(state.width / 3.45);
        state.gutter = 0;
      } else {
        const gutter = 16;
        const gap = 12;
        state.cardWidth = Math.round(((state.width - 2 * gutter - 3 * gap) / 4) * 3 + 3 * gap);
        state.gutter = gutter;
      }
      state.period = count * state.cardWidth;

      if (autoDrift && !state.entryDone && state.cardWidth > 0) {
        state.entryDone = true;
        if (!prefersReducedMotion && state.cruiseActive) {
          const entrySpan = (state.isDesktop ? 6.15 : 3.15) * state.cardWidth;
          const baseOffset = 0.95 * entrySpan;
          const ratio = entrySpan / (1 / 3);
          state.scrollX = -(baseOffset + 200 * (ratio > 20 ? (1 / 3) * Math.log(ratio / 20) : 0));
          state.cruiseSpeed = 200 + entrySpan * 3;
        }
      }
    };

    const layoutAndRender = () => {
      if (state.cardWidth <= 0) return;

      const now = performance.now();
      const dt = Math.min((now - state.lastTime) / 1000, 0.1);
      if (dt > 0.001) {
        const instVel = (state.scrollX - state.lastScrollX) / dt;
        state.velocityX = state.velocityX * 0.55 + instVel * 0.45;
      }
      state.lastTime = now;
      state.lastScrollX = state.scrollX;

      const period = state.period;
      const wrapped = period > 0 ? ((state.scrollX % period) + period) % period : state.scrollX;
      const overhang = state.cardWidth * 0.15;
      const stops = state.isDesktop ? DESKTOP_HEIGHT_STOPS : MOBILE_HEIGHT_STOPS;
      const planes: SurfacePlaneDraw[] = [];

      for (let i = 0; i < totalCards; i++) {
        const cardEl = cardRefs.current[i];
        const clipEl = clipRefs.current[i];
        const mediaEl = mediaWrapRefs.current[i];
        const imgEl = imageRefs.current[i];
        if (!cardEl || !clipEl || !mediaEl) continue;

        const baseX = (i - count) * state.cardWidth - wrapped;
        const x = baseX + state.gutter;
        const progress = state.cardWidth > 0 ? baseX / state.cardWidth : 0;
        const clipHeight = (sampleHeightCurve(progress, stops, -1) / 100) * state.height;

        const span = state.width + state.cardWidth;
        const norm = span > 0 ? Math.min(1, Math.max(0, (state.width - baseX) / span)) : 0;
        const parallaxX = 0.2 * overhang * (1 - 2 * norm);

        cardEl.style.transform = `translate3d(${x}px, 0, 0)`;
        cardEl.style.width = `${state.cardWidth}px`;
        clipEl.style.height = `${clipHeight}px`;
        mediaEl.style.height = `${state.height}px`;
        mediaEl.style.top = '0px';
        mediaEl.style.transform = `translate3d(${parallaxX}px, 0, 0)`;

        if (imgEl && !hasWebgl) {
          imgEl.style.transform = `scale(${zooms[i]})`;
        }
        if (hasWebgl && imgEl) {
          planes.push({
            image: imgEl,
            clip: [x, 0, state.cardWidth, clipHeight],
            plane: [x - overhang + parallaxX, 0, state.cardWidth + overhang * 2, state.height],
            zoom: zooms[i],
            alpha: 1,
          });
        }
      }

      if (hasWebgl && surface && canvas) {
        const entryActive = now - mountTime < 2200;
        const needStaticMeasure = entryActive || staticTextsCache === null;
        const activeCardIndices = new Set<number>();
        if (state.revealedIndex !== null) activeCardIndices.add(state.revealedIndex);
        textTweens.forEach((tweens, idx) => {
          if (tweens.some((tw) => tw.isActive())) activeCardIndices.add(idx);
        });

        let stageRect: DOMRect | null = null;
        if (needStaticMeasure || activeCardIndices.size > 0) {
          stageRect = stage.getBoundingClientRect();
        }

        const nextStaticTexts: SurfaceTextDraw[] = needStaticMeasure ? [] : staticTextsCache!;
        const cardTexts: SurfaceTextDraw[] = [];
        let sig = `${stage.clientWidth}x${stage.clientHeight}`;

        if (stageRect) {
          for (const entry of cachedTextNodes) {
            if (entry.cardIndex === null && !needStaticMeasure) continue;
            if (entry.cardIndex !== null && !activeCardIndices.has(entry.cardIndex)) continue;

            const rawText = entry.el.textContent;
            if (!rawText) continue;
            const rect = entry.el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            if (rect.bottom < stageRect.top || rect.top > stageRect.bottom) continue;
            if (rect.right < stageRect.left || rect.left > stageRect.right) continue;

            const alpha = parseFloat(entry.el.style.opacity || '1');
            if (!Number.isFinite(alpha) || alpha <= 0.01) continue;

            let clip: [number, number, number, number] | undefined;
            if (entry.overflowParent) {
              const pRect = entry.overflowParent.getBoundingClientRect();
              if (rect.top >= pRect.bottom - 0.5 || rect.bottom <= pRect.top + 0.5) continue;
              clip = [
                pRect.left - stageRect.left,
                pRect.top - stageRect.top,
                pRect.width,
                pRect.height,
              ];
            }

            const drawnText = entry.isUpper ? rawText.toUpperCase() : rawText;
            const xPos = rect.left - stageRect.left;
            const yPos = rect.top - stageRect.top;
            const drawItem: SurfaceTextDraw = {
              text: drawnText,
              x: xPos,
              y: yPos,
              width: rect.width,
              height: rect.height,
              font: entry.font,
              color: entry.color,
              alpha,
              letterSpacing: entry.letterSpacing,
              clip,
            };

            if (entry.cardIndex === null) {
              nextStaticTexts.push(drawItem);
              if (entryActive) {
                sig += `|s:${drawnText}:${xPos.toFixed(1)},${yPos.toFixed(1)},${alpha.toFixed(2)}`;
              }
            } else {
              cardTexts.push(drawItem);
              sig += `|c${entry.cardIndex}:${drawnText}:${xPos.toFixed(1)},${yPos.toFixed(1)},${alpha.toFixed(2)}`;
            }
          }
          if (needStaticMeasure && !entryActive) {
            staticTextsCache = nextStaticTexts;
            sig += '|staticReady';
          } else if (needStaticMeasure) {
            sig += '|entry';
          }
        }

        const textsDirty = sig !== lastTextSig;
        if (textsDirty) {
          lastTextSig = sig;
        }

        surface.render(canvas, {
          width: stage.clientWidth,
          height: stage.clientHeight,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
          planes,
          texts: textsDirty ? [...nextStaticTexts, ...cardTexts] : undefined,
          textsDirty,
          hoverDistortion: hoverDistortionRef.current,
          pointerX: state.pointerX,
          pointerY: state.pointerY,
          velocityX: state.velocityX,
          pulseX: 0,
          pulseY: 0,
          pulseRadius: 0,
          pulseAmplitude: 0,
        });
      }
    };

    const setCardHover = (index: number, hovering: boolean) => {
      zoomTweens.get(index)?.kill();
      const proxy = { z: zooms[index] };
      zoomTweens.set(
        index,
        gsap.to(proxy, {
          z: hovering ? 1.07 : 1,
          duration: hovering ? 0.55 : 0.45,
          ease: 'power3.out',
          onUpdate: () => {
            zooms[index] = proxy.z;
          },
        })
      );
    };

    const settle = (velocityPxPerMs = 0) => {
      if (state.cardWidth <= 0) return;
      const maxThrow = 3.5 * state.cardWidth;
      const throwDist =
        Math.abs(velocityPxPerMs) > 0.04
          ? gsap.utils.clamp(-maxThrow, maxThrow, 260 * velocityPxPerMs)
          : 0;
      const snappedTarget = Math.round((state.scrollX + throwDist) / state.cardWidth) * state.cardWidth;

      if (prefersReducedMotion || Math.abs(snappedTarget - state.scrollX) < 0.5) {
        state.scrollX = snappedTarget;
        layoutAndRender();
        syncRevealedText();
        return;
      }

      state.settleTween?.kill();
      const dist = Math.abs(snappedTarget - state.scrollX);
      const proxy = { v: state.scrollX };
      state.settleTween = gsap.to(proxy, {
        v: snappedTarget,
        duration: gsap.utils.clamp(0.85, 1.65, 0.85 + 0.00085 * dist),
        ease: 'expo.out',
        onUpdate: () => {
          state.scrollX = proxy.v;
        },
        onComplete: syncRevealedText,
      });
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (state.cardWidth <= 0) return;

      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (rawDelta === 0) return;

      const delta = rawDelta * 0.85;
      state.settleTween?.kill();

      if (state.cruiseActive) {
        if (Math.abs(rawDelta) > 2) state.cruiseDir = rawDelta >= 0 ? 1 : -1;
        state.cruiseSpeed = gsap.utils.clamp(-2400, 2400, state.cruiseSpeed + delta * 14);
        syncRevealedText();
        return;
      }

      clearTimeout(state.wheelTimer);
      if (!state.wheelActive) {
        state.wheelActive = true;
        state.targetX = state.scrollX;
        state.wheelStartX = state.scrollX;
        syncRevealedText();
      }
      state.wheelEnding = false;
      state.targetX += delta;
      updateDirection(state.targetX - state.wheelStartX);
      state.wheelVelocity = delta / 16;
      state.wheelReleaseTime = performance.now();
      state.wheelTimer = setTimeout(() => {
        state.wheelEnding = true;
      }, 140);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (state.cardWidth <= 0) return;
      if ((e.target as HTMLElement | null)?.closest('[data-back-button="true"]')) return;

      state.settleTween?.kill();
      clearTimeout(state.wheelTimer);
      state.wheelActive = false;
      state.wheelEnding = false;
      state.dragging = true;
      state.dragStartX = e.clientX;
      state.dragStartScrollX = state.scrollX;
      state.wheelStartX = state.scrollX;
      state.dragLastX = e.clientX;
      state.dragLastTime = performance.now();
      state.dragVelocity = 0;

      syncRevealedText();
      stage.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      state.pointerX = e.clientX - rect.left;
      state.pointerY = e.clientY - rect.top;

      const hoveredClip = (e.target as HTMLElement | null)?.closest('[data-card-clip]');
      const nextHovered = hoveredClip ? Number(hoveredClip.getAttribute('data-card-clip')) : null;

      if (nextHovered !== state.hoveredIndex) {
        if (state.hoveredIndex !== null) setCardHover(state.hoveredIndex, false);
        if (nextHovered !== null) setCardHover(nextHovered, true);
        state.hoveredIndex = nextHovered;
        state.hoverPausing = nextHovered !== null;
        syncRevealedText();
      }

      if (!state.dragging) return;
      const now = performance.now();
      const dt = now - state.dragLastTime;
      if (dt > 0) {
        state.dragVelocity = state.dragVelocity * 0.5 + (-(e.clientX - state.dragLastX) / dt) * 0.5;
      }
      state.dragLastX = e.clientX;
      state.dragLastTime = now;
      state.scrollX = state.dragStartScrollX - (e.clientX - state.dragStartX);
      updateDirection(state.scrollX - state.wheelStartX);
    };

    const onPointerUp = () => {
      if (!state.dragging) return;
      state.dragging = false;
      if (state.cruiseActive) {
        if (Math.abs(state.dragVelocity) > 0.04) {
          state.cruiseDir = state.dragVelocity >= 0 ? 1 : -1;
          state.cruiseSpeed = gsap.utils.clamp(-2400, 2400, state.dragVelocity * 900);
        }
        return;
      }
      settle(state.dragVelocity);
    };

    const onPointerLeave = () => {
      if (state.hoveredIndex !== null) {
        setCardHover(state.hoveredIndex, false);
        state.hoveredIndex = null;
        state.hoverPausing = false;
        syncRevealedText();
      }
      state.pointerX = -9999;
      state.pointerY = -9999;
    };

    const tick = () => {
      const ratio = gsap.ticker.deltaRatio(60);

      if (state.cruiseActive && state.cardWidth > 0) {
        const targetCruise = !state.hoverPausing ? 200 * state.cruiseDir : 0;
        if (targetCruise !== 0 || state.cruiseSpeed !== 0) {
          state.cruiseSpeed += (targetCruise - state.cruiseSpeed) * (1 - Math.pow(0.95, ratio));
          if (targetCruise === 0 && Math.abs(state.cruiseSpeed) < 1) state.cruiseSpeed = 0;
          const step = (ratio / 60) * state.cruiseSpeed;
          state.scrollX += step;
          state.targetX += step;
          state.dragStartScrollX += step;
          state.wheelStartX += step;
        }
      }

      if (state.wheelActive) {
        const diff = state.targetX - state.scrollX;
        if (Math.abs(diff) < 0.5) {
          state.scrollX = state.targetX;
          if (state.wheelEnding) {
            state.wheelActive = false;
            state.wheelEnding = false;
            settle(state.wheelVelocity * Math.exp(-(performance.now() - state.wheelReleaseTime) / 300));
          }
        } else {
          state.scrollX += diff * (prefersReducedMotion ? 1 : 1 - Math.pow(0.85, ratio));
        }
      }

      layoutAndRender();
      if (state.cruiseActive) syncRevealedText();
    };

    measure();
    layoutAndRender();
    syncRevealedText();

    const resizeObserver = new ResizeObserver(() => {
      measure();
      layoutAndRender();
    });
    resizeObserver.observe(track);
    desktopMq.addEventListener('change', measure);

    gsap.ticker.add(tick);
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);

    return () => {
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
      desktopMq.removeEventListener('change', measure);
      clearTimeout(state.wheelTimer);
      state.settleTween?.kill();
      for (const tw of zoomTweens.values()) tw.kill();
      for (const list of textTweens.values()) list.forEach((tw) => tw.kill());
      for (const list of scrambleCancels.values()) list.forEach((fn) => fn());

      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
      surface?.dispose();
    };
  }, [items, totalCards, autoDrift]);

  return {
    webglReady,
    stageRef,
    trackRef,
    canvasRef,
    cardRefs,
    clipRefs,
    mediaWrapRefs,
    imageRefs,
    titleLineRefs,
    categoryRefs,
  };
}
