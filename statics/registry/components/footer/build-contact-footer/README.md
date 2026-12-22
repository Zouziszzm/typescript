# Build Contact Footer

A full-page editorial contact section inspired by [pensatori-irrazionali.com](https://pensatori-irrazionali.com). Features stacked perspective `"BUILD"` display typography where the `"I"` stem detaches on scroll, rotates 90°, and morphs into a clickable `"CONTACT US"` button.

## Dependencies

- `gsap` (`gsap/ScrollTrigger`)

## Usage

```tsx
import BuildContactFooter from '@/components/footer/build-contact-footer';

export default function ContactSection() {
  return (
    <BuildContactFooter
      eyebrowLeft="Contact"
      eyebrowRight="2026"
      ctaLabel="CONTACT US"
      ctaHref="/contact"
    />
  );
}
```
