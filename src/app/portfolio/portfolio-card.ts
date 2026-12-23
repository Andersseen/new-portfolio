import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MoveHoverDirective, MoveTapDirective } from 'angular-movement';
import { VoltCard } from '@voltui/components/quartz';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';

import type { PortfolioItem } from '../data/portfolio.types';
import { Glyph } from '../ui/glyph';
import { IconTile } from '../ui/icon-tile';
import { CardContent } from './card-content';
import { IDENTITY } from './identity';

/** A tile: the widget of the "app" that its dialog opens. */
@Component({
  selector: 'app-portfolio-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardContent, Glyph, IconTile, VoltCard, MoveHoverDirective, MoveTapDirective, LmnArrowUpRightIcon],
  host: { class: 'block h-full' },
  template: `
    <!-- A native button around the card: Volt has no interactive card. -->
    <button
      type="button"
      [attr.data-testid]="'portfolio-card-' + item().id"
      class="focus-visible:ring-ring focus-visible:ring-offset-background group block h-full w-full cursor-pointer rounded-(--radius-tile) text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      moveWhileTap="press"
      (pointerenter)="fan.set($event.pointerType === 'touch' ? undefined : 'open')"
      (pointerleave)="fan() && fan.set('rest')"
      (click)="select.emit($event.currentTarget)"
    >
      <!-- A container: dragging can put any tile in a narrow or a wide slot. -->
      <volt-card
        class="shadow-tile group-hover:shadow-tile-hover @container relative flex h-full w-full flex-col overflow-hidden rounded-(--radius-tile) border-0 p-5 transition-shadow duration-300 ease-out sm:p-6"
        moveWhileHover="lift"
      >
        <div [class]="aside() ? '@xl:max-w-[42%]' : ''">
          <div class="flex items-center gap-3 pr-10">
            <app-icon-tile variant="solid" [accent]="identity().accent">
              <app-glyph [name]="identity().icon" [size]="20" />
            </app-icon-tile>
            <h2 class="font-heading truncate text-xl font-bold text-foreground">
              {{ item().title }}
            </h2>
          </div>
          @if (item().description) {
            <p class="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {{ item().description }}
            </p>
          }
        </div>

        <!-- Affordance: the tile opens. Decorative; the button itself carries the name. -->
        <span
          aria-hidden="true"
          class="absolute top-5 right-5 z-10 flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition-colors duration-200 group-hover:bg-foreground group-hover:text-background group-focus-visible:bg-foreground group-focus-visible:text-background sm:top-6 sm:right-6"
        >
          <lmn-arrow-up-right [size]="16" />
        </span>

        <app-card-content class="mt-4 flex min-h-0 flex-1 flex-col justify-end" [item]="item()" [fan]="fan()" />
      </volt-card>
    </button>
  `,
})
export class PortfolioCard {
  readonly item = input.required<PortfolioItem>();
  /** Emits the button that was activated; the grid reads its rect and keeps it as the opener. */
  readonly select = output<EventTarget | null>();

  /** The screenshots fan out while a mouse is over the tile. Unset until the first time. */
  protected readonly fan = signal<'open' | 'rest' | undefined>(undefined);
  protected readonly identity = computed(() => IDENTITY[this.item().type]);
  /** Projects keeps its text to the left of the screenshots when there is room. */
  protected readonly aside = computed(() => this.item().type === 'projects');
}
