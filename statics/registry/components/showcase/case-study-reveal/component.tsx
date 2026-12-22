'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import {
  ensureCaseEases,
  runGalleryEnterAnimation,
  runGalleryExitTimeline,
  setupCaseHeroEnter,
} from './parts/animations';
import { CaseDetailView } from './parts/case-detail-view';
import { DEFAULT_CASE_STUDIES, DEFAULT_CASE_STUDY_CONFIG } from './parts/data';
import { GalleryView } from './parts/gallery-view';
import { CaseHeaderBar } from './parts/header-bar';
import type { CaseStudyItem, CaseStudyRevealConfig, CaseStudyRevealProps } from './parts/types';
import { useCaseVerticalScroll, useGalleryScroll } from './parts/use-smooth-scroll';

export default function CaseStudyReveal({
  cases = DEFAULT_CASE_STUDIES,
  defaultActiveId = null,
  activeId: controlledActiveId,
  onActiveIdChange,
  brandLabel = '',
  fullPage = false,
  onExitFullPage,
  config: configOverrides,
  className = '',
}: CaseStudyRevealProps) {
  const config: CaseStudyRevealConfig = useMemo(
    () => ({ ...DEFAULT_CASE_STUDY_CONFIG, ...configOverrides }),
    [configOverrides]
  );

  const useContainerScroller = fullPage || !config.useWindowScroll;

  const [internalActiveId, setInternalActiveId] = useState<string | null>(defaultActiveId);
  const activeId = controlledActiveId !== undefined ? controlledActiveId : internalActiveId;

  const setActiveId = useCallback(
    (next: string | null) => {
      if (controlledActiveId === undefined) setInternalActiveId(next);
      onActiveIdChange?.(next);
    },
    [controlledActiveId, onActiveIdChange]
  );

  const selectedCase: CaseStudyItem | null = useMemo(
    () => cases.find((c) => c.id === activeId) ?? null,
    [cases, activeId]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const galleryTrackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardWrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardImgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const heroImgFrameRef = useRef<HTMLDivElement | null>(null);
  const heroImgElRef = useRef<HTMLImageElement | null>(null);
  const heroLeftRef = useRef<HTMLDivElement | null>(null);
  const descSectionRef = useRef<HTMLDivElement | null>(null);
  const descTextRef = useRef<HTMLParagraphElement | null>(null);

  const pendingFlipRectRef = useRef<DOMRect | null>(null);
  const isTransitioningRef = useRef(false);
  const didDragRef = useRef(false);
  const galleryScrollTargetRef = useRef(0);
  const galleryScrollCurrentRef = useRef(0);
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const [hasScrolledBrief, setHasScrolledBrief] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resetScrollPosition = useCallback(() => {
    targetScrollRef.current = 0;
    currentScrollRef.current = 0;
    if (useContainerScroller) {
      if (stageRef.current) stageRef.current.scrollTop = 0;
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [useContainerScroller]);

  useEffect(() => {
    if (!fullPage) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [fullPage]);

  useGalleryScroll({
    enabled: selectedCase === null,
    cases,
    trackRef: galleryTrackRef,
    cardRefs,
    cardWrapperRefs,
    scrollTargetRef: galleryScrollTargetRef,
    scrollCurrentRef: galleryScrollCurrentRef,
    isTransitioningRef,
    didDragRef,
    reducedMotion,
  });

  const handleScrollThreshold = useCallback(() => setHasScrolledBrief(true), []);

  useCaseVerticalScroll({
    enabled: selectedCase !== null,
    useContainerScroller,
    stageRef,
    targetScrollRef,
    currentScrollRef,
    onScrollThreshold: handleScrollThreshold,
    reducedMotion,
  });

  const handleSelectCase = useCallback(
    (item: CaseStudyItem, slotKey: string) => {
      if (didDragRef.current || isTransitioningRef.current || activeId === item.id) return;

      const clickedImgEl = cardImgRefs.current[slotKey];
      if (clickedImgEl) {
        pendingFlipRectRef.current = clickedImgEl.getBoundingClientRect();
      }

      if (reducedMotion) {
        setActiveId(item.id);
        return;
      }

      isTransitioningRef.current = true;
      runGalleryExitTimeline({
        cases,
        selectedSlotKey: slotKey,
        cardRefs: cardRefs.current,
        cardWrapperRefs: cardWrapperRefs.current,
        fadeDuration: config.fadeDuration,
        onComplete: () => {
          setHasScrolledBrief(false);
          setActiveId(item.id);
        },
      });
    },
    [activeId, cases, config.fadeDuration, reducedMotion, setActiveId]
  );

  const handleBackToGallery = useCallback(() => {
    if (isTransitioningRef.current) return;
    pendingFlipRectRef.current = null;

    if (reducedMotion) {
      resetScrollPosition();
      setActiveId(null);
      return;
    }

    const { morph } = ensureCaseEases();
    isTransitioningRef.current = true;

    const targets = [heroLeftRef.current, heroImgFrameRef.current, descSectionRef.current].filter(
      Boolean
    );

    gsap.to(targets, {
      autoAlpha: 0,
      duration: 0.35,
      ease: morph,
      onComplete: () => {
        resetScrollPosition();
        setHasScrolledBrief(false);
        setActiveId(null);
        isTransitioningRef.current = false;
      },
    });
  }, [reducedMotion, resetScrollPosition, setActiveId]);

  useEffect(() => {
    if (selectedCase !== null) return;
    return runGalleryEnterAnimation({
      cases,
      cardRefs: cardRefs.current,
      cardWrapperRefs: cardWrapperRefs.current,
      stageEl: stageRef.current,
      reducedMotion,
    });
  }, [cases, reducedMotion, selectedCase]);

  useLayoutEffect(() => {
    if (!selectedCase) return;
    const stageEl = stageRef.current;
    const heroImgEl = heroImgFrameRef.current;
    const heroLeftEl = heroLeftRef.current;
    const descSectionEl = descSectionRef.current;
    const descTextEl = descTextRef.current;
    if (!stageEl || !heroImgEl || !heroLeftEl || !descSectionEl || !descTextEl) return;

    resetScrollPosition();
    const fromRect = pendingFlipRectRef.current;
    pendingFlipRectRef.current = null;

    return setupCaseHeroEnter({
      stageEl,
      heroImgEl,
      heroInnerImg: heroImgElRef.current,
      heroLeftEl,
      descSectionEl,
      descTextEl,
      fromRect,
      transitionDuration: config.transitionDuration,
      useContainerScroller,
      reducedMotion,
      onTransitionDone: () => {
        isTransitioningRef.current = false;
      },
      onBriefEnter: () => setHasScrolledBrief(true),
    });
  }, [
    config.transitionDuration,
    reducedMotion,
    resetScrollPosition,
    selectedCase,
    useContainerScroller,
  ]);

  return (
    <div
      ref={stageRef}
      className={`case-stage-scroll ${
        fullPage
          ? 'fixed inset-0 z-50 overflow-y-auto'
          : `relative ml-[calc(50%-50vw)] w-screen ${!selectedCase ? '-mb-12 sm:-mb-20' : ''}`
      } overflow-x-clip font-sans select-none ${className}`}
      style={{ backgroundColor: config.bgColor, color: config.inkColor }}
    >
      <style>{`
        .case-stage-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .case-stage-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
      `}</style>

      <div className="relative z-10 w-full">
        <CaseHeaderBar
          selectedCase={selectedCase}
          totalCases={cases.length}
          brandLabel={brandLabel}
          fullPage={fullPage}
          config={config}
          onBack={handleBackToGallery}
          onExitFullPage={onExitFullPage}
        />

        {!selectedCase && (
          <GalleryView
            cases={cases}
            config={config}
            fullPage={fullPage}
            trackRef={galleryTrackRef}
            cardRefs={cardRefs}
            cardWrapperRefs={cardWrapperRefs}
            cardImgRefs={cardImgRefs}
            onSelectCase={handleSelectCase}
          />
        )}

        {selectedCase && (
          <CaseDetailView
            selectedCase={selectedCase}
            config={config}
            hasScrolledBrief={hasScrolledBrief}
            heroLeftRef={heroLeftRef}
            heroImgFrameRef={heroImgFrameRef}
            heroImgElRef={heroImgElRef}
            descSectionRef={descSectionRef}
            descTextRef={descTextRef}
          />
        )}
      </div>
    </div>
  );
}
