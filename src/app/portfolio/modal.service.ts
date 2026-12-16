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
  /** Element to give focus back to on close. */
  readonly opener = signal<HTMLElement | null>(null);

  readonly isOpen = computed(() => this.item() !== null);

  /** True while `id` is the card shown as the modal (its tile stays empty meanwhile). */
  isCardHidden(id: string): boolean {
    return this.item()?.id === id && this.phase() !== 'closed';
  }

  open(item: PortfolioItem, rect: DOMRect, opener: HTMLElement): void {
    if (this.phase() !== 'closed') return;
    this.rect.set(rect);
    this.opener.set(opener);
    this.item.set(item);
    this.phase.set('entering');
  }

  finishEntering(): void {
    if (this.phase() === 'entering') this.phase.set('open');
  }

  close(): void {
    if (this.phase() === 'open' || this.phase() === 'entering') this.phase.set('exiting');
  }

  finishExiting(): void {
    this.phase.set('closed');
    this.item.set(null);
    this.rect.set(null);
    this.opener.set(null);
  }
}
