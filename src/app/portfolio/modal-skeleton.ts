import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { VoltSkeleton } from '@voltui/components';

import type { PortfolioItemType } from '../data/portfolio.types';

/**
 * Placeholder for the modal body while its details load. Each tile type gets a rough copy of
 * its real layout. It is decorative (`aria-hidden`); the dialog body carries `aria-busy`.
 * The pulse is switched off for visitors who prefer reduced motion.
 */
@Component({
  selector: 'app-modal-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VoltSkeleton],
  host: { 'aria-hidden': 'true', class: 'block', 'data-testid': 'modal-skeleton' },
  template: `
    @switch (type()) {
      @case ('projects') {
        <div class="flex flex-col gap-4">
          @for (n of rows(3); track n) {
            <div class="bg-muted flex flex-col gap-4 rounded-2xl p-4 sm:flex-row">
              <div class="aspect-[16/10] w-full sm:w-1/3">
                <volt-skeleton [class]="calm + ' rounded-xl!'" height="100%" />
              </div>
              <div class="flex flex-1 flex-col gap-3">
                <volt-skeleton [class]="calm" variant="text" width="55%" height="1.25rem" />
                <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
                <volt-skeleton [class]="calm" variant="text" width="80%" height="0.75rem" />
                <div class="mt-auto flex gap-2">
                  <volt-skeleton [class]="calm + ' rounded-full!'" width="4rem" height="1.25rem" />
                  <volt-skeleton [class]="calm + ' rounded-full!'" width="3rem" height="1.25rem" />
                </div>
              </div>
            </div>
          }
        </div>
      }
      @case ('stack') {
        <div class="flex flex-col gap-6">
          @for (n of rows(3); track n) {
            <div class="flex flex-col gap-3">
              <volt-skeleton [class]="calm" variant="text" width="7rem" height="0.875rem" />
              <div class="flex flex-wrap gap-3">
                @for (m of rows(6); track m) {
                  <volt-skeleton [class]="calm + ' rounded-lg!'" width="6.5rem" height="2.25rem" />
                }
              </div>
            </div>
          }
        </div>
      }
      @case ('services') {
        <div class="grid gap-4 sm:grid-cols-2">
          @for (n of rows(4); track n) {
            <div class="bg-muted flex flex-col gap-3 rounded-2xl p-5">
              <volt-skeleton [class]="calm + ' rounded-xl!'" width="3rem" height="3rem" />
              <volt-skeleton [class]="calm" variant="text" width="60%" height="1.25rem" />
              <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
              <volt-skeleton [class]="calm" variant="text" width="75%" height="0.75rem" />
            </div>
          }
        </div>
      }
      @case ('community') {
        <div class="flex flex-col gap-4">
          <div class="flex gap-2">
            @for (n of rows(3); track n) {
              <volt-skeleton [class]="calm + ' rounded-full!'" width="6rem" height="2.75rem" />
            }
          </div>
          @for (n of rows(3); track n) {
            <div class="bg-muted flex flex-col gap-3 rounded-2xl p-4">
              <volt-skeleton [class]="calm" variant="text" width="45%" height="1.125rem" />
              <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
              <volt-skeleton [class]="calm" variant="text" width="70%" height="0.75rem" />
            </div>
          }
        </div>
      }
      @case ('articles') {
        <div class="flex flex-col gap-3">
          @for (n of rows(4); track n) {
            <div class="bg-muted flex flex-col gap-2 rounded-2xl p-4">
              <volt-skeleton [class]="calm" variant="text" width="65%" height="1.125rem" />
              <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
            </div>
          }
        </div>
      }
      @case ('social') {
        <div class="flex flex-col gap-8 md:flex-row">
          <div class="flex flex-col items-center gap-5 md:w-2/5">
            <volt-skeleton [class]="calm + ' rounded-full!'" variant="circle" width="260px" height="260px" />
            <div class="flex gap-3">
              @for (n of rows(4); track n) {
                <volt-skeleton [class]="calm" variant="circle" width="2.75rem" height="2.75rem" />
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
            <div class="bg-muted flex flex-col gap-3 rounded-2xl p-5">
              <volt-skeleton [class]="calm" variant="text" width="55%" height="1rem" />
              <volt-skeleton [class]="calm" variant="text" height="0.75rem" />
              <volt-skeleton [class]="calm" variant="text" width="80%" height="0.75rem" />
              <volt-skeleton [class]="calm + ' rounded-xl!'" height="3.5rem" />
            </div>
          }
        </div>
      }
    }
  `,
})
export class ModalSkeleton {
  readonly type = input.required<PortfolioItemType>();

  /** On every bar: visible on the muted cards, and no pulsing under `prefers-reduced-motion`. */
  protected readonly calm = 'bg-foreground/10! motion-reduce:animate-none';

  protected rows(count: number): number[] {
    return Array.from({ length: count }, (_, index) => index);
  }
}
