import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnRssIcon } from 'lumen-icons/rss';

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
import { BrandIcon } from '../ui/brand-icon';
import { Glyph } from '../ui/glyph';
import { IconTile, accentAt } from '../ui/icon-tile';

// Three windows, fanned out. Hover opens the fan a little: the tile holds more than it shows.
const FAN = [
  'left-0 top-[14%] -rotate-6 group-hover:-translate-x-[5%] group-hover:-rotate-9',
  'right-0 top-[8%] rotate-6 group-hover:translate-x-[5%] group-hover:rotate-9',
  'left-1/2 top-[26%] -translate-x-1/2 group-hover:-translate-y-[5%]',
] as const;

/**
 * What each tile shows under its title: a glance at the content of its dialog. It is laid out for
 * the slot the tile is in (`@xl:` is a two-column slot), not for the viewport.
 */
@Component({
  selector: 'app-card-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BrandIcon, Glyph, IconTile, LmnGithubIcon, LmnRssIcon],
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
          @for (project of shots(); track project.title; let i = $index) {
            <img
              [src]="project.image.src"
              [width]="project.image.width"
              [height]="project.image.height"
              alt=""
              draggable="false"
              [class]="
                'ring-border/60 absolute aspect-16/10 h-auto w-[72%] rounded-(--radius-cell) object-cover object-top shadow-xl ring-1 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ' +
                fan[i]
              "
            />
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
            <div class="flex flex-col justify-between rounded-(--radius-cell) bg-muted p-3.5 text-foreground">
              @switch (link.icon) {
                @case ('github') {
                  <lmn-github [size]="24" class="self-start" />
                }
                @case ('blog') {
                  <lmn-rss [size]="24" class="self-start" />
                }
                @default {
                  <app-brand-icon [slug]="link.icon" [size]="24" [mono]="true" />
                }
              }
              <span class="text-sm font-medium">{{ link.label }}</span>
            </div>
          }
        </div>
      }
      @case ('stack') {
        <ul class="grid grid-cols-4 gap-2.5 @xl:grid-cols-6">
          @for (tech of stack(); track tech.name) {
            <li class="flex h-12 flex-col items-center justify-center gap-1.5 rounded-(--radius-cell) bg-muted text-foreground @xl:h-20">
              <app-brand-icon [slug]="tech.icon" [size]="24" />
              <span class="sr-only text-xs @xl:not-sr-only">{{ tech.name }}</span>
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

  protected readonly fan = FAN;
  protected readonly accent = accentAt;
  /** An inset grouped list; in a wide slot it becomes two columns. */
  protected readonly group =
    'overflow-hidden rounded-(--radius-cell) bg-muted @xl:grid @xl:grid-cols-2';
  protected readonly row =
    'flex h-10 items-center gap-3 px-3.5 shadow-[inset_0_-1px_0_var(--color-border)] last:shadow-none @xl:h-14';

  protected readonly projects = computed(() => (this.item().details ?? []) as ProjectDetail[]);
  /** Back to front, so the first project ends up on top. */
  protected readonly shots = computed(() => this.projects().slice(0, 3).reverse());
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
