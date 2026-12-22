import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { VoltCard, VoltSkeleton } from '@voltui/components/quartz';

import type { PortfolioItemType } from '../data/portfolio.types';

/**
 * Placeholder for the modal body while its details load. Each tile type gets a rough copy of
 * its real layout. It is decorative (`aria-hidden`); the dialog body carries `aria-busy`.
 * The pulse is switched off for visitors who prefer reduced motion.
 */
@Component({
  selector: 'app-modal-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VoltCard, VoltSkeleton],
  host: { 'aria-hidden': 'true', class: 'block', 'data-testid': 'modal-skeleton' },
  template: `
    @switch (type()) {
      @case ('projects') {
        <div class="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          @for (n of rows(3); track n) {
            <div [class]="'flex flex-col gap-3 ' + (n === 0 ? 'sm:col-span-2' : '')">
              <div [class]="n === 0 ? 'aspect-16/10 sm:aspect-2/1' : 'aspect-16/10'">
                <volt-skeleton [class]="cell" height="100%" />
              </div>
              <volt-skeleton [class]="calm" variant="text" width="40%" height="1.25rem" />
              <volt-skeleton [class]="calm" variant="text" width="80%" height="0.75rem" />
            </div>
          }
        </div>
      }
      @case ('stack') {
        <div class="flex flex-col gap-7">
          @for (n of rows(3); track n) {
            <div class="flex flex-col gap-3">
              <volt-skeleton [class]="calm" variant="text" width="7rem" height="1.25rem" />
              <div class="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                @for (m of rows(6); track m) {
                  <volt-skeleton [class]="cell" height="5.4rem" />
                }
              </div>
            </div>
          }
        </div>
      }
      @case ('services') {
        <div class="grid gap-3 sm:grid-cols-2 sm:gap-4">
          @for (n of rows(4); track n) {
            <volt-card [class]="card + ' flex flex-col gap-3 p-5'">
              <volt-skeleton [class]="calm + ' rounded-(--radius-icon)!'" width="2.25rem" height="2.25rem" />
              <volt-skeleton [class]="calm" variant="text" width="60%" height="1.25rem" />
              <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
              <volt-skeleton [class]="calm" variant="text" width="75%" height="0.75rem" />
            </volt-card>
          }
        </div>
      }
      @case ('community') {
        <div class="flex flex-col gap-6 pt-1">
          <volt-skeleton [class]="cell" height="3.25rem" />
          @for (n of rows(4); track n) {
            <div class="flex gap-4">
              <volt-skeleton [class]="cell + ' shrink-0'" width="3rem" height="3rem" />
              <div class="flex flex-1 flex-col gap-2.5">
                <volt-skeleton [class]="calm" variant="text" width="35%" height="1rem" />
                <volt-skeleton [class]="calm" variant="text" width="85%" height="0.75rem" />
                <volt-skeleton [class]="calm" variant="text" width="60%" height="0.75rem" />
              </div>
            </div>
          }
        </div>
      }
      @case ('articles') {
        <div class="flex flex-col gap-8">
          @for (n of rows(4); track n) {
            <div class="flex flex-col gap-3">
              <volt-skeleton
                [class]="calm"
                variant="text"
                [width]="n === 0 ? '80%' : '60%'"
                [height]="n === 0 ? '1.75rem' : '1.125rem'"
              />
              <volt-skeleton [class]="calm" variant="text" width="90%" height="0.75rem" />
            </div>
          }
        </div>
      }
      @case ('social') {
        <div class="flex flex-col gap-8 md:flex-row">
          <div class="flex flex-col items-center gap-5 md:w-2/5">
            <volt-skeleton [class]="calm + ' rounded-full!'" variant="circle" width="260px" height="260px" />
            <div class="grid w-full max-w-sm grid-cols-2 gap-2.5">
              @for (n of rows(4); track n) {
                <volt-skeleton [class]="cell" height="3rem" />
              }
            </div>
          </div>
          <div class="flex flex-1 flex-col gap-5">
            @for (n of rows(2); track n) {
              <div class="flex flex-col gap-2">
                <volt-skeleton [class]="calm" variant="text" width="5rem" height="0.75rem" />
                <volt-skeleton [class]="calm + ' rounded-xl!'" height="3rem" />
              </div>
            }
            <div class="flex flex-col gap-2">
              <volt-skeleton [class]="calm" variant="text" width="5rem" height="0.75rem" />
              <volt-skeleton [class]="calm + ' rounded-xl!'" height="7rem" />
            </div>
            <volt-skeleton [class]="calm + ' rounded-xl!'" height="3rem" />
          </div>
        </div>
      }
      @default {
        <div class="grid gap-4 sm:grid-cols-2">
          @for (n of rows(4); track n) {
            <volt-card [class]="card + ' flex flex-col gap-3 p-2 pb-5'">
              <volt-skeleton [class]="cell" height="7rem" />
              <volt-skeleton [class]="calm" variant="text" width="55%" height="1rem" />
              <volt-skeleton [class]="calm" variant="text" width="90%" height="0.75rem" />
              <volt-skeleton [class]="calm" variant="text" width="70%" height="0.75rem" />
            </volt-card>
          }
        </div>
      }
    }
  `,
})
export class ModalSkeleton {
  readonly type = input.required<PortfolioItemType>();

  /** On every bar: visible on the cards, and no pulsing under `prefers-reduced-motion`. */
  protected readonly calm = 'bg-foreground/10! motion-reduce:animate-none';
  protected readonly cell = `${this.calm} rounded-(--radius-cell)!`;
  protected readonly card = 'rounded-(--radius-cell) border-0 bg-muted shadow-none';

  protected rows(count: number): number[] {
    return Array.from({ length: count }, (_, index) => index);
  }
}
