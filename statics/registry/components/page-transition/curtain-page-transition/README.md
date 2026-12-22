# Curtain Page Transition

GSAP `CustomEase` (`M0,0 C0.496,0.004 0,1 1,1`) full-stage curtain wipe and parallax page transition sweeping `yPercent: 100 → 0 → -100` between routes.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `scenes` | `[PageSceneData, PageSceneData]` | `DEFAULT_TRANSITION_SCENES` | Two route views to transition between |
| `config` | `Partial<CurtainPageTransitionConfig>` | `DEFAULT_TRANSITION_CONFIG` | Mode (`curtain-wipe` / `slide-reveal`), duration, parallax ratio, and theme |
