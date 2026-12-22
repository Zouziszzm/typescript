# Project Archive Showcase

Full-page editorial project archive inspired by [gilhuybrecht.com](https://gilhuybrecht.com).

## Features

- **Multi-frame project grid**: Each project spans multiple numbered media frames (`1`, `2`, `3`, ...) with varied editorial aspect ratios.
- **Sibling-aware hover dimming**: Hovering any frame keeps every frame of that same project at full opacity while dimming all other projects to `20%` opacity.
- **Fly-out + FLIP click transition**: Clicking a frame flies surrounding project cards off-screen to the right while smoothly FLIP-morphing the selected project's frames into a sticky case study detail view with staggered text reveals.
- **Keyboard & history friendly**: Press `Escape` or click `Close` to morph back to the full archive grid.

## Usage

```tsx
import ProjectArchiveShowcase from './component';
import { DEFAULT_ARCHIVE_PROJECTS } from './parts/data';

export default function Page() {
  return <ProjectArchiveShowcase projects={DEFAULT_ARCHIVE_PROJECTS} />;
}
```
