# Auge Works Carousel

Full-screen infinite vertical WebGL2 works index inspired by [auge-xp.com/works](https://auge-xp.com/works).

## Features

- **Alternating Light/Dark Curtain Wipes**: Full-screen background curtains (`#f5f2eb` / `#141414`) wipe upward across each cycle with hardware `difference` blend typography.
- **2-Slot Center Hero Media Reveal**: Centered 16:10 hero media wipes vertically from the bottom with counter-scaled imagery, outgoing cover darkening, and hover zoom.
- **Curved Left Thumbnail Rail**: Distant project thumbnails scale down and follow a curved horizontal trajectory before tucking behind the active hero.
- **Staggered Vertical Expansion**: Rows near the center spread open around the hero media while distant rows pack into a tight index.
- **Scramble Typography & Category Reveal**: Active project category masks and scrambles in on settle; hovering any row scrambles its title.
- **WebGL2 Post-Processing Pass**: Vertical scroll velocity bow (`uCurve`), pointer lens distortion (`uPointer`), and click pulse ripple (`uPulse`).
- **Physics & Controls**: Wheel gesture step-snapping, damped spring settle, vertical drag with momentum, click-to-focus any row, and optional 5s auto-advance.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `AugeWorkItem[]` | `DEFAULT_AUGE_WORKS_ITEMS` | Works projects displayed in the vertical index. |
| `viewProjectLabel` | `string` | `'View Project'` | Accessible label for the center hero media. |
| `autoAdvance` | `boolean` | `true` | Automatically advances 1 project every 5s when idle. |
| `hoverDistortion` | `boolean` | `true` | Applies the WebGL2 pointer lens distortion on hover. |
| `curtainWipe` | `boolean` | `true` | Alternates light and dark full-screen curtain backgrounds per cycle. |
| `onProjectClick` | `(item, index) => void` | `undefined` | Called when the centered project media is clicked. |
| `className` | `string` | `''` | Optional class names for the outer stage container. |
