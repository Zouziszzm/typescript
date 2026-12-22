# Blur Scramble Reveal

Scroll-triggered editorial text animation recreated from [oimachi.co](https://www.oimachi.co/). It combines a staggered line-by-line Gaussian blur + opacity reveal (`filter: blur(10px) -> blur(0px)`, `opacity: 0 -> 1`) with a simultaneous 4-step alphanumeric character scramble on every 2nd character, while preserving inline serif-italic accent phrases (`.is-serif-italic`).

## Mechanics

1. **Two-Pass DOM Splitter (`splitIntoWords` + `groupIntoLines`)**:
   - **Pass 1**: Walks all text nodes inside `[data-text-animate="true"]`, wrapping spaces in `.ta-space`, words in `.ta-word`, and individual characters in `.ta-ch` (`visibility: hidden`, `data-orig="<char>"`).
   - **Pass 2**: Measures each `.ta-word` and `.ta-space` via `getBoundingClientRect().top` and `parentNode`. Starts a new `.ta-line` wrapper whenever the vertical offset changes by `>= 5px` **or** when entering/exiting a nested inline element (such as `<span class="is-serif-italic">`), creating a subtle cascade across both visual lines and styled phrases.
2. **Line Blur + Character Scramble (`ScrollTrigger` at `top 90%`)**:
   - Each `.ta-line` starts at `{ opacity: 0, filter: "blur(10px)" }` and tweens to `{ opacity: 1, filter: "blur(0px)" }` over `1.0s` (`power2.out`) with a `0.15s` stagger per line.
   - At `delay + 0.05s`, odd-indexed or non-alphanumeric characters become immediately visible while even-indexed alphanumeric characters (`i % 2 === 0`) cycle through 4 random case-matched characters over `0.4s` (`0.1s` per flip) before settling on their original glyph.

## Usage

### Multi-Block Scroll Showcase (Default)

```tsx
import BlurScrambleReveal from "@/components/statics/blur-scramble-reveal/component";

export default function EditorialSection() {
  return <BlurScrambleReveal />;
}
```

### Single Heading with `*italic*` Serif Accents

```tsx
import BlurScrambleReveal from "@/components/statics/blur-scramble-reveal/component";

export default function HeroHeading() {
  return (
    <BlurScrambleReveal
      as="h1"
      eyebrow="01 · STUDIO"
      text="Partnering with *ambitious* teams to build relevant digital experiences in the age of prompting."
    />
  );
}
```

### Custom JSX Children

```tsx
import BlurScrambleReveal from "@/components/statics/blur-scramble-reveal/component";

export default function CustomHeading() {
  return (
    <BlurScrambleReveal as="h2">
      Branding, Website &amp; AI Visibility.{" "}
      <span className="is-serif-italic font-serif italic text-[0.93em]">
        Innovation Studio.
      </span>
    </BlurScrambleReveal>
  );
}
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `undefined` | Single-block copy string (supports `*italic*` markers for serif-italic spans). |
| `eyebrow` | `string` | `undefined` | Optional eyebrow label above a single block. |
| `blocks` | `BlurScrambleBlockItem[]` | `OIMACHI_DEFAULT_BLOCKS` | Array of scroll-triggered blocks when rendering in multi-block mode. |
| `children` | `React.ReactNode` | `undefined` | Custom JSX children with arbitrary nested inline spans (`<em>`, `<i>`, `.is-serif-italic`). |
| `as` | `'h1' \| 'h2' \| 'h3' \| 'p' \| 'div'` | `'h2'` | HTML tag rendered in single-block mode. |
| `config` | `Partial<BlurScrambleConfig>` | `DEFAULT_BLUR_SCRAMBLE_CONFIG` | Override `blurAmount` (`10`), `lineDuration` (`1.0`), `lineStagger` (`0.15`), `scrambleDuration` (`0.4`), `scrambleSteps` (`4`), `scramblePattern` (`'every-2nd'`), `triggerOnScroll` (`true`), or `theme`. |
| `replayKey` | `number` | `0` | Increment to re-split and replay the animation. |
| `className` | `string` | `''` | Additional container classes. |

## Dependencies

- `gsap` (`ScrollTrigger`)
