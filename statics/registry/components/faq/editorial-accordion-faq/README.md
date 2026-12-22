# Editorial Accordion FAQ

Two-column editorial FAQ accordion with a bottom-origin `scaleY` background wipe on hover and active states, vertical arrow flip, and GSAP height reveal.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `'FAQ'` | Uppercase section marker label |
| `headline` | `string` | `'Frequently asked questions'` | Section display headline |
| `groups` | `FaqGroup[]` | `DEFAULT_FAQ_GROUPS` | Categorized FAQ groups |
| `defaultOpenIds` | `string[]` | `[]` | Initially expanded item IDs |
| `config` | `Partial<EditorialFaqConfig>` | `DEFAULT_FAQ_CONFIG` | Theme, multi-open, and timing overrides |
