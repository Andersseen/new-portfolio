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
  viewChild,
} from '@angular/core';
import { MoveAnimator } from 'angular-movement';
import {
  VoltBadge,
  VoltCard,
  VoltCardDescription,
  VoltCardHeader,
  VoltCardTitle,
  VoltNativeButton,
  VoltTabs,
  VoltTabsContent,
  VoltTabsList,
  VoltTabsTrigger,
} from '@voltui/components/quartz';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnGithubIcon } from 'lumen-icons/github';

import { EcosystemShowcase } from './ecosystem-showcase';
import { SocialPanel } from './social-panel';
import { Glyph } from '../ui/glyph';
import { IconTile, accentAt } from '../ui/icon-tile';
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
    Glyph,
    IconTile,
    SocialPanel,
    VoltBadge,
    VoltCard,
    VoltCardDescription,
    VoltCardHeader,
    VoltCardTitle,
    VoltNativeButton,
    VoltTabs,
    VoltTabsContent,
    VoltTabsList,
    VoltTabsTrigger,
    LmnArrowUpRightIcon,
    LmnGithubIcon,
  ],
  template: `
    @switch (item().type) {
      @case ('projects') {
        <!-- The first project leads across both columns; the rest form a gallery under it. -->
        <ul class="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          @for (project of projects(); track project.title; let first = $first) {
            <li data-reveal [class]="first ? 'sm:col-span-2' : ''">
              <!-- The title's link is stretched over the card, so all of it can be clicked. -->
              <volt-card class="group relative border-0 bg-transparent shadow-none">
                <!-- The wrapper holds the image's place (and a tint) until the file arrives. -->
                <div
                  [class]="
                    'ring-border/60 overflow-hidden rounded-(--radius-cell) bg-muted ring-1 group-focus-within:ring-ring group-focus-within:ring-2 ' +
                    (first ? 'aspect-16/10 sm:aspect-2/1' : 'aspect-16/10')
                  "
                >
                  <img
                    [src]="project.image.src"
                    [width]="project.image.width"
                    [height]="project.image.height"
                    alt=""
                    loading="lazy"
                    class="size-full object-cover object-top opacity-0 transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                    (load)="imageLoaded($event)"
                  />
                </div>
                <volt-card-header class="gap-1 p-0 pt-4">
                  <volt-card-title>
                    <h3>
                      <a
                        voltButton
                        variant="link"
                        [href]="project.link"
                        target="_blank"
                        rel="noopener noreferrer"
                        [class]="
                          'font-heading h-auto justify-start gap-1.5 px-0 font-bold text-foreground after:absolute after:inset-0 focus-visible:ring-0 ' +
                          (first ? 'text-2xl' : 'text-lg')
                        "
                        >{{ project.title }}
                        <lmn-arrow-up-right
                          [size]="16"
                          class="text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      /></a>
                    </h3>
                  </volt-card-title>
                  <p class="text-sm font-medium text-foreground">{{ project.role }}</p>
                  <volt-card-description class="leading-relaxed text-pretty">{{
                    project.description
                  }}</volt-card-description>
                  <ul class="flex flex-wrap gap-1.5 pt-2">
                    @for (tech of project.tech; track tech) {
                      <li class="flex"><volt-badge variant="secondary">{{ tech }}</volt-badge></li>
                    }
                  </ul>
                </volt-card-header>
              </volt-card>
            </li>
          }
        </ul>
      }
      @case ('stack') {
        <div class="flex flex-col gap-7">
          @for (category of categories(); track category.name) {
            <section data-reveal>
              <h3 class="font-heading mb-3 text-lg font-bold text-foreground">
                {{ category.name }}
              </h3>
              <ul class="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                @for (tech of category.items; track tech.name) {
                  <li>
                    <volt-card
                      class="flex flex-col items-center gap-2.5 rounded-(--radius-cell) border-0 bg-muted px-1 py-4 text-foreground shadow-none"
                    >
                      <app-glyph [name]="tech.icon" [size]="24" />
                      <span class="max-w-full truncate text-xs font-medium">{{ tech.name }}</span>
                    </volt-card>
                  </li>
                }
              </ul>
            </section>
          }
        </div>
      }
      @case ('services') {
        <ul class="grid gap-3 sm:grid-cols-2 sm:gap-4">
          @for (service of services(); track service.text; let i = $index) {
            <li data-reveal class="flex">
              <volt-card class="w-full rounded-(--radius-cell) border-0 bg-muted shadow-none">
                <volt-card-header class="gap-2 p-5">
                  <app-icon-tile class="mb-2" variant="solid" [accent]="accent(i)">
                    <app-glyph [name]="service.icon" [size]="20" />
                  </app-icon-tile>
                  <volt-card-title class="font-heading text-lg leading-snug font-bold tracking-normal"
                    ><h3>{{ service.text }}</h3></volt-card-title
                  >
                  <volt-card-description class="leading-relaxed text-pretty">{{
                    service.details
                  }}</volt-card-description>
                </volt-card-header>
              </volt-card>
            </li>
          }
        </ul>
      }
      @case ('community') {
        <volt-tabs [value]="category()" (valueChange)="selectTab($event)">
          <!-- The wrapper sticks (Volt's list does not) and hides what scrolls under it. -->
          <div class="sticky -top-1 z-10 bg-surface pt-1 pb-3">
            <!-- A segmented control: the tabs are equally wide, so one thumb slides behind them. -->
            <volt-tabs-list class="relative flex h-auto w-full rounded-(--radius-cell)">
              <span
                #thumb
                data-thumb
                aria-hidden="true"
                class="absolute inset-y-1 w-[calc((100%-0.5rem)/3)] rounded-[0.75rem] bg-surface shadow-sm dark:bg-foreground/15"
                [style.left]="'calc(0.25rem + (100% - 0.5rem) / 3 * ' + tabIndex() + ')'"
              ></span>
              @for (tab of tabs(); track tab.id) {
                <volt-tabs-trigger
                  [value]="tab.id"
                  class="relative min-h-11 min-w-0 flex-1 rounded-[0.75rem] hover:text-foreground data-[state=active]:border-0 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >{{ tab.label }}</volt-tabs-trigger
                >
              }
            </volt-tabs-list>
          </div>
          @for (tab of tabs(); track tab.id) {
            <volt-tabs-content [value]="tab.id">
              <ul class="divide-border/70 divide-y">
                @for (entry of entries(tab.id); track entry.organization; let i = $index) {
                  <li data-reveal class="flex gap-4 py-4 first:pt-2 last:pb-0">
                    <app-icon-tile size="lg" [accent]="accent(i)">
                      <app-glyph [name]="entry.icon" [size]="24" />
                    </app-icon-tile>
                    <div class="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                      <div class="min-w-0 flex-1">
                        <h3 class="leading-snug font-bold text-foreground">{{ entry.organization }}</h3>
                        <p class="text-xs text-muted-foreground">{{ entry.role }}</p>
                        @if (entry.description) {
                          <p class="mt-1 text-sm leading-relaxed text-pretty text-muted-foreground">
                            {{ entry.description }}
                          </p>
                        }
                      </div>
                      <div class="flex shrink-0 items-center gap-1">
                        @if (entry.repoUrl) {
                          <a
                            voltButton
                            variant="ghost"
                            size="icon"
                            class="size-11 rounded-full max-sm:order-1"
                            [href]="entry.repoUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            [attr.aria-label]="community().labels.githubRepo + ': ' + entry.organization"
                            ><lmn-github [size]="20" /></a
                          >
                        }
                        @if (entry.demoUrl) {
                          <a
                            voltButton
                            variant="ghost"
                            class="min-h-11 rounded-full bg-muted hover:bg-foreground/12 px-4 text-foreground"
                            [href]="entry.demoUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            >{{ community().labels.liveDemo }} <lmn-arrow-up-right [size]="14"
                          /></a>
                        }
                      </div>
                    </div>
                  </li>
                }
              </ul>
            </volt-tabs-content>
          }
        </volt-tabs>
      }
      @case ('articles') {
        <div class="flex flex-col gap-5">
          <ul class="divide-border/70 divide-y">
            @for (article of articles().articles; track article.title; let first = $first) {
              <li data-reveal class="group relative flex items-start justify-between gap-5 py-5 first:pt-1">
                <div class="min-w-0">
                  <h3>
                    <!-- Stretched over the row, so all of it can be clicked. -->
                    <a
                      voltButton
                      variant="link"
                      [href]="article.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      [class]="
                        'inline h-auto px-0 text-left whitespace-normal text-foreground after:absolute after:inset-0 ' +
                        (first
                          ? 'font-heading text-2xl leading-tight font-bold'
                          : 'text-base leading-snug font-bold')
                      "
                      >{{ article.title }}</a
                    >
                  </h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-pretty text-muted-foreground">
                    {{ article.description }}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors duration-200 group-focus-within:bg-foreground group-focus-within:text-background group-hover:bg-foreground group-hover:text-background"
                >
                  <lmn-arrow-up-right [size]="16" />
                </span>
              </li>
            }
          </ul>
          <a
            voltButton
            variant="ghost"
            [href]="articles().viewMoreUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="min-h-11 self-start rounded-full bg-muted hover:bg-foreground/12 px-5 text-foreground"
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

  protected readonly accent = accentAt;
  protected readonly category = signal<Category>('projects');
  protected readonly tabIndex = computed(() => this.tabs().findIndex(({ id }) => id === this.category()));
  protected readonly tabs = computed(() => {
    const { labels } = this.community();
    return [
      { id: 'projects' as const, label: labels.projectsTab },
      { id: 'games' as const, label: labels.gamesTab },
      { id: 'templates' as const, label: labels.templatesTab },
    ];
  });
  protected entries(category: Category) {
    return this.community().items.filter((entry) => entry.category === category);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animator = inject(MoveAnimator);
  private readonly thumb = viewChild<ElementRef<HTMLElement>>('thumb');

  constructor() {
    afterNextRender(() => {
      this.ready.emit();
      this.reveal();
    });
  }

  private readonly injector = inject(Injector);

  protected selectTab(id: string | undefined): void {
    if (!id || this.category() === id) return;
    const thumb = this.thumb()?.nativeElement;
    const from = thumb?.getBoundingClientRect().left ?? 0;
    this.category.set(id as Category);
    afterNextRender(
      () => {
        if (thumb) this.slide(thumb, from);
        this.reveal();
      },
      { injector: this.injector },
    );
  }

  /**
   * The thumb is already in its new place: play the way there. It is placed with `left`, because
   * Angular Movement owns its transform.
   */
  private slide(thumb: HTMLElement, from: number): void {
    this.animator.clear(thumb, ['x']);
    this.animator.animate(thumb, { x: [from - thumb.getBoundingClientRect().left, 0] }, { duration: 300 });
  }

  protected imageLoaded(event: Event): void {
    const image = event.target as HTMLElement;
    image.classList.remove('opacity-0');
    this.animator.animate(image, { opacity: [0, 1] }, { duration: 500, easing: 'ease-out' });
  }

  /** The details rise into place one after another (a no-op under reduced motion). */
  private reveal(): void {
    // Every tab panel is in the DOM; only the one on screen moves.
    const items = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]'),
    ).filter((el) => !el.closest('[role=tabpanel][data-state=inactive]'));
    items.forEach((el, index) => {
      this.animator.animate(
        el,
        { opacity: [0, 1], y: [14, 0] },
        { duration: 420, delay: Math.min(index, 8) * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    });
  }
}
