# Stager Roll Proj

Editorial numbered project showcase list styled for the `#fbf9f5` light canvas. Each row displays a monospaced index, uppercase title, and date column at rest, then expands on hover into a continuously scrolling diagonal-stripe track with 5 staggered `clip-path` thumbnail reveals.

## Features

- **Rolling Diagonal-Stripe Track**: Seamless SVG parallelogram pattern that pauses at rest and scrolls infinitely (`20s linear` default) on hover.
- **Staggered Clip-Path Reveal**: Five right-aligned thumbnails animate from `inset(0 0 100% 0)` to `inset(0 0 0 0)` with staggered delays.
- **Interactive Tweak Station**: Live controls for presets (`OXBLOOD ARCHIVE`, `OBSIDIAN ROLL`, `SIGNAL CRIMSON`), hex colors, track direction/speed, stripe opacity, stagger delay, reveal duration, row padding, and thumbnail dimensions, plus a `PIN ROW 01` toggle to inspect the hover state while tweaking.
- **Mobile Accordion Mode**: Below `640px`, tapping a row toggles the active state, rotating the chevron and revealing a horizontally scrollable image strip.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `StagerRollItem[]` | `DEFAULT_STAGER_ROLL_ITEMS` | Array of numbered project items with up to 5 thumbnail images each. |
| `dateLabel` | `string` | `"Project Date:"` | Label rendered above the date on each row. |
| `accentColor` | `string` | `"#6d1e1a"` | Optional override for the rolling diagonal-stripe hover track color. |
| `defaultActiveId` | `string` | `undefined` | Optional item `id` to keep pinned in its active/hovered state initially. |
| `showTweakStation` | `boolean` | `true` | Whether to render the interactive Tweak Station below the list. |
| `className` | `string` | `undefined` | Optional class name appended to the root `<section>`. |

## Usage

```tsx
import StagerRollProj from "@/components/statics/stager-roll-proj";

export default function ProjectsSection() {
  return <StagerRollProj showTweakStation={false} />;
}
```
