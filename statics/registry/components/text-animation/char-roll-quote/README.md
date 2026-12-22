# Character Roll Quote

An editorial mixed-typography display quote inspired by [pensatori-irrazionali.com](https://pensatori-irrazionali.com), where selected uppercase characters randomly roll vertically inside clipped slot-reel tracks using GSAP.

## Dependencies

- `gsap`

## Usage

```tsx
import CharRollQuote from '@/components/text-animation/char-roll-quote';

export default function QuoteSection() {
  return <CharRollQuote intervalMs={900} rollDuration={0.75} />;
}
```
