## Root causes

1. **Invisible skeleton.** `PortfolioModal` wrapped the `@defer` body in a container whose
   `opacity` was `0` until the fly animation finished and `showContent` flipped. The skeleton
   lived inside it, so it was never visible while loading. Fix: nothing above the skeleton gates
   its visibility; only the details animate in (`MoveAnimator`, staggered `[data-reveal]`).
2. **Maroon tint.** Volt declares `--color-card` and `--color-border` with
   `color-mix(in oklch, ...)`. The palette tokens are near-neutral, so the result is achromatic
   with hue `none`, which browsers paint as hue 0 (red). Fix: re-declare both (and
   `--color-input`) in `src/styles.css` with `@theme inline` (card = `var(--surface)`, borders
   mixed in oklab).
3. **Empty modal areas.** The dialog was a fixed `min(90vh, 800px)`. Fix: the body is laid out
   at its final width inside the shell; the shell height is the measured content height clamped
   to a min/max, and a `ResizeObserver` eases it to the new height.
4. **Navbar.** Opening a Volt menu pins `<html>` with `position: fixed; top: -Npx`, so
   `scrollY` reads `0` and the bar fell back to its transparent top-of-page look; the locale
   navigation then reset the scroll to the top. Fix: observe a marker at the top of the
   document (it moves with the pinned `<html>`), and restore the scroll offset after the
   locale navigation.

## Decisions

- Dogfooding: `MoveAnimator`, `moveInView`, `VoltSkeleton`, `VoltSpinner`, Lumen icons only.
- No new Glossa keys: the contact form reuses `contact.*`; link pills use the link labels.
- Reduced motion is handled by `MoveAnimator`/Tailwind `motion-reduce`.

## Risks / rollback

Pure front-end change; revert the PR to roll back.
