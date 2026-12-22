import { Injectable, computed, signal } from '@angular/core';

import type { PortfolioItem } from '../data/portfolio.types';

export type ModalPhase = 'closed' | 'entering' | 'open' | 'exiting';

/**
 * State machine of the card-to-modal expansion.
 *
 * `entering` and `exiting` are the phases in which the modal shell flies between the card's
 * rect and its resting rect; content is interactive only in `open`.
 */
@Injectable({ providedIn: 'root' })
export class ModalService {
  readonly item = signal<PortfolioItem | null>(null);
  readonly phase = signal<ModalPhase>('closed');
  /** Bounding rect of the card that was activated. */
  readonly rect = signal<DOMRect | null>(null);
  /** The card's button: where the exit flight lands, and what gets focus back. */
  readonly opener = signal<HTMLElement | null>(null);

  /** The dialog leaves through the bottom instead of landing on its card, so the card is back already. */
  private readonly dropped = signal(false);

  readonly isOpen = computed(() => this.item() !== null);

  /** True while `id` is the card shown as the modal (its tile stays empty meanwhile). */
  isCardHidden(id: string): boolean {
    return this.item()?.id === id && this.phase() !== 'closed' && !this.dropped();
  }

  open(item: PortfolioItem, rect: DOMRect, opener: HTMLElement): void {
    if (this.phase() !== 'closed') return;
    // Safari does not focus a clicked button, and Volt restores focus to what had it.
    opener.focus({ preventScroll: true });
    this.rect.set(rect);
    this.opener.set(opener);
    this.item.set(item);
    this.phase.set('entering');
  }

  finishEntering(): void {
    if (this.phase() === 'entering') this.phase.set('open');
  }

  /** The dialog has begun to close; it is gone at `finishExiting()`. */
  startExiting(how: 'to-card' | 'dropped' = 'to-card'): void {
    this.dropped.set(how === 'dropped');
    if (this.phase() === 'open' || this.phase() === 'entering') this.phase.set('exiting');
  }

  finishExiting(): void {
    this.phase.set('closed');
    this.dropped.set(false);
    this.item.set(null);
    this.rect.set(null);
    this.opener.set(null);
  }
}
