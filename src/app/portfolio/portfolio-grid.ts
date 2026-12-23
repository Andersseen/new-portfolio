import { isPlatformBrowser } from '@angular/common';
import {
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { MoveAnimator, MoveDragDirective, MoveInViewDirective, type MoveDragEvent } from 'angular-movement';

import { loadOrder, saveOrder } from '../data/order-store';
import type { PortfolioItem } from '../data/portfolio.types';
import { SPRING } from '../ui/gesture';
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

/** Not on touch: a draggable tile cannot also scroll the page. */
const CAN_DRAG = '(min-width: 768px) and (pointer: fine)';

/** A slot's place in the viewport, without the transforms of the tile in it. */
interface Slot {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * The bento grid. With a mouse on desktop the tiles can be dragged to reorder (Angular Movement's
 * `moveDrag`); the order persists in IndexedDB. Activating a tile expands it into the modal.
 *
 * Slots never move or change size: their place depends only on their index. While dragging, tiles
 * change slot through CSS `order`, and the DOM follows on release, because moving the dragged node
 * would drop its pointer capture. `moveDrag` owns the card's transform; the `data-tile-shift`
 * wrapper around it absorbs the jump from one slot to another.
 */
@Component({
  selector: 'app-portfolio-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PortfolioCard, PortfolioModal, MoveDragDirective, MoveInViewDirective],
  template: `
    <div
      #container
      id="portfolio-grid"
      and-layout="grid cols:1 cols@md:3 gap:md gap@md:lg"
      class="auto-rows-auto md:auto-rows-[320px]"
    >
      @for (item of sorted(); track item.id; let i = $index) {
        <div
          [attr.data-tile]="item.id"
          [attr.and-layout]="span(slotOf(item.id, i))"
          [style.order]="slotOf(item.id, i)"
          [class]="lifted() === item.id ? 'relative z-10' : ''"
          moveInView="fade-up"
          [moveInViewOnce]="true"
          [moveDelay]="(i % 3) * 70"
          [moveDuration]="650"
          [style.opacity]="modal.isCardHidden(item.id) ? 0 : null"
          [style.pointer-events]="modal.isCardHidden(item.id) ? 'none' : null"
        >
          <div data-tile-shift class="h-full">
            <app-portfolio-card
              [item]="item"
              [moveDrag]="canDrag()"
              [moveDragThreshold]="6"
              [moveDragSnapToOrigin]="true"
              [moveSpring]="spring"
              [moveWhileDrag]="{ scale: [1, 1.02] }"
              (moveDragStart)="dragStart(item.id)"
              (moveDragMove)="dragMove(item.id, $event)"
              (moveDragEnd)="dragEnd(item.id)"
              (select)="open(item, $event)"
            />
          </div>
        </div>
      }
    </div>

    @if (modal.item(); as current) {
      <app-portfolio-modal [item]="current" />
    }
  `,
})
export class PortfolioGrid {
  readonly items = input.required<PortfolioItem[]>();

  protected readonly modal = inject(ModalService);
  protected readonly spring = SPRING.standard;
  protected readonly canDrag = signal(false);
  /** The tile drawn above the others: while it is dragged and until it has settled. */
  protected readonly lifted = signal<string | null>(null);

  private readonly animator = inject(MoveAnimator);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');

  private readonly savedOrder = signal<string[]>([]);
  /** Which tile is in which slot during a drag. */
  private readonly liveOrder = signal<string[] | null>(null);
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

  /** Keeps the dragged tile under the pointer although its slot has changed. */
  private shift = { x: 0, y: 0 };
  private dragged = false;

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      // Reads IndexedDB and the viewport, so it only runs in the browser.
      if (!browser) return;
      const query = window.matchMedia(CAN_DRAG);
      const update = () => this.canDrag.set(query.matches);
      query.addEventListener('change', update);
      destroyRef.onDestroy(() => query.removeEventListener('change', update));
      try {
        const order = await loadOrder();
        if (Array.isArray(order) && order.length > 0) this.savedOrder.set(order);
      } catch (error) {
        console.error('Failed to load order from IndexedDB', error);
      }
      update();
    });
  }

  protected span(index: number): Span {
    return LAYOUT_PATTERN[index % LAYOUT_PATTERN.length] ?? 'span@md:1';
  }

  protected slotOf(id: string, index: number): number {
    return this.liveOrder()?.indexOf(id) ?? index;
  }

  protected open(item: PortfolioItem, target: EventTarget | null): void {
    if (this.dragged) return; // the click that ends a drag
    const button = target as HTMLElement;
    this.modal.open(item, button.getBoundingClientRect(), button);
  }

  protected dragStart(id: string): void {
    this.dragged = true;
    this.shift = this.settledShift(id);
    this.animator.set(this.wrapper(id), this.shift);
    this.lifted.set(id);
    this.liveOrder.set(this.sorted().map((item) => item.id));
  }

  protected dragMove(id: string, { pointerEvent }: MoveDragEvent): void {
    const order = this.liveOrder();
    if (!order) return;
    const { clientX: x, clientY: y } = pointerEvent;
    const slots = this.slots();
    const from = slots.find((slot) => slot.id === id);
    const to = slots.find(
      (slot) => x >= slot.left && x < slot.left + slot.width && y >= slot.top && y < slot.top + slot.height,
    );
    if (!from || !to || to === from) return;

    const other = this.wrapper(to.id);
    const otherBox = other.getBoundingClientRect();
    const card = this.wrapper(id).firstElementChild!.getBoundingClientRect();
    // A tile that gets narrower or wider stays under the pointer in proportion.
    const grip = (x - card.left) / card.width;

    this.liveOrder.set(order.map((entry) => (entry === id ? to.id : entry === to.id ? id : entry)));
    // Now, not on the next frame: the slot and the offset that hides its jump belong together.
    this.changes.detectChanges();

    this.shift.x += from.left - to.left + grip * (from.width - to.width);
    this.shift.y += from.top - to.top;
    this.animator.set(this.wrapper(id), this.shift);
    this.animator.set(other, { x: otherBox.left - from.left, y: otherBox.top - from.top });
    this.animator.animate(other, { x: 0, y: 0 }, { spring: this.spring });
  }

  protected dragEnd(id: string): void {
    // After the click that the browser fires for this release.
    setTimeout(() => (this.dragged = false));

    const order = this.liveOrder();
    this.liveOrder.set(null);
    if (order && order.some((entry, index) => entry !== this.sorted()[index]?.id)) {
      this.savedOrder.set(order);
      void saveOrder(order).catch((error: unknown) => console.error('Failed to save order', error));
    }

    const landing = this.animator.animate(this.wrapper(id), { x: 0, y: 0 }, { spring: this.spring });
    const settle = () => {
      if (this.lifted() === id && !this.liveOrder()) this.lifted.set(null);
    };
    if (landing) void landing.finished.then(settle);
    else settle();
  }

  private wrapper(id: string): HTMLElement {
    return this.container().nativeElement.querySelector<HTMLElement>(`[data-tile="${id}"] > [data-tile-shift]`)!;
  }

  /** The offset a tile still has when it is caught on its way to its slot. */
  private settledShift(id: string): { x: number; y: number } {
    const slot = this.slots().find((entry) => entry.id === id)!;
    const box = this.wrapper(id).getBoundingClientRect();
    return { x: box.left - slot.left, y: box.top - slot.top };
  }

  private slots(): Slot[] {
    const grid = this.container().nativeElement;
    const origin = grid.getBoundingClientRect();
    return Array.from(grid.querySelectorAll<HTMLElement>(':scope > [data-tile]'), (el) => ({
      id: el.dataset['tile']!,
      left: origin.left + el.offsetLeft - grid.offsetLeft,
      top: origin.top + el.offsetTop - grid.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    }));
  }
}
