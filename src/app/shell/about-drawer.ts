import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  output,
} from '@angular/core';
import {
  VoltDialogRef,
  VoltDialogRoot,
  VoltDrawerContent,
  VoltDrawerOverlay,
  VoltDrawerTitle,
  VoltNativeButton,
  VoltCard,
} from '@voltui/components/quartz';
import { MoveAnimator } from 'angular-movement';
import { LmnArrowDownTrayIcon } from 'lumen-icons/arrow-down-tray';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnXMarkIcon } from 'lumen-icons/x-mark';
import { LmnRssIcon } from 'lumen-icons/rss';

import { aboutMeData } from '../data/portfolio';
import { injectAppI18n } from '../i18n/inject';
import { BrandIcon } from '../ui/brand-icon';
import { BACKDROP, onOverlayExit } from '../ui/overlay-motion';
import { SheetDrag } from '../ui/sheet-drag';
import { GithubActivity } from './github-activity';

const SLIDE_MS = 420;
const EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';

interface AboutDetails {
  title: string;
  bio: string[];
  philosophy: string;
  goal: string;
  social: { label: string; url: string; icon: string }[];
}

/** What the sheet shows, and how it slides. It is Volt's `voltDrawerContent` element. */
@Component({
  selector: 'app-about-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    GithubActivity,
    VoltDrawerTitle,
    VoltNativeButton,
    VoltCard,
    BrandIcon,
    LmnArrowDownTrayIcon,
    LmnGithubIcon,
    LmnXMarkIcon,
    LmnRssIcon,
  ],
  // Transparent, not hidden, until it slides: Volt moves focus inside before the first frame.
  host: { style: 'opacity: 0' },
  template: `
    <!-- The handle: the sheet can be pulled down by it. The button does the same. -->
    <div
      data-testid="about-handle"
      class="relative flex h-14 shrink-0 cursor-grab touch-none items-center justify-end px-4 select-none active:cursor-grabbing sm:px-6"
      (pointerdown)="drag.start($event)"
    >
      <span
        aria-hidden="true"
        class="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-foreground/20"
      ></span>
      <button
        voltButton
        type="button"
        variant="ghost"
        size="icon"
        class="mt-4 size-11 rounded-full bg-muted hover:bg-foreground/12"
        data-testid="about-close"
        [attr.aria-label]="i18n.t('portfolio.aboutMe.close')"
        (click)="dialog.close()"
      >
        <lmn-x-mark [size]="20" />
      </button>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <header class="mx-auto max-w-3xl px-6 pt-4 pb-8 text-center sm:px-12 sm:pt-6">
        <h2
          voltDrawerTitle
          class="font-heading text-5xl leading-none font-bold tracking-tight text-foreground sm:text-7xl"
        >
          {{ name() }}<span class="text-primary">.</span>
        </h2>
        <p class="font-heading mt-5 text-xl leading-tight font-bold text-balance text-foreground sm:text-2xl">
          {{ i18n.t('portfolio.hero.role') }}
        </p>
        <p class="mt-2 text-base text-pretty text-muted-foreground">{{ i18n.t('portfolio.hero.headline') }}</p>
      </header>

      <div class="mx-auto max-w-4xl px-6 pb-12 sm:px-12">
        <div class="mx-auto max-w-2xl space-y-3 text-center text-base leading-[1.8] text-muted-foreground">
          @for (paragraph of about().bio; track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>

        <div class="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4">
          <volt-card [class]="panel">
            <h3 class="font-heading text-lg font-bold text-foreground">
              {{ i18n.t('portfolio.aboutMe.philosophyLabel') }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
              {{ about().philosophy }}
            </p>
          </volt-card>
          <volt-card [class]="panel">
            <h3 class="font-heading text-lg font-bold text-foreground">
              {{ i18n.t('portfolio.aboutMe.missionLabel') }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">{{ about().goal }}</p>
          </volt-card>
        </div>

        <div class="mt-3 sm:mt-4"><app-github-activity username="andersseen" /></div>

        <div class="mt-10 flex flex-col items-center gap-4">
          <h3 class="font-heading text-lg font-bold text-foreground">
            {{ i18n.t('portfolio.aboutMe.connectLabel') }}
          </h3>
          <ul class="flex flex-wrap justify-center gap-3">
            @for (link of about().social; track link.url) {
              <li>
                <a
                  [href]="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  voltButton
                  variant="ghost"
                  class="min-h-11 gap-2.5 rounded-full bg-muted hover:bg-foreground/12 px-5 text-foreground"
                >
                  @switch (link.icon) {
                    @case ('github') {
                      <lmn-github [size]="16" />
                    }
                    @case ('blog') {
                      <lmn-rss [size]="16" />
                    }
                    @default {
                      <app-brand-icon [slug]="link.icon" [size]="16" [mono]="true" />
                    }
                  }
                  {{ link.label }}
                </a>
              </li>
            }
          </ul>
        </div>
        <div class="mt-8 flex justify-center">
          <a
            href="/andrii-pap.pdf"
            download
            voltButton
            class="min-h-11 rounded-full px-6 font-semibold"
          >
            <lmn-arrow-down-tray [size]="16" /> {{ i18n.t('cv.download') }}
          </a>
        </div>

      </div>
    </div>
  `,
})
export class AboutSheet {
  protected readonly dialog = inject(VoltDialogRef);
  protected readonly i18n = injectAppI18n();
  protected readonly about = computed(
    () =>
      aboutMeData((key) => this.i18n.t(key as never) as string).details as AboutDetails,
  );
  // The greeting ends with the name in every locale: "Hello, I'm Andersseen" -> "Andersseen"
  protected readonly name = computed(() => this.about().title.match(/[^\s,]+$/)?.[0] ?? 'Andersseen');

  protected readonly panel = 'rounded-(--radius-cell) border-0 bg-muted p-6 shadow-none';
  protected readonly drag = new SheetDrag({ enabled: () => true, dismiss: () => this.dialog.close() });

  private readonly animator = inject(MoveAnimator);
  private readonly sheet = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => {
      this.sheet.style.opacity = '1';
      // The engine composes its own `y`, so the sheet moves by its pixel height.
      this.animator.animate(
        this.sheet,
        { y: [this.sheet.offsetHeight, 0] },
        { duration: SLIDE_MS, easing: EASING },
      );
    });
    onOverlayExit(() => this.drag.leave());
  }
}

/**
 * The "About me" bottom sheet: a Volt UI drawer. It is created when opened and removed after it
 * slides out, so the app shell only owns an `open` flag. Volt's `voltDrawer` needs a trigger and
 * has no controlled form, so the drawer parts sit in a `voltDialogRoot`, which has one.
 */
@Component({
  selector: 'app-about-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AboutSheet, VoltDialogRoot, VoltDrawerContent, VoltDrawerOverlay],
  template: `
    <ng-template
      voltDialogRoot
      [open]="true"
      initialFocus="[data-testid='about-close']"
      (closed)="closed.emit()"
    >
      <div voltDrawerOverlay [class]="backdrop"></div>
      <app-about-sheet
        voltDrawerContent
        side="bottom"
        class="bg-surface flex h-auto max-h-[92dvh] flex-col overflow-hidden rounded-t-[2.5rem] border-t-0 transition-none"
      />
    </ng-template>
  `,
})
export class AboutDrawer {
  readonly closed = output<void>();

  protected readonly backdrop = BACKDROP;
}
