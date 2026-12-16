import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MoveAnimator } from 'angular-movement';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnCloudIcon } from 'lumen-icons/cloud';
import { LmnCodeBracketIcon } from 'lumen-icons/code-bracket';
import { LmnComputerDesktopIcon } from 'lumen-icons/computer-desktop';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnSwatchIcon } from 'lumen-icons/swatch';

import { EcosystemShowcase } from './ecosystem-showcase';
import { SocialPanel } from './social-panel';
import type {
  ArticlesDetails,
  CommunityDetails,
  PortfolioItem,
  ProjectDetail,
  ServiceItem,
  SocialLink,
  StackCategory,
} from '../data/portfolio.types';

type Category = 'projects' | 'templates' | 'games';

/** The body of the modal for each tile type. */
@Component({
  selector: 'app-modal-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    EcosystemShowcase,
    SocialPanel,
    LmnArrowUpRightIcon,
    LmnCloudIcon,
    LmnCodeBracketIcon,
    LmnComputerDesktopIcon,
    LmnGithubIcon,
    LmnSwatchIcon,
  ],
  template: `
    @switch (item().type) {
      @case ('projects') {
        <ul class="flex flex-col gap-4">
          @for (project of projects(); track project.title) {
            <li data-reveal class="bg-muted flex flex-col gap-4 rounded-2xl p-4 sm:flex-row">
              <!-- The wrapper holds the image's place (and a tint) until the file arrives. -->
              <div class="bg-border/60 aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl sm:w-1/3">
                <img
                  [src]="project.image.src"
                  [width]="project.image.width"
                  [height]="project.image.height"
                  [alt]="project.image.alt"
                  loading="lazy"
                  class="size-full object-cover opacity-0 transition-opacity duration-500"
                  (load)="imageLoaded($event)"
                />
              </div>
              <div class="flex min-w-0 flex-1 flex-col gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <a
                    [href]="project.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-lg font-semibold text-foreground underline-offset-4 hover:underline"
                    >{{ project.title }}</a
                  >
                  <span class="bg-surface rounded-full px-2 py-0.5 text-xs font-semibold text-foreground">{{
                    project.role
                  }}</span>
                </div>
                <p class="text-sm text-muted-foreground">{{ project.description }}</p>
                <ul class="mt-auto flex flex-wrap gap-1.5">
                  @for (tech of project.tech; track tech) {
                    <li class="bg-surface rounded-full px-2 py-0.5 text-xs font-semibold text-foreground">
                      {{ tech }}
                    </li>
                  }
                </ul>
              </div>
            </li>
          }
        </ul>
      }
      @case ('stack') {
        <div class="flex flex-col gap-6">
          @for (category of categories(); track category.name) {
            <section data-reveal>
              <h3 class="mb-3 text-sm font-semibold tracking-wide text-foreground uppercase">
                {{ category.name }}
              </h3>
              <ul class="flex flex-wrap gap-3">
                @for (tech of category.items; track tech.slug) {
                  <li
                    class="bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground"
                  >
                    <img
                      [src]="'https://cdn.simpleicons.org/' + tech.slug"
                      alt=""
                      width="18"
                      height="18"
                    />
                    {{ tech.name }}
                  </li>
                }
              </ul>
            </section>
          }
        </div>
      }
      @case ('services') {
        <ul class="grid gap-4 sm:grid-cols-2">
          @for (service of services(); track service.text; let i = $index) {
            <li data-reveal class="bg-muted flex flex-col gap-3 rounded-2xl p-5">
              <span
                aria-hidden="true"
                class="flex size-12 items-center justify-center rounded-xl"
                [class]="accent(i)"
              >
                @switch (service.icon) {
                  @case ('code') {
                    <lmn-code-bracket [size]="24" />
                  }
                  @case ('monitor') {
                    <lmn-computer-desktop [size]="24" />
                  }
                  @case ('palette') {
                    <lmn-swatch [size]="24" />
                  }
                  @default {
                    <lmn-cloud [size]="24" />
                  }
                }
              </span>
              <h3 class="text-lg font-semibold text-foreground">{{ service.text }}</h3>
              <p class="text-sm text-muted-foreground">{{ service.details }}</p>
            </li>
          }
        </ul>
      }
      @case ('community') {
        <div class="flex flex-col gap-4">
          <div role="tablist" class="sticky top-[-1rem] z-10 flex gap-2 bg-surface pb-2 sm:top-[-1.5rem]">
            @for (tab of tabs(); track tab.id) {
              <button
                type="button"
                role="tab"
                class="min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors"
                [class]="
                  category() === tab.id
                    ? 'bg-foreground text-surface'
                    : 'bg-muted text-foreground hover:bg-border'
                "
                [attr.aria-selected]="category() === tab.id"
                (click)="selectTab(tab.id)"
              >
                {{ tab.label }}
              </button>
            }
          </div>
          <ul class="flex flex-col gap-3" role="tabpanel">
            @for (entry of visibleCommunity(); track entry.organization) {
              <li data-reveal class="bg-muted flex flex-col gap-2 rounded-2xl p-4">
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 class="text-base font-semibold text-foreground">{{ entry.organization }}</h3>
                  <span class="text-xs font-semibold text-muted-foreground">{{ entry.role }}</span>
                </div>
                <p class="text-sm text-muted-foreground">{{ entry.description }}</p>
                <div class="flex flex-wrap gap-4 text-sm font-semibold">
                  @if (entry.demoUrl) {
                    <a
                      [href]="entry.demoUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex min-h-11 items-center gap-1 text-foreground underline-offset-4 hover:underline"
                      >{{ community().labels.liveDemo }} <lmn-arrow-up-right [size]="14"
                    /></a>
                  }
                  @if (entry.repoUrl) {
                    <a
                      [href]="entry.repoUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex min-h-11 items-center gap-1 text-foreground underline-offset-4 hover:underline"
                      ><lmn-github [size]="14" /> {{ community().labels.githubRepo }}</a
                    >
                  }
                </div>
              </li>
            }
          </ul>
        </div>
      }
      @case ('articles') {
        <div class="flex flex-col gap-3">
          @for (article of articles().articles; track article.title) {
            <a
              data-reveal
              [href]="article.url"
              target="_blank"
              rel="noopener noreferrer"
              class="bg-muted hover:bg-border flex items-start justify-between gap-3 rounded-2xl p-4 transition-colors"
            >
              <span class="min-w-0">
                <span class="block font-semibold text-foreground">{{ article.title }}</span>
                <span class="block text-sm text-muted-foreground">{{ article.description }}</span>
              </span>
              <lmn-arrow-up-right [size]="20" class="mt-1 shrink-0 text-foreground" />
            </a>
          }
          <a
            [href]="articles().viewMoreUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-foreground underline underline-offset-4"
            >{{ articles().labels.viewMore }} <lmn-arrow-up-right [size]="14"
          /></a>
        </div>
      }
      @case ('design') {
        <app-ecosystem-showcase [details]="item().details" />
      }
      @case ('social') {
        <app-social-panel [links]="links()" />
      }
    }
  `,
})
export class ModalDetails {
  readonly item = input.required<PortfolioItem>();
  /** Emitted once the body has rendered, so the dialog can drop its busy state. */
  readonly ready = output<void>();

