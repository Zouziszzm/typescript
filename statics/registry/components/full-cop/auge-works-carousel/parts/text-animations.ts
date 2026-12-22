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
