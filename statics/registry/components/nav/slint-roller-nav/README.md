# Slint Roller Nav

A brutalist collapsible navigation drawer inspired by [safds.com](https://safds.com), built with **GSAP** and **`styled-components`**.

## Features

- **Dual-Cell Brutalist Header Box**: Left condensed SVG logo cell (`SAFDS`) + right vertically-split `MENU` and `CART` action triggers with vertical hover-text roll (`hover-text__current` / `hover-text__next`).
- **Hover & Click GSAP Expansion**: Smoothly animates the dropdown holder height (`expo.inOut`), staggers menu rows (`STOREFRONT`, `SERVICES`, `CULTURE`, `EVENTS`, `BIOGRAPHY`, `FAQ`, `REACH`), and reveals stroke-drawn corner arrows (`↳` and `✕`).
- **Horizontal Barber-Pole Slanted Roller Track**: A 20px bordered track at the bottom of the dropdown with repeating diagonal stripes that roll continuously from right to left using GSAP.
- **`styled-components` Theme Variants**: Switch between `SAFDS MONO`, `ARCHIVE CREAM`, `OBSIDIAN INVERT`, and `SIGNAL HAZARD`, plus live GSAP speed and geometry scrubbers in the Tweak Station.

