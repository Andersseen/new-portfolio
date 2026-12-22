import { DestroyRef, ElementRef, inject } from '@angular/core';
import { MoveAnimator } from 'angular-movement';

import { SPRING, VelocityTracker, rubberBand, shouldDismiss } from './gesture';
import { OVERLAY_EXIT_MS } from './overlay-motion';

/** px before a press on the handle counts as a drag, so taps stay taps. */
const THRESHOLD = 6;
const LEAVE_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';
/** Starts at 1.6 times its average speed, which is what `leave()` assumes for a flick. */
const FLICK_EASING = 'cubic-bezier(0.25, 0.4, 0.5, 1)';

/**
 * Makes the host of the component that creates it a bottom sheet the pointer can pull down.
 * Bind `start($event)` to the `pointerdown` of the handle, and give the handle `touch-none`.
 *
 * The sheet follows 1:1, resists being pulled up, and on release either springs back or calls
 * `dismiss`. It never closes the dialog itself: Volt does, and the exit then calls `leave()`.
 * (`moveDrag` from Angular Movement is not used: it is experimental and drops the release speed.)
 */
export class SheetDrag {
  /** True once a drag has asked to close: the exit should then go down, not elsewhere. */
  dismissed = false;

  private readonly animator = inject(MoveAnimator);
  private readonly sheet = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private velocity = 0;
  private stop: (() => void) | null = null;

  constructor(private readonly options: { enabled: () => boolean; dismiss: () => void }) {
    inject(DestroyRef).onDestroy(() => this.stop?.());
  }

  start(event: PointerEvent): void {
    const handle = event.currentTarget as HTMLElement;
    const pressed = event.target as Element;
    if (this.stop || event.button !== 0 || !event.isPrimary) return;
    if (!this.options.enabled() || pressed.closest('button, a')) return;

    const id = event.pointerId;
    const tracker = new VelocityTracker();
    const height = this.sheet.offsetHeight;
    const pressedAt = event.clientY;
    let grabbedAt = pressedAt;
    let dragging = false;
    let y = 0;

    const begin = (at: number) => {
      dragging = true;
      // Catch the sheet where it is, also while it is still springing back. Counting from the
      // threshold, not from the press, keeps it from jumping when the drag starts.
      grabbedAt = pressedAt + Math.sign(at - pressedAt) * THRESHOLD - this.offset();
      this.backdrop()?.style.setProperty('transition', 'none');
    };

    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (!dragging) {
        if (Math.abs(e.clientY - grabbedAt) < THRESHOLD) return;
        begin(e.clientY);
      }
      const raw = e.clientY - grabbedAt;
      y = raw < 0 ? rubberBand(raw, height) : raw;
      tracker.add(y, e.timeStamp);
      this.animator.set(this.sheet, { y });
      this.backdrop()?.style.setProperty('opacity', `${1 - 0.7 * Math.min(Math.max(y, 0) / height, 1)}`);
    };

    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      this.stop?.();
      if (!dragging) return;
      this.velocity = tracker.at(e.timeStamp);
      // A cancelled pointer was taken away by the browser; nobody asked to close.
      if (e.type === 'pointerup' && shouldDismiss(y, this.velocity, height)) {
        this.dismissed = true;
        this.options.dismiss();
      } else {
        this.settle(y);
      }
    };

    // From the press on: a quick flick leaves the handle before its first move arrives.
    handle.setPointerCapture(id);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    this.stop = () => {
      this.stop = null;
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      // Back to the stylesheet, whose transition takes it to 1, or to 0 when closing.
      this.backdrop()?.style.removeProperty('transition');
      this.backdrop()?.style.removeProperty('opacity');
    };
  }

  /** Slides out through the bottom from wherever the sheet is, at the speed it was thrown. */
  leave(): void {
    this.stop?.();
    const from = this.offset();
    const to = this.sheet.offsetHeight;
    const thrown = this.dismissed && this.velocity > 0;
    const duration = thrown
      ? Math.min(Math.max((1600 * (to - from)) / this.velocity, 160), OVERLAY_EXIT_MS)
      : OVERLAY_EXIT_MS;
    this.animator.animate(
      this.sheet,
      { y: [from, to] },
      { duration, easing: thrown ? FLICK_EASING : LEAVE_EASING },
    );
  }

  /** Drops the drag offset; the caller has read the sheet's rect and moves it from there. */
  release(): void {
    this.stop?.();
    this.animator.clear(this.sheet, ['y']);
  }

  private settle(from: number): void {
    this.animator.animate(
      this.sheet,
      { y: [from, 0] },
      // px/s, as a fraction of the distance: that is the engine's unit.
      { spring: { ...SPRING.standard, velocity: from === 0 ? 0 : this.velocity / -from } },
    );
  }

  /** The vertical offset on screen now. Angular Movement writes `y` to the `translate` property. */
  private offset(): number {
    return parseFloat(getComputedStyle(this.sheet).translate.split(' ')[1] ?? '') || 0;
  }

  private backdrop(): HTMLElement | null {
    const sibling = this.sheet.previousElementSibling;
    return sibling instanceof HTMLElement ? sibling : null;
  }
}
