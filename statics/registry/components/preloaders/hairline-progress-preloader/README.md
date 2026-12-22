# Hairline Progress Preloader

An editorial preloader and home-stage reveal inspired by [giordanobetti.com](https://giordanobetti.com). Features a 3-row, 4-column `#171717` loading screen with a 1px horizontal progress track, an inverted white `000%`–`100%` badge riding the leading tip, live asset path cycling, and a GSAP-choreographed transition into a `16:9` hero stage with masked word-by-word typography reveals.

## Dependencies

- `gsap`

## Usage

```tsx
import HairlineProgressPreloader from '@/components/preloaders/hairline-progress-preloader';

export default function HomePage() {
  return <HairlineProgressPreloader />;
}
```
