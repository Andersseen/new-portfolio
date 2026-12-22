---
name: apple-fluid-ui
description: Apple-style fluid motion, depth and typography for this portfolio, built with Angular Movement, Volt UI and Lumen Icons. Use when creating, improving or reviewing the look, feel, animation, gestures, hover/press feedback, modals, sheets, translucency or type of any UI in this repo.
---

# Apple-style fluid UI for this portfolio

Adapted from Emil Kowalski's `apple-design` skill (MIT, see `LICENSE`), which distils Apple's
WWDC design talks. Library facts below were checked against `angular-movement` 1.7.0;
re-check them after an upgrade.

**The idea:** an interface feels alive when it responds at once, moves from where it *is*,
comes from where it was *opened*, and can be changed mid-flight. Smooth means calm and
continuous, not slow and not more animated.

## Boundaries

- Keep the core: bento grid, cards that expand into modals, drag to reorder, runtime palettes,
  three locales. Refine these; do not replace them.
- Motion: `angular-movement`, or plain CSS for simple colour/shadow/opacity states. Never
  Motion/Framer Motion, GSAP or `@angular/animations`.
- Controls: `@voltui/components`. Icons: `lumen-icons/<name>`, sizes 12/14/16/20/24/32.
- Colour: semantic tokens only; the randomizer rewrites them. No new fonts: Inter for text,
  Outfit for headings.
- New visible text needs Glossa keys in `en`, `es` and `uk`.

## 1. Respond immediately

- Show feedback on pointer-down, commit on release. `moveWhileTap="press"` does this.
- Card or link: `moveWhileHover="lift" moveWhileTap="press"`. They compose, and hover ignores touch.
- `volt-button` already has its own press scale. Do not add `moveWhileTap` to it.
- `moveWhileTap` is pointer-only: keyboard users need the same clarity from `focus-visible`.
- Never make an interaction wait for an animation to end.

## 2. Choose the right motion tool

| Situation | Use |
| --- | --- |
| Colour, shadow, border, small opacity change | CSS transition, 150–250 ms |
| Reveal once on scroll | `moveInView="fade-up"` with `[moveInViewOnce]="true"` |
| Element removed by `@if` | `*movePresence` with `[moveExit]` |
| One sequence, or motion between two rects | `MoveAnimator.animate()` |
| Value that keeps changing target (follow, tilt, progress) | `moveSpringValue()` |
| Finger or pointer drags it | `MoveAnimator.set()` while dragging, spring on release (section 4) |

`moveDrag` is experimental and does not pass release velocity to its spring. Use it for small
playful pieces, not for a sheet or modal.

## 3. Springs that work in this library

Apple describes springs by damping ratio and response. For mass 1:
`stiffness = (2π / response)²`, `damping = 4π · ratio / response`.

```ts
/** Critically damped: they settle without bouncing. */
export const SPRING = {
  snappy: { stiffness: 439, damping: 42 }, // response 0.3 s: controls, small panels
  standard: { stiffness: 247, damping: 31 }, // response 0.4 s: sheets, repositioning
} as const;
```

When code first needs these, put them in one shared file and import them everywhere.

- **Always pass a spring explicitly.** `MoveAnimator`'s own default (100/10) is underdamped.
- **Keyframe springs cannot overshoot.** `MoveAnimator` and the directives clamp progress to
  0–1, so a bouncy spring hits the target, stops and dips back. Keep them critically damped.
- For real overshoot use `moveSpringValue()`, and only after a flick or throw. A menu or modal
  that just opened never bounces.
- **Springs interpolate only** `x`, `y`, `scale*`, `rotate*`, `blur`, `opacity`. String values of
  other properties (`top: '10px'`, `width`, `borderRadius`) jump at the end. Animate those with
  `duration` + `easing`.
- **`finished` resolves late.** `standard` looks settled at about 320 ms but resolves near
  900 ms. Do not hold focus, clicks or the next step for it.

Without a spring, use the app default (380 ms, `cubic-bezier(0.22, 1, 0.36, 1)`). Exits are
about 20 % shorter than entrances. Never use `ease-in` to enter.

## 4. Make it interruptible

If people can open it, they can change their mind halfway. Read the live position **before**
starting the next animation, and pass it as the first keyframe:

```ts
// 1:1 while the pointer moves; offsetY keeps the exact point that was grabbed.
this.animator.set(sheet, { y: event.clientY - this.offsetY });

// Release, or reversal mid-flight. velocity is in px/s; the engine wants it per distance.
settle(from: number, to: number, velocity: number) {
  const distance = to - from;
  return this.animator.animate(this.sheet(), { y: [from, to] }, {
    spring: { ...SPRING.standard, velocity: distance === 0 ? 0 : velocity / distance },
  });
}
```

