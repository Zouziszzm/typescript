# Focus Shift Nav

An architectural navigation bar inspired by `lpas.com`, featuring a 5-segment GSAP-animated focus switcher pill, a morphing two-line `Menu`/`Close` button, and a full-screen frosted overlay with blur-to-sharp entrance and sibling-blur hover interactions.

## Features

- **5-Segment Focus Switcher (`Shift your focus`)**: Expands the active or hovered segment to `130px` while collapsing sibling segments to `20px` color strips via GSAP `gridTemplateColumns`.
- **Morphing Menu/Close Button**: Animates two SVG strokes into an `X` while inverting the frosted pill from dark translucent to crisp white.
- **Full-Screen Frosted Overlay**: Slides up with `power4.inOut`, reveals display links from `blur(5px)` to sharp, and blurs sibling items (`blur(2px)`) on hover.
- **Scroll-Aware Top Bar**: Smoothly fades out the logo and focus switcher when scrolled past `10px`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `brandName` | `string` | `'STATICS'` | Top-left wordmark label |
| `showFocusPill` | `boolean` | `false` | Shows the 5-segment focus switcher pill in the top bar when `true` |
| `markets` | `FocusMarket[]` | `DEFAULT_MARKETS` | Focus segments for the switcher pill and main menu |
| `activeMarketId` | `string` | `'housing'` | Controlled active market ID |
| `onMarketChange` | `(market: FocusMarket) => void` | `undefined` | Callback when a market segment is selected |
| `exploreLinks` | `NavLinkItem[]` | `DEFAULT_EXPLORE_LINKS` | Links under the Explore section |
| `companyLinks` | `NavLinkItem[]` | `DEFAULT_COMPANY_LINKS` | Links under the Company section |
| `socialLinks` | `NavLinkItem[]` | `DEFAULT_SOCIAL_LINKS` | Footer social links with dual-line underline sweep |
| `onNavigate` | `(href: string, label: string) => void` | `undefined` | Optional navigation callback |
| `contained` | `boolean` | `false` | Uses `position: absolute` instead of `fixed` for embedded previews |
| `scrollContainerRef` | `React.RefObject<HTMLElement \| null>` | `undefined` | Custom scroll container for scroll-fade behavior |

## Dependencies

- `gsap`
