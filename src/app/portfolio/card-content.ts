import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { VoltBadge, VoltCard } from '@voltui/components/quartz';
import { MoveVariantsDirective } from 'angular-movement';

import type {
  ArticlesDetails,
  CommunityDetails,
  EcosystemPackage,
  PortfolioItem,
  ProjectDetail,
  ServiceItem,
  SocialLink,
  StackItem,
} from '../data/portfolio.types';
import { Glyph } from '../ui/glyph';
import { IconTile, accentAt } from '../ui/icon-tile';

const REST = { x: 0, y: 0, rotate: 0 };
// Three windows, fanned out. Hover opens the fan a little: the tile holds more than it shows.
const FAN = [
  { place: 'left-0 top-[14%] -rotate-6', variants: { rest: REST, open: { x: -12, y: 0, rotate: -3 } } },
  { place: 'right-0 top-[8%] rotate-6', variants: { rest: REST, open: { x: 12, y: 0, rotate: 3 } } },
  { place: 'left-1/2 top-[26%] -translate-x-1/2', variants: { rest: REST, open: { x: 0, y: -8, rotate: 0 } } },
];

/**
 * What each tile shows under its title: a glance at the content of its dialog. It is laid out for
 * the slot the tile is in (`@xl:` is a two-column slot), not for the viewport.
 */
@Component({
  selector: 'app-card-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Glyph, IconTile, MoveVariantsDirective, VoltBadge, VoltCard],
  template: `
    @switch (item().type) {
      @case ('projects') {
        <ul class="hidden max-w-[36%] flex-col gap-2 @xl:flex">
          @for (project of projects(); track project.title) {
            <li class="flex items-center gap-2.5 text-sm font-medium text-foreground">
              <span class="size-1.5 shrink-0 rounded-full bg-primary"></span>
              <span class="truncate">{{ project.title }}</span>
            </li>
          }
        </ul>
        <div
          aria-hidden="true"
          class="relative -mx-1 -mb-6 h-44 @xl:absolute @xl:inset-y-6 @xl:right-18 @xl:mx-0 @xl:mb-0 @xl:h-auto @xl:w-[46%]"
        >
          @for (shot of shots(); track shot.project.title) {
            <div [class]="'absolute w-[72%] ' + shot.place">
              <img
                [src]="shot.project.image.src"
                [width]="shot.project.image.width"
                [height]="shot.project.image.height"
                alt=""
                draggable="false"
                class="ring-border/60 block aspect-16/10 h-auto w-full rounded-(--radius-cell) object-cover object-top shadow-xl ring-1"
                [moveVariants]="shot.variants"
                [moveVariant]="fan()"
                [moveDuration]="500"
              />
            </div>
          }
        </div>
      }
      @case ('community') {
        <div class="grid grid-cols-4 gap-2.5 @xl:grid-cols-8">
          @for (entry of openSource(); track entry.organization; let i = $index) {
            <app-icon-tile size="fill" class="h-12 @xl:h-20" [accent]="accent(i)">
              <app-glyph [name]="entry.icon" [size]="24" />
            </app-icon-tile>
          }
        </div>
        <dl class="mt-4 flex justify-between gap-3">
          @for (stat of stats(); track stat.label) {
            <div class="flex min-w-0 flex-col-reverse">
              <dt class="truncate text-xs text-muted-foreground">{{ stat.label }}</dt>
              <dd class="font-heading text-xl leading-tight font-bold text-foreground tabular-nums">
                {{ stat.count }}
              </dd>
            </div>
          }
        </dl>
      }
      @case ('design') {
        <ul [class]="group">
          @for (pkg of packages(); track pkg.title; let i = $index) {
            <li [class]="row">
              <app-glyph [name]="pkg.icon" [size]="16" class="text-muted-foreground" />
              <span class="truncate font-mono text-xs text-foreground sm:text-[0.8125rem]">{{ pkg.title }}</span>
            </li>
          }
        </ul>
      }
      @case ('services') {
        <ul [class]="group">
          @for (service of services(); track service.text) {
            <li [class]="row">
              <app-glyph [name]="service.icon" [size]="16" class="text-muted-foreground" />
              <span class="truncate text-sm font-medium text-foreground">{{ service.text }}</span>
            </li>
          }
        </ul>
      }
      @case ('social') {
        <div class="grid min-h-44 flex-1 grid-cols-2 gap-2.5 @xl:grid-cols-4">
          @for (link of links(); track link.url) {
            <volt-card class="flex flex-col justify-between rounded-(--radius-cell) border-0 bg-muted p-3.5 text-foreground shadow-none">
              <app-glyph [name]="link.icon" [size]="24" />
              <span class="text-sm font-medium">{{ link.label }}</span>
            </volt-card>
          }
        </div>
      }
      @case ('stack') {
        <!-- Chips in a narrow slot, cells in a wide one: the name is always there to read. -->
        <ul class="flex flex-wrap gap-1.5 @xl:hidden">
          @for (tech of stack(); track tech.name; let i = $index) {
            <li [class]="i < 8 ? 'flex' : 'hidden @xs:flex'">
              <volt-badge variant="secondary" class="gap-1.5">
                <app-glyph [name]="tech.icon" [size]="12" />{{ tech.name }}
              </volt-badge>
            </li>
          }
        </ul>
        <ul class="hidden grid-cols-6 gap-2.5 @xl:grid">
          @for (tech of stack(); track tech.name) {
            <li>
              <volt-card
                class="flex h-20 flex-col items-center justify-center gap-1.5 rounded-(--radius-cell) border-0 bg-muted text-foreground shadow-none"
              >
                <app-glyph [name]="tech.icon" [size]="24" />
                <span class="text-xs">{{ tech.name }}</span>
              </volt-card>
            </li>
          }
        </ul>
      }
      @case ('articles') {
        <div class="flex min-h-0 flex-1 flex-col gap-4 @xl:flex-row @xl:items-end @xl:gap-8">
          @if (lead(); as article) {
            <div class="min-w-0 flex-1">
              <p class="text-xs font-medium text-muted-foreground">{{ articles().labels.heading }}</p>
              <p class="font-heading mt-1.5 line-clamp-3 text-xl leading-tight font-bold text-balance text-foreground @xl:text-2xl">
                {{ article.title }}
              </p>
              <p class="mt-2 line-clamp-2 hidden text-sm leading-relaxed text-muted-foreground @xl:[display:-webkit-box]">
                {{ article.description }}
              </p>
            </div>
          }
          <ul class="min-w-0 flex-1">
            @for (article of rest(); track article.title; let last = $last) {
              <li [class]="'border-t border-border/70 pt-2.5 pb-2.5 @xl:first:border-t-0 @xl:last:pb-0 ' + (last ? 'hidden @xl:block' : '')">
                <p class="line-clamp-2 text-sm leading-snug font-medium text-foreground">{{ article.title }}</p>
              </li>
            }
          </ul>
        </div>
      }
    }
  `,
})
export class CardContent {
  readonly item = input.required<PortfolioItem>();

