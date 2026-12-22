import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CaseStudyItem } from './types';

export function useGalleryScroll(params: {
  enabled: boolean;
  cases: CaseStudyItem[];
  trackRef: React.RefObject<HTMLDivElement | null>;
  cardRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  cardWrapperRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  scrollTargetRef: React.MutableRefObject<number>;
  scrollCurrentRef: React.MutableRefObject<number>;
  isTransitioningRef: React.MutableRefObject<boolean>;
  didDragRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
}) {
  const {
    enabled,
    cases,
    trackRef,
    cardRefs,
    cardWrapperRefs,
    scrollTargetRef,
    scrollCurrentRef,
    isTransitioningRef,
    didDragRef,
    reducedMotion,
  } = params;

  useEffect(() => {
    if (!enabled) return;
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const slotKeys = [0, 1].flatMap((copyIdx) => cases.map((c) => `${c.id}__${copyIdx}`));
    const cardEls = slotKeys
      .map((key) => cardRefs.current[key])
      .filter((el): el is HTMLButtonElement => Boolean(el));
    const wrapperEls = slotKeys
      .map((key) => cardWrapperRefs.current[key])
      .filter((el): el is HTMLDivElement => Boolean(el));

    if (cardEls.length === 0) return;

    let stride = 0;
    let totalWidth = 0;
    const gap = 8;

    const measure = () => {
      const first = cardEls[0];
      if (!first) return;
      stride = first.offsetWidth + gap;
      totalWidth = stride * cardEls.length;
    };
    measure();

    const xSetters = cardEls.map((el) => gsap.quickSetter(el, 'x', 'px'));
    let currentScale = 1;
    let isDragging = false;
    let dragStartX = 0;
    let dragLastX = 0;
    let dragVelocity = 0;

    const layoutCards = () => {
      if (stride <= 0 || totalWidth <= 0) return;
      const offset = scrollCurrentRef.current;
      cardEls.forEach((_, idx) => {
        const wrapped = gsap.utils.wrap(-stride, totalWidth - stride, idx * stride - offset);
        xSetters[idx](wrapped);
      });
    };
    layoutCards();

    const onWheel = (e: WheelEvent) => {
      if (isTransitioningRef.current) return;
      const target = e.target as HTMLElement | null;
      if (!target || !target.closest('[data-case-card]')) return;
      e.preventDefault();
      let delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= window.innerHeight;
      scrollTargetRef.current += delta * 1.6;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isTransitioningRef.current || e.button !== 0) return;
      isDragging = true;
      didDragRef.current = false;
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      dragVelocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      if (Math.abs(e.clientX - dragStartX) > 5) didDragRef.current = true;
      scrollTargetRef.current -= dx * 1.35;
      dragVelocity = -dx * 1.35;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      scrollTargetRef.current += dragVelocity * 4;
      setTimeout(() => {
        didDragRef.current = false;
      }, 40);
    };

    const tick = () => {
      const dtRatio = Math.max(0.1, gsap.ticker.deltaRatio());
      const lerpAlpha = 1 - Math.pow(1 - 0.06, dtRatio);
      const prevC = scrollCurrentRef.current;
      const diff = scrollTargetRef.current - prevC;

      scrollCurrentRef.current =
        Math.abs(diff) <= 0.05 ? scrollTargetRef.current : prevC + diff * lerpAlpha;
      layoutCards();

      if (!reducedMotion && !isTransitioningRef.current) {
        const velocity = (scrollCurrentRef.current - prevC) / dtRatio;
        const targetScale = 1 + Math.min(100, Math.abs(velocity)) * -0.002;
        currentScale += (targetScale - currentScale) * lerpAlpha;

        if (Math.abs(1 - currentScale) <= 0.0005) {
          currentScale = 1;
          wrapperEls.forEach((w) => {
            if (w.style.transform) w.style.transform = '';
          });
        } else {
          wrapperEls.forEach((w) => {
            w.style.transform = `scale(${currentScale.toFixed(4)})`;
          });
        }
      }
    };

    window.addEventListener('resize', measure);
    trackEl.addEventListener('wheel', onWheel, { passive: false });
    trackEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('resize', measure);
      trackEl.removeEventListener('wheel', onWheel);
      trackEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      gsap.ticker.remove(tick);
      wrapperEls.forEach((w) => {
        w.style.transform = '';
      });
    };
  }, [
    cases,
    cardRefs,
    cardWrapperRefs,
    didDragRef,
    enabled,
    isTransitioningRef,
    reducedMotion,
    scrollCurrentRef,
    scrollTargetRef,
    trackRef,
  ]);
}

export function useCaseVerticalScroll(params: {
  enabled: boolean;
  useContainerScroller: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  targetScrollRef: React.MutableRefObject<number>;
  currentScrollRef: React.MutableRefObject<number>;
  onScrollThreshold: () => void;
  reducedMotion: boolean;
}) {
  const {
    enabled,
    useContainerScroller,
    stageRef,
    targetScrollRef,
    currentScrollRef,
    onScrollThreshold,
    reducedMotion,
  } = params;

  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const scrollerEl = useContainerScroller ? stageRef.current : null;
    if (useContainerScroller && !scrollerEl) return;

    const getMaxScroll = () =>
      scrollerEl
        ? Math.max(0, scrollerEl.scrollHeight - scrollerEl.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const getCurrentScroll = () => (scrollerEl ? scrollerEl.scrollTop : window.scrollY);

    currentScrollRef.current = getCurrentScroll();
    targetScrollRef.current = currentScrollRef.current;

    let isLerping = false;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      targetScrollRef.current = Math.max(
        0,
        Math.min(getMaxScroll(), targetScrollRef.current + delta)
      );
      if (targetScrollRef.current > 36) onScrollThreshold();
      isLerping = true;
    };

    const tick = () => {
      if (!isLerping) return;
      const alpha = 1 - Math.pow(1 - 0.085, gsap.ticker.deltaRatio());
      const diff = targetScrollRef.current - currentScrollRef.current;

      if (Math.abs(diff) < 0.2) {
        currentScrollRef.current = targetScrollRef.current;
        isLerping = false;
      } else {
        currentScrollRef.current += diff * alpha;
      }

      if (scrollerEl) scrollerEl.scrollTop = currentScrollRef.current;
      else window.scrollTo(0, currentScrollRef.current);
      ScrollTrigger.update();
    };

    const onNativeScroll = () => {
      if (!isLerping) {
        const pos = getCurrentScroll();
        currentScrollRef.current = pos;
        targetScrollRef.current = pos;
      }
      if (getCurrentScroll() > 36) onScrollThreshold();
    };

    const wheelTarget: HTMLElement | Window = scrollerEl ?? window;
    wheelTarget.addEventListener('wheel', onWheel as EventListener, { passive: false });
    wheelTarget.addEventListener('scroll', onNativeScroll, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      wheelTarget.removeEventListener('wheel', onWheel as EventListener);
      wheelTarget.removeEventListener('scroll', onNativeScroll);
      gsap.ticker.remove(tick);
    };
  }, [
    currentScrollRef,
    enabled,
    onScrollThreshold,
    reducedMotion,
    stageRef,
    targetScrollRef,
    useContainerScroller,
  ]);
}
