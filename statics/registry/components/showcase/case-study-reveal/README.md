# Case Study Reveal

Editorial case-study gallery-to-hero transition and scroll-triggered overview reveal inspired by `brandonyasin.com/cases/copenhagen-fashion-week`.

## Behavior

1. **Gallery Strip**: Warm `#f8f6f2` paper surface with a bottom-aligned horizontal row of `396:496` case cards and dual-span hover rollover labels.
2. **Case Selection Transition**: Clicking a card fades sibling cards out (`opacity`, `y`, `scale` stagger), FLIP-transitions the selected card's media frame into the right-hand 6-column hero slot, and staggers in the left-hand sticky metadata column.
3. **Scroll-Triggered Overview**: Scrolling down reveals the editorial statement below via `GSAP` `SplitText` (`mask: 'lines'`) and `ScrollTrigger`, stopping cleanly after the overview block.

## Props

- `cases?: CaseStudyItem[]` — Case items to display in the gallery and hero.
- `defaultActiveId?: string | null` — Initial active case ID for uncontrolled usage.
- `activeId?: string | null` — Controlled active case ID (`null` shows the gallery).
- `onActiveIdChange?: (id: string | null) => void` — Callback when a case is selected or closed.
- `brandLabel?: string` — Top-left header label in gallery mode.
- `config?: Partial<CaseStudyRevealConfig>` — Theme colors, durations, and `useWindowScroll` toggle.