  /** Whether the screenshots are fanned out; unset until the tile is first hovered. */
  readonly fan = input<'open' | 'rest'>();

  protected readonly accent = accentAt;
  /** An inset grouped list; in a wide slot it becomes two columns. */
  protected readonly group =
    'overflow-hidden rounded-(--radius-cell) bg-muted @xl:grid @xl:grid-cols-2';
  protected readonly row =
    'flex h-10 items-center gap-3 px-3.5 shadow-[inset_0_-1px_0_var(--color-border)] last:shadow-none @xl:h-14';

  protected readonly projects = computed(() => (this.item().details ?? []) as ProjectDetail[]);
  /** Back to front, so the first project ends up on top. */
  protected readonly shots = computed(() =>
    this.projects()
      .slice(0, FAN.length)
      .reverse()
      .map((project, index) => ({ project, ...FAN[index]! })),
  );
  protected readonly packages = computed(() => (this.item().details ?? []) as EcosystemPackage[]);
  protected readonly services = computed(() => (this.item().content ?? []) as ServiceItem[]);
  protected readonly stack = computed(() => (this.item().content ?? []) as StackItem[]);
  protected readonly links = computed(() => (this.item().content ?? []) as SocialLink[]);

  protected readonly articles = computed(() => this.item().details as ArticlesDetails);
  protected readonly lead = computed(() => this.articles().articles[0]);
  protected readonly rest = computed(() => this.articles().articles.slice(1, 4));

  private readonly community = computed(() => this.item().details as CommunityDetails);
  protected readonly openSource = computed(() =>
    this.community().items.filter(({ category }) => category === 'projects').slice(0, 8),
  );
  protected readonly stats = computed(() => {
    const { items, labels } = this.community();
    return [
      { category: 'projects', label: labels.projectsTab },
      { category: 'templates', label: labels.templatesTab },
      { category: 'games', label: labels.gamesTab },
    ].map(({ category, label }) => ({
      label,
      count: items.filter((entry) => entry.category === category).length,
    }));
  });
}
