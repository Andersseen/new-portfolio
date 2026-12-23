# Prompt: fluid-motion gaps for the next Angular Movement minor

> **Mostly delivered in 1.8.0** (designer springs, `moveDrag` release velocity and threshold, target-only
> `animate()`, keyboard press, `reducedMotion: 'fade'`), which the portfolio uses. Seen since then:
> `moveDrag` has no drag handle and no way to tell it that its host's layout moved mid-drag, so the
> sheet (`ui/sheet-drag.ts`) and the grid's `[data-tile-shift]` wrapper are still hand-written.

Paste everything below the line into a session opened in the `angular-movement` repository.

---

Plan and build the next minor of `angular-movement` around one goal: **motion that can be grabbed,
redirected and released without a visible seam**, as in Apple's *Designing Fluid Interfaces*.

The request comes from a real consumer, the andriipap.dev portfolio (Angular 21, zoneless, SSR). It
has two concrete uses: a card that expands into a modal and must be reversible mid-flight, and a
bottom sheet that should be dismissible with a drag. The gaps were found in 1.7.0 and re-checked by
reading `origin/main` at `e072a27`. Confirm each one with a failing test before changing code.

## Before you code

1. Follow `AGENTS.md` and `docs/ai/SDD-WORKFLOW.md`. Update local `main` first; it was behind origin.
2. Write one spec with the next free number (028 when this was written). It changes public API, so
   get the maintainer's approval before implementing.
3. Read `docs/v2/DECISIONS.md` (O08, X02), `docs/v2/SDD.md` §14–15 and
   `docs/v2/plans/1.7-gestures.md`. This request supplies the two uses O08 asks for.
4. API names below are suggestions. Prefer the smallest additive change that meets the outcome.

## Must have

### 1. Keyframe springs cannot overshoot

- **Now:** `engines/spring-player.ts` clamps position to 0–1 for every frame. An underdamped spring
  reaches the target, holds, then dips back. With the default 100/10 the simulation peaks at 1.146,
  but the element shows 1.0 and then falls to 0.979. `moveSpringValue()` does overshoot, so the same
  config looks different in the two paths.
- **Want:** transform channels follow the real position past the target. Properties with a hard range
  (`opacity`, `blur`) stay valid.
- **Decide:** this visibly changes a stable API for underdamped springs, including the default.
  Choose between a fix with a clear changelog note and an opt-in.
- **Accept:** `{ y: [0, 100] }` with 100/10 peaks near 114.6 px; critically damped springs keep the
  same frames as today; opacity never leaves 0–1.

### 2. `moveDrag` loses the release velocity

- **Now:** `finishDrag()` uses velocity only to choose the target (`velocity * 180`). `#animateTo()`
  starts the spring without it, so motion restarts from zero when the finger lifts.
- **Now:** velocity comes from the last move event alone, so it is noisy, and a pause before release
  does not clear it. `pointercancel` runs the normal release with momentum. `touch-action` is written
  on pointer-down, too late for the browser, and cleared to `''` afterwards. There is no movement
  threshold. Elasticity is linear.
- **Want:** velocity measured over roughly the last 100 ms, zero after a pause, and handed to the
  spring per axis. X and Y need independent springs because their relative velocities differ.
  Cancelling never flings. `touch-action` is set before the gesture and authored styles are restored.
  A threshold leaves taps and scrolling alone.
- **Nice to have:** configurable projection (`v / 1000 * d / (1 - d)`, `d` ≈ 0.998) and progressive
  edge resistance.
- **Accept:** the first frames after release continue at the pointer's speed, within a tolerance the
  spec sets; vertical scrolling works on a `moveDrag="x"` element.

### 3. `moveSpringValue()` cannot take over from a finger

- **Now:** it keeps velocity between targets, which is right, but `velocity` is only an initial
  option. You cannot jump to a value while dragging, or inject the release velocity afterwards.
- **Want:** an additive way to do both, for example `jump(value)` and `setVelocity(unitsPerSecond)`,
  while the result remains a `Signal<number>`.
- **Accept:** follow 1:1, release at 800 px/s and grab again mid-flight, with no jump in position.

### 4. Springs that designers can reason about

- **Now:** only `stiffness`, `damping`, `mass`, `velocity`. The three spring defaults disagree:
  `MoveAnimator` 100/10 (ratio 0.5), `moveSpringValue` 170/26 (about 1.0), `moveDrag` 500/30 (0.67).
- **Want:** accept a damping ratio and a response time, converted internally:
  `stiffness = mass * (2π / response)²`, `damping = mass * 4π * ratio / response`. Mixing both forms
  is a type error or a development warning. Keep the current defaults, and document them.
- **Accept:** ratio 1 and response 0.4 gives about 247/31.4 for mass 1, and works everywhere
  `MoveSpring` is accepted.

## Should have

### 5. Start from where the element is

- **Now:** `MoveAnimator.animate()` needs an explicit start. To reverse mid-flight the app measures
  the element, computes the offset and calculates velocity by hand.
- **Want:** a target-only form, for example `animate(el, { y: 0 })`, that starts from the rendered
  value and, with a spring, keeps the current velocity.
- **Accept:** calling it at any moment of a running animation causes no visible jump.

- **Seen in use:** the portfolio's sheet reads its position by parsing
  `getComputedStyle(el).translate`, which ties it to how the engine happens to write `y`. A public way to
  read the rendered value (`animator.get(el, 'y')`) would be enough on its own.

### 6. `finished` arrives long after the motion looks done

- **Now:** a 247/31 spring reaches 95 % at about 320 ms, but `finished` took 947 ms in Chrome. Code
  that waits for it feels slow.
- **Want:** a rest threshold based on visible distance, or a separate "visually settled" signal.
  `finished` must keep its contract: always resolves, never rejects.

### 7. Keyboard press feedback

- **Now:** `moveWhileTap` listens to pointer events only.
- **Want:** Enter and Space give the same feedback on natively interactive hosts. Release on keyup and
  blur, ignore key repeat, never call `preventDefault()`.

### 8. A gentle option for reduced motion

- **Now:** everything jumps to the end state. That is the documented policy and should stay the default.
- **Want:** an opt-in, for example `provideMovement({ reducedMotion: 'fade' })`, that replaces movement
  with a short opacity change, so a modal does not appear as a hard cut. Drag, scroll, parallax and
  loops stay instant.
- **Decide:** this extends the policy in SDD §15, so it needs explicit maintainer approval.

## Investigate, do not commit yet

- **Springs on CSS lengths.** `top`, `width` or `borderRadius` with string values hold the start and
  jump at the end, because only known keys are interpolated. Interpolate matching units, or warn.
- **Layout distortion.** `moveLayout` scales the element without correcting its children or its
  border radius. That is why the portfolio modal animates `top/left/width/height`. Prototype a
  correction and measure it against that approach before proposing API.

## Out of scope

Motion/Framer Motion parity, multi-touch, sound or haptics, a sheet or modal component (that is Volt
UI's job), new runtime dependencies, and promoting `moveDrag` to stable.

## Done when

- Items 1–4 ship. Items 5–8 ship or have a recorded decision.
- Each change has a regression test that failed first, and the repository's full verification passes,
  including the API report and Chromium, Firefox and WebKit runs.
- SSR, zoneless, `provideMovement({ disabled: true })` and live reduced-motion changes are covered.
- Docs, changelog and stability tags are updated, with one demo: a sheet you can drag, flick, catch and
  reverse, plus a button and Escape that do the same.
- Whatever was not tested on a physical phone is stated plainly.

Split the work into small PRs in the order above. Do not publish; the maintainer releases.
