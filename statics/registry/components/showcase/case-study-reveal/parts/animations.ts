import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { CaseStudyItem } from './types';

gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText);

const SLOW_START_EASE = 'h2wSlowStart';
const MORPH_EASE = 'h2wMorph';

export function ensureCaseEases() {
  if (!CustomEase.get(SLOW_START_EASE)) {
    CustomEase.create(SLOW_START_EASE, '0.9, 0, 0.58, 1');
  }
  if (!CustomEase.get(MORPH_EASE)) {
    CustomEase.create(MORPH_EASE, '0.46, 0, 0.09, 1');
  }
  return { slowStart: SLOW_START_EASE, morph: MORPH_EASE };
}

export function runGalleryExitTimeline(params: {
  cases: CaseStudyItem[];
  selectedSlotKey: string;
  cardRefs: Record<string, HTMLButtonElement | null>;
  cardWrapperRefs: Record<string, HTMLDivElement | null>;
  fadeDuration: number;
  onComplete: () => void;
}) {
  const { cases, selectedSlotKey, cardRefs, cardWrapperRefs, fadeDuration, onComplete } = params;
  const { slowStart } = ensureCaseEases();
  const outDuration = Math.max(fadeDuration, 0.72);
  const slotKeys = [0, 1].flatMap((copyIdx) => cases.map((c) => `${c.id}__${copyIdx}`));
  const otherKeys = slotKeys.filter((k) => k !== selectedSlotKey);

  const tl = gsap.timeline({ onComplete });

  const clickedCard = cardRefs[selectedSlotKey];
  const selectedLabel = clickedCard?.querySelector<HTMLElement>('.case-card-name');
  if (selectedLabel) {
    tl.to(selectedLabel, { yPercent: 100, duration: outDuration * 0.7, ease: slowStart }, 0);
  }

  otherKeys.forEach((key, idx) => {
    const cardEl = cardRefs[key];
    if (!cardEl) return;
    const wrapperEl = cardWrapperRefs[key];
    const imgBox = cardEl.querySelector<HTMLElement>('.case-img-box');
    const imgInner = cardEl.querySelector<HTMLElement>('.case-img-inner');
    const label = cardEl.querySelector<HTMLElement>('.case-card-name');

    const stagger = Math.min((idx % cases.length) * 0.14, 0.42);
    const dur = Math.max(0.35, outDuration - stagger);

    tl.set(cardEl, { pointerEvents: 'none' }, 0);
    if (wrapperEl) {
      tl.to(
        wrapperEl,
        { scale: 0.7, transformOrigin: '50% 40%', duration: outDuration, ease: slowStart },
        0
      );
    }
    if (imgInner) {
      tl.to(imgInner, { scale: 1.4, duration: outDuration, ease: slowStart }, 0);
    }
    if (imgBox) {
      tl.fromTo(
        imgBox,
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', duration: dur, ease: slowStart },
        stagger
      );
    }
    if (label) {
      tl.to(label, { yPercent: 100, duration: dur, ease: slowStart }, stagger);
    }
  });
}

export function runGalleryEnterAnimation(params: {
  cases: CaseStudyItem[];
  cardRefs: Record<string, HTMLButtonElement | null>;
  cardWrapperRefs: Record<string, HTMLDivElement | null>;
  stageEl: HTMLDivElement | null;
  reducedMotion: boolean;
}): () => void {
  const { cases, cardRefs, cardWrapperRefs, stageEl, reducedMotion } = params;
  const slotKeys = [0, 1].flatMap((copyIdx) => cases.map((c) => `${c.id}__${copyIdx}`));
  const cards = slotKeys
    .map((key) => cardRefs[key])
    .filter((el): el is HTMLButtonElement => Boolean(el));
  if (cards.length === 0) return () => {};

  const { morph } = ensureCaseEases();
  if (reducedMotion) {
    gsap.set(cards, { clearProps: 'opacity,visibility', autoAlpha: 1, pointerEvents: 'auto' });
    return () => {};
  }

  const ctx = gsap.context(() => {
    slotKeys.forEach((key) => {
      const card = cardRefs[key];
      if (!card) return;
      const wrapper = cardWrapperRefs[key];
      const imgBox = card.querySelector<HTMLElement>('.case-img-box');
      const imgInner = card.querySelector<HTMLElement>('.case-img-inner');
      const label = card.querySelector<HTMLElement>('.case-card-name');
      if (wrapper) gsap.set(wrapper, { clearProps: 'transform' });
      if (imgBox) gsap.set(imgBox, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
      if (imgInner) gsap.set(imgInner, { clearProps: 'transform' });
      if (label) gsap.set(label, { yPercent: 0 });
    });

    gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 24, pointerEvents: 'none' },
      { autoAlpha: 1, y: 0, pointerEvents: 'auto', duration: 0.65, stagger: 0.03, ease: morph, clearProps: 'y' }
    );
  }, stageEl ?? undefined);

  return () => ctx.revert();
}