  protected readonly projects = computed(() => (this.item().details ?? []) as ProjectDetail[]);
  protected readonly categories = computed(
    () => ((this.item().details as { categories?: StackCategory[] })?.categories ?? []),
  );
  protected readonly services = computed(() => (this.item().details ?? []) as ServiceItem[]);
  protected readonly articles = computed(() => this.item().details as ArticlesDetails);
  protected readonly community = computed(() => this.item().details as CommunityDetails);
  protected readonly links = computed(() => (this.item().content ?? []) as SocialLink[]);

  protected readonly category = signal<Category>('projects');
  protected readonly tabs = computed(() => {
    const { labels } = this.community();
    return [
      { id: 'projects' as const, label: labels.projectsTab },
      { id: 'games' as const, label: labels.gamesTab },
      { id: 'templates' as const, label: labels.templatesTab },
    ];
  });
  protected readonly visibleCommunity = computed(() =>
    this.community().items.filter((entry) => entry.category === this.category()),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animator = inject(MoveAnimator);

  constructor() {
    afterNextRender(() => {
      this.ready.emit();
      this.reveal();
    });
  }

  private readonly injector = inject(Injector);

  protected selectTab(id: Category): void {
    if (this.category() === id) return;
    this.category.set(id);
    afterNextRender(() => this.reveal(), { injector: this.injector });
  }

  protected imageLoaded(event: Event): void {
    (event.target as HTMLElement).classList.remove('opacity-0');
  }

  /** The details rise into place one after another (a no-op under reduced motion). */
  private reveal(): void {
    const items = this.host.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]');
    items.forEach((el, index) => {
      this.animator.animate(
        el,
        { opacity: [0, 1], y: [14, 0] },
        { duration: 420, delay: Math.min(index, 8) * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    });
  }

  private static readonly ACCENTS = [
    'bg-primary/12 text-primary',
    'bg-secondary/12 text-secondary',
    'bg-success/12 text-success',
    'bg-warning/15 text-warning',
  ];

  protected accent(index: number): string {
    return ModalDetails.ACCENTS[index % ModalDetails.ACCENTS.length] ?? '';
  }
}
