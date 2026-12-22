# Auge WebGL Gallery

A full-screen (`h-screen`) WebGL2 studio home page component inspired by [auge-xp.com](https://auge-xp.com), built with **GSAP**, **Tailwind CSS**, and a custom two-pass **WebGL2** (`#version 300 es`) post-processing shader.

## Features

- **Full-Page Editorial Layout (`60% / 40%`)**:
  - **Top `60%`**: Infinite virtualized horizontal WebGL2 image strip (`3 × N` cards) with a dynamic staircase height curve (`60% → 70% → 80% → 90% → 100%` on desktop, `80% → 90% → 100%` on mobile) and inner horizontal parallax (`-inset-x-[15%]`).
  - **Bottom `40%`**: Monumental display wordmark pinned bottom-left with staggered letter-reveal animation, paired with a scramble-revealed studio heading and editorial bio on the right.
- **Hover-Only Masked Scramble Reveal (Non-Clickable)**:
  - Card titles and categories remain masked (`translateY(110%)`) until hovered, then slide up with a character-scramble animation while the hovered image smoothly zooms in. Clicking an image intentionally performs no action.
- **Two-Pass WebGL2 Distortion**:
  - **Velocity Bow**: Horizontal scroll/drag velocity bends the image strip with a smooth `sin` bow curve and subtle chromatic edge dispersion.
  - **Pointer Spotlight Lens**: Subtle radial magnification follows the cursor.
- **Direction-Locked Wheel & Drag + `Back` Button**:
  - Wheel and pointer drag gestures inside the `h-screen` stage steer the carousel and flip direction (`passive: false`), while a high `z-index` **Back** button smoothly scrolls back to the top of the page.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `AugeGalleryItem[]` | `DEFAULT_AUGE_GALLERY_ITEMS` | Array of gallery items (`id`, `titleLines`, `category`, `imageUrl`, `imageAlt`). |
| `wordmark` | `string` | `"STATICS"` | Monumental display wordmark in the bottom-left. |
| `studioHeading` | `string` | `"STATICS STUDIO©"` | Scramble-revealed heading above the bio. |
| `studioBio` | `string` | `DEFAULT_STUDIO_BIO` | Editorial bio paragraph in the bottom-right column. |
| `footerMeta` | `string` | `DEFAULT_FOOTER_META` | Bottom-left metadata line. |
| `showBackButton` | `boolean` | `true` | Renders the floating high `z-index` Back button in the top-right corner. |
| `backButtonLabel` | `string` | `"Back"` | Label text for the floating Back button. |
| `onBackClick` | `() => void` | `window.scrollTo({ top: 0, behavior: 'smooth' })` | Custom click handler for the Back button. |
| `className` | `string` | `""` | Additional classes for the outer `h-screen` section. |

## Dependencies

- `gsap`
