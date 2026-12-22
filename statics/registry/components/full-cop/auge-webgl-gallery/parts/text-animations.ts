import gsap from 'gsap';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function scrambleTextElement(
  el: HTMLElement,
  targetText: string,
  durationSec: number,
  delaySec = 0
): () => void {
  const state = { progress: 0 };
  let cancelled = false;

  const tween = gsap.to(state, {
    progress: 1,
    duration: durationSec,
    delay: delaySec,
    ease: 'none',
    onUpdate: () => {
      if (cancelled) return;
      const locked = Math.floor(state.progress * targetText.length);
      let out = '';
      for (let i = 0; i < targetText.length; i++) {
        const ch = targetText[i];
        if (ch === ' ' || i < locked) {
          out += ch;
        } else {
          out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      el.textContent = out;
    },
    onComplete: () => {
      if (!cancelled) el.textContent = targetText;
    },
  });

  return () => {
    cancelled = true;
    tween.kill();
    el.textContent = targetText;
  };
}

export function animateCardTextReveal(
  titleLines: (HTMLSpanElement | null)[],
  categoryEl: HTMLSpanElement | null,
  lineTexts: string[],
  categoryText: string,
  show: boolean,
  reducedMotion: boolean
): { tweens: gsap.core.Tween[]; cancels: (() => void)[] } {
  const targets: { el: HTMLSpanElement; text: string }[] = [];

  titleLines.forEach((el, idx) => {
    if (el) targets.push({ el, text: lineTexts[idx] ?? '' });
  });
  if (categoryEl) {
    targets.push({ el: categoryEl, text: categoryText });
  }

  const tweens: gsap.core.Tween[] = [];
  const cancels: (() => void)[] = [];

  if (show) {
    targets.forEach((entry, idx) => {
      const delay = idx * 0.06;
      if (!reducedMotion) {
        cancels.push(scrambleTextElement(entry.el, entry.text, 0.34, delay));
      } else {
        entry.el.textContent = entry.text;
      }
      tweens.push(
        gsap.to(entry.el, {
          yPercent: 0,
          duration: reducedMotion ? 0 : 0.42,
          delay,
          ease: 'expo.out',
        })
      );
    });
  } else {
    [...targets].reverse().forEach((entry, idx) => {
      entry.el.textContent = entry.text;
      tweens.push(
        gsap.to(entry.el, {
          yPercent: 110,
          duration: reducedMotion ? 0 : 0.24,
          delay: idx * 0.03,
          ease: 'expo.out',
        })
      );
    });
  }

  return { tweens, cancels };
}
