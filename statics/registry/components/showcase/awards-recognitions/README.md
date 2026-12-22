# Awards & Recognitions

Interactive awards and recognitions table with directional clip-path certificate reveals inspired by [bleibtgleich.dev](https://bleibtgleich.dev).

## How It Works

- Lists recognitions by year, platform, project, and certificate ID.
- Hovering or focusing any row increments a shared `zIndex` counter so newly revealed certificates layer cleanly on top of previous ones.
- Animates the certificate card from `clip-path: inset(100% 0% 0% 0%)` and `scale: 0.9` to `inset(0% 0% 0% 0%)` and `scale: 1` over `0.4s` (`Out` ease), then wipes out upward (`inset(0% 0% 100% 0%)`) on leave.
- Respects `prefers-reduced-motion` and supports keyboard focus navigation.
