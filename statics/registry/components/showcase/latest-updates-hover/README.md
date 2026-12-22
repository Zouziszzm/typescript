# Latest Updates Hover

An editorial updates list component inspired by `lpas.com`, featuring smooth title indentation, dual-arrow pill expansion, and a cursor-tracking chamfered image stack with stacked GSAP curtain-wipe reveals.

## Features

- **Title Indent on Hover**: Row titles smoothly slide right (`padding-left: 20px`) with `cubic-bezier(0, 0, 0.13, 0.99)`.
- **Dual-Arrow Pill**: Circular button (`27px`) widens into a pill (`37px`) on hover while the primary arrow exits right and a secondary arrow sweeps in from the left.
- **Chamfered Floating Image Stack**: A `330px × 210px` container with a `30px` bottom-right chamfered corner (`clip-path`) tracks cursor Y via `gsap.quickTo` (`power4.out`).
- **Stacked Curtain-Wipe Reveal**: Each hovered row appends a masked image layer that animates from opposite Y offsets (`translateY(-100%)` wrapper + `translateY(90%)` image) to `0` with `expo.inOut`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | `string` | `'Latest updates'` | Section heading above the list |
| `items` | `UpdateItem[]` | `DEFAULT_UPDATES` | List of update rows with title, excerpt, date, and image |
| `ctaLabel` | `string` | `'All news'` | Label for the bottom arrow link |
| `ctaHref` | `string` | `'#latest'` | Destination URL for the bottom CTA |
| `onItemClick` | `(item: UpdateItem) => void` | `undefined` | Optional click handler for update rows |
| `onCtaClick` | `() => void` | `undefined` | Optional click handler for the bottom CTA |
| `className` | `string` | `''` | Additional classes for the root section |

## Dependencies

- `gsap`
