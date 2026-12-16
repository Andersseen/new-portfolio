import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { MoveInViewDirective } from 'angular-movement';

import { loadOrder, saveOrder } from '../data/order-store';
import type { PortfolioItem } from '../data/portfolio.types';
import { PortfolioCard } from './portfolio-card';
import { PortfolioModal } from './portfolio-modal';
import { ModalService } from './modal.service';

type Span = 'span@md:1' | 'span@md:2';

/** Desktop tiles repeat this pattern of widths (a 3-column bento). */
const LAYOUT_PATTERN: Span[] = [
  'span@md:2',
  'span@md:1',
  'span@md:1',
  'span@md:1',
  'span@md:1',
  'span@md:1',
  'span@md:2',
];

interface SwapyInstance {
  destroy(): void;
  onSwapEnd(handler: () => void): void;
}

/**
 * The bento grid. On desktop the tiles can be dragged to reorder (Swapy, loaded on demand);
 * the order persists in IndexedDB. Activating a tile expands it into the modal.
 */
@Component({
  selector: 'app-portfolio-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PortfolioCard, PortfolioModal, MoveInViewDirective],
  template: `
    <div
      #container
      id="portfolio-grid"
      and-layout="grid cols:1 cols@md:3 gap:md gap@md:lg"
      class="auto-rows-auto md:auto-rows-[320px]"
    >
      @for (item of sorted(); track item.id; let i = $index) {
        <div
          [attr.data-swapy-slot]="item.id"
          [attr.and-layout]="span(i)"
          moveInView="fade-up"
          [moveInViewOnce]="true"
          [moveDelay]="(i % 3) * 70"
          [moveDuration]="650"
          [style.opacity]="modal.isCardHidden(item.id) ? 0 : null"
          [style.pointer-events]="modal.isCardHidden(item.id) ? 'none' : null"
        >
          <app-portfolio-card [item]="item" (select)="open(item, $event)" />
        </div>
      }
    </div>

    @if (modal.item(); as current) {
      <app-portfolio-modal [item]="current" />
    }
  `,
})
export class PortfolioGrid implements OnDestroy {
  readonly items = input.required<PortfolioItem[]>();

  protected readonly modal = inject(ModalService);
  private readonly appRef = inject(ApplicationRef);
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');

  private readonly savedOrder = signal<string[]>([]);
  protected readonly sorted = computed(() => {
    const order = this.savedOrder();
    if (order.length === 0) return this.items();
    return [...this.items()].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  });

  private swapy: SwapyInstance | null = null;
  private mounted = false;
  private destroyed = false;

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    afterNextRender(async () => {
      // Reads IndexedDB and the viewport, so it only runs in the browser.
      if (!browser) return;
      this.mounted = true;
      try {
        const order = await loadOrder();
        if (Array.isArray(order) && order.length > 0) this.savedOrder.set(order);
      } catch (error) {
        console.error('Failed to load order from IndexedDB', error);
      }
      await this.initSwapy();
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.swapy?.destroy();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    if (this.mounted) void this.initSwapy();
  }

  protected span(index: number): Span {
    return LAYOUT_PATTERN[index % LAYOUT_PATTERN.length] ?? 'span@md:1';
  }

  protected open(item: PortfolioItem, target: EventTarget | null): void {
    const button = target as HTMLElement;
    this.modal.open(item, button.getBoundingClientRect(), button);
  }

  /** (Re)creates drag-to-reorder: desktop only, after the DOM matches the saved order. */
  private async initSwapy(): Promise<void> {
    await this.appRef.whenStable();
    this.swapy?.destroy();
    this.swapy = null;
    if (this.destroyed || window.innerWidth < 768) return;

    try {
      const { createSwapy } = await import('swapy');
      if (this.destroyed) return;

      const swapy = createSwapy(this.container().nativeElement, {
        animation: 'dynamic',
      }) as SwapyInstance;
      swapy.onSwapEnd(() => void this.persistOrder());
      this.swapy = swapy;
    } catch (error) {
      console.error('Failed to load Swapy:', error);
    }
  }

  private async persistOrder(): Promise<void> {
    const slots = this.container().nativeElement.querySelectorAll('[data-swapy-slot]');
    const ids: string[] = [];
    slots.forEach((slot) => {
      const id = slot.querySelector('[data-swapy-item]')?.getAttribute('data-swapy-item');
      if (id) ids.push(id);
    });
    if (ids.length > 0) await saveOrder(ids);
  }
}
