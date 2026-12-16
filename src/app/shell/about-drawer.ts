import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { VoltButton } from '@voltui/components';
import { MoveAnimator } from 'angular-movement';
import { LmnArrowDownTrayIcon } from 'lumen-icons/arrow-down-tray';
import { LmnChevronDownIcon } from 'lumen-icons/chevron-down';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnLinkIcon } from 'lumen-icons/link';
import { LmnRssIcon } from 'lumen-icons/rss';

import { aboutMeData } from '../data/portfolio';
import { injectAppI18n } from '../i18n/inject';
import { GithubActivity } from './github-activity';

const SLIDE_MS = 350;
const EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

interface AboutDetails {
  title: string;
  bio: string[];
  philosophy: string;
  goal: string;
  social: { label: string; url: string; icon: string }[];
}

/**
 * The "About me" bottom sheet. It is created when opened and removed after it slides out,
 * so the app shell only owns an `open` flag.
 */
@Component({
  selector: 'app-about-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GithubActivity, VoltButton, LmnArrowDownTrayIcon, LmnChevronDownIcon, LmnGithubIcon, LmnLinkIcon, LmnRssIcon],
  template: `
    <div
      #backdrop
      class="fixed inset-0 z-60 bg-black/50 backdrop-blur-sm"
      style="opacity: 0"
      aria-hidden="true"
      (click)="requestClose()"
    ></div>

    <div
      #sheet
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-drawer-title"
      class="bg-surface border-border fixed right-0 bottom-0 left-0 z-61 flex max-h-[85vh] flex-col overflow-hidden rounded-t-[2.5rem] border-t shadow-[0_-10px_40px_rgba(0,0,0,0.15)]"
      style="visibility: hidden"
    >
      <div class="border-border flex shrink-0 items-center justify-center border-b py-2">
        <volt-button #closeButton variant="ghost" (click)="requestClose()">
          <lmn-chevron-down [size]="16" /> {{ i18n.t('portfolio.aboutMe.close') }}
        </volt-button>
      </div>

      <div class="flex-1 overflow-y-auto">
        <header class="mx-auto max-w-3xl px-6 pt-12 pb-8 text-center sm:px-12 sm:pt-16">
          <h2
            id="about-drawer-title"
            class="font-heading text-5xl leading-none font-black tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            {{ name() }}<span class="text-primary">.</span>
          </h2>
          <p class="mt-4 text-lg font-medium text-foreground">{{ i18n.t('portfolio.hero.role') }}</p>
          <p class="mt-2 text-base text-muted-foreground">{{ i18n.t('portfolio.hero.headline') }}</p>
        </header>

        <div class="mx-auto max-w-4xl px-6 pb-12 sm:px-12">
          <div class="mx-auto max-w-2xl space-y-3 text-center text-base leading-[1.8] text-muted-foreground">
            @for (paragraph of about().bio; track $index) {
              <p>{{ paragraph }}</p>
            }
          </div>

          <hr class="border-border my-8 border-dashed" />

          <div class="mx-auto grid max-w-2xl gap-8 sm:grid-cols-2">
            <div class="text-center sm:text-left">
              <h3 class="mb-3 text-[11px] font-medium tracking-[0.15em] text-muted-foreground uppercase">
                {{ i18n.t('portfolio.aboutMe.philosophyLabel') }}
              </h3>
              <p class="text-sm leading-relaxed text-muted-foreground italic">
                "{{ about().philosophy }}"
              </p>
            </div>
            <div class="text-center sm:text-left">
              <h3 class="mb-3 text-[11px] font-medium tracking-[0.15em] text-muted-foreground uppercase">
                {{ i18n.t('portfolio.aboutMe.missionLabel') }}
              </h3>
              <p class="text-sm leading-relaxed text-muted-foreground">{{ about().goal }}</p>
            </div>
          </div>

          <hr class="border-border my-8 border-dashed" />

          <div class="flex flex-col items-center gap-4">
            <h3 class="text-[11px] font-medium tracking-[0.15em] text-muted-foreground uppercase">
              {{ i18n.t('portfolio.aboutMe.connectLabel') }}
            </h3>
            <ul class="flex flex-wrap justify-center gap-3">
              @for (link of about().social; track link.url) {
                <li>
                  <a
                    [href]="link.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="border-border hover:bg-foreground hover:text-surface hover:border-foreground inline-flex min-h-11 items-center gap-2.5 rounded-full border px-5 text-sm font-medium text-foreground transition-colors"
                  >
                    @switch (link.icon) {
                      @case ('github') {
                        <lmn-github [size]="16" />
                      }
                      @case ('blog') {
                        <lmn-rss [size]="16" />
                      }
                      @default {
                        <lmn-link [size]="16" />
                      }
                    }
                    {{ link.label }}
                  </a>
                </li>
              }
            </ul>
          </div>
          <div class="mt-8"><app-github-activity username="andersseen" /></div>
          <div class="mt-8 flex justify-center">
            <a
              href="/andrii-pap.pdf"
              download
              class="bg-primary text-primary-foreground inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold"
            >
              <lmn-arrow-down-tray [size]="16" /> {{ i18n.t('cv.download') }}
            </a>
          </div>

        </div>
      </div>
    </div>
  `,
})
export class AboutDrawer implements OnDestroy {
  readonly closed = output<void>();

  protected readonly i18n = injectAppI18n();
  protected readonly about = computed(
    () =>
      aboutMeData((key) => this.i18n.t(key as never) as string).details as AboutDetails,
  );
  // "Hello, I'm Andersseen" -> "Andersseen"
  protected readonly name = computed(
    () => this.about().title.split(',').pop()?.replace(/^\s*I['’]m\s+/i, '').trim() || 'Andersseen',
  );

  private readonly document = inject(DOCUMENT);
  private readonly animator = inject(MoveAnimator);
  private readonly sheet = viewChild.required<ElementRef<HTMLElement>>('sheet');
  private readonly backdrop = viewChild.required<ElementRef<HTMLElement>>('backdrop');
  private readonly closeButton = viewChild.required('closeButton', { read: ElementRef<HTMLElement> });
  private readonly opener = this.document.activeElement as HTMLElement | null;
  private readonly closing = signal(false);

  constructor() {
    afterNextRender(() => {
      this.document.body.style.overflow = 'hidden';
      void this.slide(true);
      this.closeButton().nativeElement.querySelector('button')?.focus();
    });
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = '';
    this.opener?.focus?.({ preventScroll: true });
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.requestClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(
      this.sheet().nativeElement.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    const active = this.document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  protected async requestClose(): Promise<void> {
    if (this.closing()) return;
    this.closing.set(true);
    await this.slide(false);
    this.closed.emit();
  }

  /**
   * Slides the sheet (and fades the backdrop) with Angular Movement. The engine composes its
   * own `y` keyframe, so the sheet is moved by its pixel height rather than a raw `transform`.
   */
  private async slide(open: boolean): Promise<void> {
    const sheet = this.sheet().nativeElement;
    const backdrop = this.backdrop().nativeElement;
    const distance = sheet.offsetHeight;
    const options = { duration: open ? SLIDE_MS : SLIDE_MS * 0.8, easing: EASING };

    sheet.style.visibility = 'visible';
    this.animator.animate(backdrop, { opacity: open ? [0, 1] : [1, 0] }, options);
    await this.animator.animate(sheet, { y: open ? [distance, 0] : [0, distance] }, options)
      ?.finished;

    // Commit the end state whether or not the animation ran (reduced motion skips it).
    sheet.style.transform = open ? 'none' : `translateY(${distance}px)`;
    backdrop.style.opacity = open ? '1' : '0';
  }
}
