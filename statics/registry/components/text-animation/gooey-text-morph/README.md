# Gooey Text Morph

SVG `feGaussianBlur` + `feColorMatrix` liquid text morph reveal and phrase-switching animation inspired by [bleibtgleich.dev](https://bleibtgleich.dev).

## How It Works

- Splits headings into lines using GSAP `SplitText`.
- Assigns each line a scoped SVG `<filter>` containing `feGaussianBlur` (`stdDeviation: 50 -> 0`) and `feColorMatrix` (`amp: 20 -> 1`, `off: -8 -> 0`).
- During the final 35% of the blur resolve, the alpha-contrast matrix returns to identity (`1 / 0`) and clears the inline filter so typography renders razor-sharp.
- Supports interactive phrase/tab morphing (`hide` -> `reveal`), visibility toggling, and `IntersectionObserver` scroll reveals, while respecting `prefers-reduced-motion`.