export function setupCaseHeroEnter(params: {
  stageEl: HTMLDivElement;
  heroImgEl: HTMLDivElement;
  heroInnerImg: HTMLImageElement | null;
  heroLeftEl: HTMLDivElement;
  descSectionEl: HTMLDivElement;
  descTextEl: HTMLParagraphElement;
  fromRect: DOMRect | null;
  transitionDuration: number;
  useContainerScroller: boolean;
  reducedMotion: boolean;
  onTransitionDone: () => void;
  onBriefEnter: () => void;
}): () => void {
  const {
    stageEl,
    heroImgEl,
    heroInnerImg,
    heroLeftEl,
    descSectionEl,
    descTextEl,
    fromRect,
    transitionDuration,
    useContainerScroller,
    reducedMotion,
    onTransitionDone,
    onBriefEnter,
  } = params;

  const { morph } = ensureCaseEases();
  let split: SplitText | null = null;

  const ctx = gsap.context(() => {
    const revealEls = heroLeftEl.querySelectorAll<HTMLElement>('[data-hero-reveal]');

    if (reducedMotion) {
      gsap.set(heroImgEl, { clearProps: 'all', autoAlpha: 1 });
      if (heroInnerImg) gsap.set(heroInnerImg, { scale: 1 });
      gsap.set(revealEls, { autoAlpha: 1 });
      gsap.set(descTextEl, { autoAlpha: 1 });
      onTransitionDone();
      return;
    }

    if (fromRect) {
      const toRect = heroImgEl.getBoundingClientRect();
      const dx = fromRect.left - toRect.left;
      const dy = fromRect.top - toRect.top;
      const sx = toRect.width > 0 ? fromRect.width / toRect.width : 1;
      const sy = toRect.height > 0 ? fromRect.height / toRect.height : 1;

      gsap.fromTo(
        heroImgEl,
        { x: dx, y: dy, scaleX: sx, scaleY: sy, transformOrigin: 'top left', autoAlpha: 1 },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: transitionDuration,
          ease: morph,
          clearProps: 'transform',
          onComplete: () => {
            onTransitionDone();
            ScrollTrigger.refresh();
          },
        }
      );

      if (heroInnerImg) {
        gsap.fromTo(
          heroInnerImg,
          { scale: 1.15 },
          { scale: 1, duration: transitionDuration, ease: morph }
        );
      }
    } else {
      gsap.fromTo(
        heroImgEl,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: transitionDuration,
          ease: morph,
          onComplete: () => {
            onTransitionDone();
            ScrollTrigger.refresh();
          },
        }
      );
    }

    gsap.set(revealEls, { autoAlpha: 0 });
    gsap.to(revealEls, {
      autoAlpha: 1,
      duration: 0.85,
      stagger: 0.08,
      delay: 0.35,
      ease: 'power2.out',
    });

    split = SplitText.create(descTextEl, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'case-desc-line',
    });

    gsap.set(descTextEl, { autoAlpha: 1 });
    gsap.set(split.lines, { yPercent: 110, opacity: 0 });

    ScrollTrigger.create({
      trigger: descSectionEl,
      scroller: useContainerScroller ? stageEl : undefined,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        onBriefEnter();
        if (!split) return;
        gsap.to(split.lines, {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.065,
          ease: morph,
        });
      },
    });

    ScrollTrigger.refresh();
  }, stageEl);

  return () => {
    split?.revert();
    ctx.revert();
  };
}