- `from` comes from `getBoundingClientRect()` minus the resting position, not from the last target.
- `finished` also resolves on cancel. Check that the run is still current before you change
  state after `await`.
- `moveSpringValue()` keeps its speed when its target changes, so it needs none of this. It
  writes a signal every frame: use it for a few elements, not long lists.

**Gestures**

- Use Pointer Events with `setPointerCapture`. Handle `pointercancel` like a release.
- Set `touch-action` in CSS beforehand (`pan-y` for horizontal drags, `none` on a sheet handle).
  Setting it on pointer-down is too late.
- Wait for about 10 px of movement before choosing a direction, so taps and scrolling still work.
- Take velocity from the last ~100 ms of moves, not the last event alone.
- Decide by where the flick is *going*, not by where the finger lifted:

```ts
/** px travelled after release; velocity in px/s. Use 0.99 for a snappier feel. */
const project = (velocity: number, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate);

/** Soft edge: the further past the limit, the less it follows. */
const rubberBand = (over: number, size: number, c = 0.55) =>
  (over * size * c) / (size + c * Math.abs(over));
```

- Every gesture needs a visible button or key that does the same. Swapy owns dragging on the
  desktop grid: do not add another drag gesture to the cards.

## 5. Keep space consistent

- Things leave the way they came. A card's modal returns to that card's *current* rect; a bottom
  sheet leaves through the bottom.
- Menus and popovers grow from their trigger (`transform-origin`), not from their centre.
- One thing leads. While a card expands, the rest stays still or recedes slightly.
- Prefer `transform` and `opacity`. The existing card-to-modal flight animates
  `top/left/width/height` to keep its content undistorted. That exception is not a pattern to
  copy: measure it before changing it.
- `move*` presets write `translate` and `scale` inline. If an element is positioned with those,
  animate an inner wrapper.

## 6. Depth and materials

- Translucency is for chrome that floats over content: navbar, menus, sheet headers. Cards and
  reading surfaces stay solid (`bg-surface`).
- Recipe: `bg-background/70 backdrop-blur-xl backdrop-saturate-150`, plus a faint
  `border-border/50` edge. Never put one translucent layer on another.
- Larger surfaces get stronger blur and deeper shadow. Use `shadow-tile` and `shadow-tile-hover`
  for cards; dark mode turns them into hairlines.
- A modal dims what is behind it. A non-blocking panel does not.
- Under a floating bar, prefer a soft fade to a hard line.
- Text on translucency uses `text-foreground`, not muted. Check it over the busiest content.
- Mix colours in `oklab`. `oklch` turns neutral palettes maroon.
- Animate blur only on small surfaces; it is expensive.

## 7. Typography

- Large headings: `leading-[1.05]` to `leading-tight`, tracking around `-0.02em`. Body: tracking
  near 0, `leading-relaxed`. Very small labels: slightly positive tracking.
- Build hierarchy from weight, size and line height together. Only Inter 400/700 and Outfit 700
  are loaded, so other weights are not real cuts.
- Size in `rem`. Test Ukrainian: it has longer words and must not clip.
- Numbers that change use `tabular-nums`.

## 8. Restraint

- Each animation must show cause, origin, order or state. If it shows none, remove it.
- One signature moment: the card becoming the modal. Everything else supports it.
- Stagger 30–70 ms per item, for a few items. Nothing loops forever without a reason.
- Actions repeated many times get less motion, or none.

## 9. Accessibility

- **Reduced motion:** the library jumps straight to the end state. Where a hard cut would
  confuse, add a short CSS opacity fade under `motion-reduce:`. Never leave content at
  `opacity: 0` waiting for an animation.
- **Reduced transparency:** under `@media (prefers-reduced-transparency: reduce)`, make the
  surface solid and remove the blur.
- **More contrast:** under `prefers-contrast: more`, use solid surfaces and a clear border.
- Keep focus trap, Escape and focus return on every dialog. Touch targets are at least 44 px.

## Reviewing or improving a screen

1. Open it in `pnpm dev` and use it before reading code: mouse, keyboard, touch size.
2. List what feels wrong, with the cause. Fix response first, then continuity, then depth and
   type, then delight.
3. Change one thing at a time and compare before and after.
4. Slow it to 10 % in DevTools → Animations. Look for jumps at the start, end and handoff.
5. Try to break it: double click, Escape while opening, reopen while closing, resize, rapid
   theme changes.
6. Check light and dark, a randomized palette, phone and desktop, three locales, reduced motion.
7. Finish with the definition of done in `AGENTS.md`.

Stop when the change can be explained in one sentence about what the visitor now understands or
feels, without naming an effect.
