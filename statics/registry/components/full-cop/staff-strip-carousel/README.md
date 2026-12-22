# Staff Strip Carousel

A full-viewport horizontal strip-scroll carousel inspired by `mariavasilyeva.com`, featuring an 8-line architectural staff grid, a center playhead with proximity-driven collage bloom and scatter physics, inertia wheel/drag scrolling, and an upward `clip-path` project picker drawer.

## Features

- **Wheel & Drag Inertia**: Scroll vertically or horizontally with mouse wheel/trackpad, or drag across the viewport with momentum release.
- **Proximity Collage Bloom**: As a project passes through the center playhead, its tiles smoothly scale up (`1.35x–1.9x`) and scatter along seeded vertical and horizontal offsets into an editorial collage.
- **Cursor Hover Lift**: Hovering non-focused tiles gently scales and lifts them above neighboring tiles.
- **Clip-Path Project Picker**: Hovering or clicking the bottom project title reveals a `clip-path` drawer with wide letter-spacing hover transitions and smooth jump-to-project scrolling.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `projects` | `StripProject[]` | `DEFAULT_STRIP_PROJECTS` | Array of projects with tile images |
| `ctaLabel` | `string` | `'View Project'` | Label for the bottom-right project link |
| `onSelectProject` | `(project: StripProject) => void` | `undefined` | Optional click handler for the active project link |
| `className` | `string` | `''` | Additional classes for the root container |
