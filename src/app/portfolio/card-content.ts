import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LmnArrowRightIcon } from 'lumen-icons/arrow-right';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnRssIcon } from 'lumen-icons/rss';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';

import type {
  ArticlesDetails,
  EcosystemPackage,
  PortfolioItem,
  ProjectDetail,
  ServiceItem,
  SocialLink,
  StackItem,
} from '../data/portfolio.types';

/** The "Open" affordance at the bottom of a tile. */
@Component({
  selector: 'app-card-action',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LmnArrowRightIcon],
  template: `
    <div
      class="flex items-center gap-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary"
    >
      {{ label() }}
      <span class="transition-transform group-hover:translate-x-1">
        <lmn-arrow-right [size]="16" />
      </span>
    </div>
  `,
})
export class CardAction {
  readonly label = input.required<string>();
}

/** What each tile shows under its title: a few rows that tease the modal. */
@Component({
  selector: 'app-card-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CardAction,
    LmnGithubIcon,
    LmnRssIcon,
    LmnSparklesIcon,
  ],
  template: `
    @switch (item().type) {
      @case ('projects') {
        <div class="mt-1 mb-3 flex flex-col gap-2.5">
          @for (project of projects(); track project.title) {
            <div class="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
              <span class="size-1.5 shrink-0 rounded-full bg-primary"></span>
              <span class="flex-1 truncate text-sm font-medium text-foreground">{{
                project.title
              }}</span>
              <span class="flex shrink-0 gap-1.5">
                @for (tech of project.tech.slice(0, 2); track tech; let j = $index) {
                  <span
                    class="rounded-full bg-surface px-2 py-0.5 text-xs font-semibold text-foreground"
                    [class.hidden]="j > 0"
                    [class.sm:inline]="j > 0"
                    >{{ tech }}</span
                  >
                }
              </span>
            </div>
          }
        </div>
        <app-card-action [label]="item().actionLabel ?? ''" />
      }
      @case ('services') {
        <div class="mt-2 mb-3 flex flex-wrap gap-2">
          @for (service of services(); track service.text) {
            <span
              class="inline-block rounded-full border border-border bg-muted px-3 py-1.5 text-sm font-semibold text-foreground"
              >{{ service.text }}</span
            >
          }
        </div>
      }
      @case ('stack') {
        <div class="mt-2 mb-3 flex flex-wrap gap-3">
          @for (tech of stack(); track tech.name) {
            <span
              class="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-sm text-foreground"
            >
              <img
                [src]="'https://cdn.simpleicons.org/' + tech.icon"
                alt=""
                width="16"
                height="16"
                class="opacity-80"
              />
              {{ tech.name }}
            </span>
          }
        </div>
      }
      @case ('social') {
        <div class="mt-2 flex flex-col items-center gap-5">
          <div class="flex justify-center gap-5">
            @for (link of links(); track link.url) {
              <div class="flex flex-col items-center gap-2">
                <span
                  class="flex size-12 items-center justify-center overflow-hidden rounded-xl bg-muted text-foreground"
                  aria-hidden="true"
                >
                  @switch (link.icon) {
                    @case ('github') {
                      <lmn-github [size]="24" />
                    }
                    @case ('blog') {
                      <lmn-rss [size]="24" />
                    }
                    @default {
                      <img
                        [src]="'https://cdn.simpleicons.org/' + link.icon + '/currentColor'"
                        alt=""
                        width="24"
                        height="24"
                        class="opacity-80"
                      />
                    }
                  }
                </span>
                <span class="text-xs font-medium text-muted-foreground">{{ link.label }}</span>
              </div>
            }
          </div>
        </div>
      }
      @case ('articles') {
        <div class="mt-2 mb-1 flex min-h-0 flex-1 flex-col">
          <div class="min-h-0 flex-1 space-y-2 overflow-hidden">
            @if (articles().labels.heading) {
              <p class="text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
                {{ articles().labels.heading }}
              </p>
            }
            @for (article of articles().articles.slice(0, 2); track article.title) {
              <div class="rounded-xl bg-muted px-3 py-2">
                <p class="truncate text-sm font-medium text-foreground">{{ article.title }}</p>
                <p class="truncate text-xs text-muted-foreground">{{ article.description }}</p>
              </div>
            }
          </div>
          <div class="mt-3"><app-card-action [label]="item().actionLabel ?? ''" /></div>
        </div>
      }
      @case ('community') {
        <div class="mt-3 flex flex-col gap-2">
          <app-card-action [label]="item().actionLabel ?? ''" />
        </div>
      }
      @case ('design') {
        <div class="mt-1 mb-2 flex flex-col gap-1">
          @for (pkg of packages().slice(0, 3); track pkg.title) {
            <div class="flex items-center gap-2 rounded-xl bg-muted px-2.5 py-1">
              <span
                class="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
                aria-hidden="true"
                ><lmn-sparkles [size]="12"
              /></span>
              <span class="flex-1 truncate font-mono text-xs font-medium text-foreground sm:text-sm">{{
                pkg.title
              }}</span>
            </div>
          }
        </div>
        <app-card-action [label]="item().actionLabel ?? ''" />
      }
    }
  `,
})
export class CardContent {
  readonly item = input.required<PortfolioItem>();

  protected readonly projects = computed(() => (this.item().details ?? []) as ProjectDetail[]);
  protected readonly packages = computed(() => (this.item().details ?? []) as EcosystemPackage[]);
  protected readonly services = computed(() => (this.item().content ?? []) as ServiceItem[]);
  protected readonly stack = computed(() => (this.item().content ?? []) as StackItem[]);
  protected readonly links = computed(() => (this.item().content ?? []) as SocialLink[]);
  protected readonly articles = computed(() => this.item().details as ArticlesDetails);
}
