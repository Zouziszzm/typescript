# Spatial Tile Nav

A spatial page-tile navigation inspired by [brandonyasin.com](https://brandonyasin.com), built with **GSAP** and **Tailwind CSS** using original `STATIC'S STUDIO` editorial imagery and copy.

## Features

- **Spatial Page-Tile Switcher**: Clicking `MENU` scales down (`0.75`) and horizontally clips (`--cut: 37.4%`) the active viewport into a live card while fanning out sibling route preview tiles (`cases`, `archive`, `about`) over a warm olive-taupe backdrop (`#6b7356`).
- **Hover Parallax & Tile Expansion**: Hovering a sibling tile shifts the horizontal track with GSAP to reveal neighboring tiles; clicking any tile smoothly expands it to full viewport (`--cut: 100%`, `scale: 1`) and switches the active route.
- **Fixed Transparent 14-Column Header**: Pinned over scrolling content with stacked brand/badge intro (`SITE OF THE DAY` → `STATIC'S / STUDIO`), custom `St.` signature SVG, `MENU` / `CONTACT` triggers, and a responsive condensed mobile bar.
- **Time-Travel Dial & Contact Modal**: Clicking the circular header dial offsets `LOCAL TIME` and reveals `TIME TRAVEL ✕` to reset; clicking `CONTACT` opens a full-stage `#6b7356` inquiry overlay with `Client / Talent / Email` tabs and `Escape` support.
