import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Volt keeps a closing dialog in the DOM only while an animation runs on its content, and only
 * for 400 ms. Exit animations have to fit in that window.
 */
export const OVERLAY_EXIT_MS = 340;

/** Backdrop shared by the dialogs. It fades by itself, in step with the content's motion. */
export const BACKDROP =
  'bg-black/60 backdrop-blur-sm transition-opacity duration-300 starting:opacity-0 data-[exit]:opacity-0 motion-reduce:transition-none';

/**
 * Runs `start` when Volt begins to close the dialog whose content is this host element, whatever
 * the cause (Escape, backdrop, close button). Volt has no event for it, only the `data-exit`
 * attribute it writes on the content; `start` must begin its animation synchronously.
 */
export function onOverlayExit(start: () => void): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const observer = new MutationObserver(() => {
      if (!host.hasAttribute('data-exit')) return;
      observer.disconnect();
      start();
    });
    observer.observe(host, { attributes: true, attributeFilter: ['data-exit'] });
    destroyRef.onDestroy(() => observer.disconnect());
  });
}
