import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MOVEMENT_STABLE_DIRECTIVES } from 'angular-movement';
import { VoltBadge } from '@voltui/components';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnAtSymbolIcon } from 'lumen-icons/at-symbol';
import { LmnFolderOpenIcon } from 'lumen-icons/folder-open';
import { LmnNewspaperIcon } from 'lumen-icons/newspaper';
import { LmnPuzzlePieceIcon } from 'lumen-icons/puzzle-piece';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';
import { LmnSquare3Stack3dIcon } from 'lumen-icons/square-3-stack-3d';
import { LmnUsersIcon } from 'lumen-icons/users';

import type { PortfolioItem, PortfolioItemType } from '../data/portfolio.types';
import { CardContent } from './card-content';

type Accent = 'primary' | 'secondary' | 'info' | 'success' | 'warning';

// iCloud-style "app" identity for each tile: an icon and an accent tint.
const IDENTITY: Record<PortfolioItemType, { icon: string; accent: Accent }> = {
  projects: { icon: 'folder', accent: 'primary' },
  community: { icon: 'users', accent: 'success' },
  design: { icon: 'puzzle', accent: 'info' },
  social: { icon: 'at', accent: 'secondary' },
  services: { icon: 'sparkles', accent: 'warning' },
  stack: { icon: 'stack', accent: 'primary' },
  articles: { icon: 'news', accent: 'info' },
  about: { icon: 'sparkles', accent: 'primary' },
};

// Tinted icon tile per accent: the same `bg-{color}/10 text-{color}` pairing everywhere,
// so contrast holds under the runtime theme randomizer.
const TILE: Record<Accent, string> = {
  primary: 'bg-primary/12 text-primary',
  secondary: 'bg-secondary/12 text-secondary',
  info: 'bg-info/12 text-info',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-warning',
};

@Component({
  selector: 'app-portfolio-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CardContent,
    VoltBadge,
    ...MOVEMENT_STABLE_DIRECTIVES,
    LmnArrowUpRightIcon,
    LmnAtSymbolIcon,
    LmnFolderOpenIcon,
    LmnNewspaperIcon,
    LmnPuzzlePieceIcon,
    LmnSparklesIcon,
    LmnSquare3Stack3dIcon,
    LmnUsersIcon,
  ],
  // Swapy needs the item to be the slot's direct child, so the host carries the id.
  host: { class: 'block h-full', '[attr.data-swapy-item]': 'item().id' },
  template: `
    <button
      type="button"

      [attr.data-testid]="'portfolio-card-' + item().id"
      class="group/open focus-visible:ring-ring focus-visible:ring-offset-background h-full w-full cursor-pointer rounded-3xl text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      (click)="select.emit($event.currentTarget)"
    >
      <div
        class="group bg-surface shadow-tile hover:shadow-tile-hover h-full w-full overflow-hidden rounded-3xl transition-shadow duration-300 ease-out"
        moveWhileHover="lift"
        moveWhileTap="press"
      >
        <div class="flex h-full flex-col p-5 sm:p-6">
          <div class="mb-2 flex items-center justify-between gap-3">
            <div class="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                class="flex size-9 shrink-0 items-center justify-center rounded-xl"
                [class]="tile()"
              >
                @switch (identity().icon) {
                  @case ('folder') {
                    <lmn-folder-open [size]="20" />
                  }
                  @case ('users') {
                    <lmn-users [size]="20" />
                  }
                  @case ('puzzle') {
                    <lmn-puzzle-piece [size]="20" />
                  }
                  @case ('at') {
                    <lmn-at-symbol [size]="20" />
                  }
                  @case ('stack') {
                    <lmn-square-3-stack-3d [size]="20" />
                  }
                  @case ('news') {
                    <lmn-newspaper [size]="20" />
                  }
                  @default {
                    <lmn-sparkles [size]="20" />
                  }
                }
              </span>
              <h2 class="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                {{ item().title }}
              </h2>
            </div>
            @if (badge(); as label) {
              <volt-badge variant="secondary">{{ label }}</volt-badge>
            }
            <!-- Affordance: the tile opens. Decorative; the button itself carries the name. -->
            <span
              aria-hidden="true"
              class="bg-muted flex size-8 shrink-0 -translate-x-1 translate-y-1 items-center justify-center rounded-full text-foreground opacity-0 transition duration-300 group-hover/open:translate-x-0 group-hover/open:translate-y-0 group-hover/open:opacity-100 group-focus-visible/open:translate-x-0 group-focus-visible/open:translate-y-0 group-focus-visible/open:opacity-100 motion-reduce:transition-none"
            >
              <lmn-arrow-up-right [size]="16" />
            </span>
          </div>

          <p class="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {{ item().description }}
          </p>

          <div class="mt-3 flex flex-1 flex-col justify-end">
            <app-card-content [item]="item()" />
          </div>
        </div>
      </div>
    </button>
  `,
})
export class PortfolioCard {
  readonly item = input.required<PortfolioItem>();
  /** Emits the button that was activated; the grid reads its rect and keeps it as the opener. */
  readonly select = output<EventTarget | null>();

  protected readonly identity = computed(() => IDENTITY[this.item().type]);
  protected readonly tile = computed(() => TILE[this.identity().accent]);
  // TODO(migrate-to-analog 1.2): "Featured"/"Recent" were hard-coded English; add Glossa keys.
  protected readonly badge = computed(() => undefined as string | undefined);
}
