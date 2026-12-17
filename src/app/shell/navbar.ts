import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
  VoltButton,
  VoltDropdownMenu,
  VoltDropdownMenuItem,
  VoltDropdownMenuLabel,
  VoltDropdownMenuSeparator,
  VoltDropdownMenuTrigger,
} from '@voltui/components';
import { filter } from 'rxjs';
import { LmnChevronDownIcon } from 'lumen-icons/chevron-down';
import { LmnGlobeAltIcon } from 'lumen-icons/globe-alt';
import { LmnMoonIcon } from 'lumen-icons/moon';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';
import { LmnSunIcon } from 'lumen-icons/sun';

import { injectAppI18n } from '../i18n/inject';
import { ThemeService } from '../theme/theme.service';

/** Written in the language they name, which is what a reader looks for in a switcher. */
const LOCALE_NAMES: Readonly<Record<string, string>> = {
  en: 'English',
  es: 'Español',
  uk: 'Українська',
};

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    VoltButton,
    VoltDropdownMenu,
    VoltDropdownMenuItem,
    VoltDropdownMenuLabel,
    VoltDropdownMenuSeparator,
    VoltDropdownMenuTrigger,
    LmnChevronDownIcon,
    LmnGlobeAltIcon,
    LmnMoonIcon,
    LmnSparklesIcon,
    LmnSunIcon,
  ],
  template: `
    <!--
      Top-of-page marker for the bar's state. Observing it (instead of reading scrollY) keeps the
      state right while a menu locks scrolling: the lock pins <html> with position:fixed, which
      reports scrollY 0 although the page is still showing scrolled content.
    -->
    <div
      #topMarker
      aria-hidden="true"
      class="pointer-events-none absolute top-0 left-0 h-5 w-px"
    ></div>
    <nav
      class="fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ease-in-out"
      [class]="stateClass()"
    >
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          class="group flex min-h-11 cursor-pointer items-center gap-3 rounded-full"
          [attr.aria-label]="i18n.t('a11y.openAbout')"
          (click)="openAbout.emit()"
        >
          <span
            class="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/30 ring-2 ring-primary/20 backdrop-blur-sm transition-all duration-300 group-hover:bg-primary/50 group-hover:ring-primary/40 sm:size-10"
          >
            <img src="/logo.svg" alt="" width="40" height="40" fetchpriority="high" />
          </span>
          <span
            class="hidden select-none text-lg font-bold text-foreground transition-colors group-hover:text-primary sm:block sm:text-xl"
            >Andersseen Dev</span
          >
        </button>

        <div class="flex items-center gap-2 sm:gap-3">
          <volt-button
            variant="outline"
            size="sm"
            class="language-trigger h-control-dense!"
            [voltDropdownMenu]="languageMenu"
            placement="bottom-end"
            data-testid="language-trigger"
            [aria-label]="i18n.t('a11y.language')"
          >
            <lmn-globe-alt slot="leading" [size]="16" />
            <span class="uppercase">{{ i18n.locale() }}</span>
            <lmn-chevron-down slot="trailing" [size]="16" />
          </volt-button>

          <volt-button
            id="theme-randomize"
            variant="outline"
            size="icon"
            data-testid="theme-randomize"
            [aria-label]="i18n.t('a11y.randomizeTheme')"
            [attr.aria-busy]="theme.randomizing() ? 'true' : null"
            (click)="theme.randomize($event)"
          >
            <lmn-sparkles
              [size]="20"
              [class]="theme.randomizing() ? 'animate-pulse motion-reduce:animate-none' : ''"
            />
          </volt-button>

          <volt-button
            id="theme-toggle"
            variant="outline"
            size="icon"
            data-testid="theme-toggle"
            [aria-label]="i18n.t('a11y.toggleTheme')"
            (click)="theme.toggle($event)"
          >
            @if (theme.mode() === 'dark') {
              <lmn-sun [size]="20" />
            } @else {
              <!-- The crescent's mass sits low-left of its box; nudge it to look centred. -->
              <lmn-moon [size]="20" class="translate-x-px -translate-y-px" />
            }
          </volt-button>
        </div>
      </div>

      <ng-template #languageMenu>
        <volt-dropdown-menu>
          <volt-dropdown-menu-label>{{ i18n.t('a11y.language') }}</volt-dropdown-menu-label>
          <volt-dropdown-menu-separator />
          @for (locale of i18n.locales; track locale) {
            <volt-dropdown-menu-item
              [attr.data-testid]="'switch-' + locale"
              [attr.aria-current]="locale === i18n.locale() ? 'true' : null"
              (click)="switchTo(locale)"
            >
              {{ nameOf(locale) }}
            </volt-dropdown-menu-item>
          }
        </volt-dropdown-menu>
      </ng-template>
    </nav>
  `,
})
export class Navbar {
  protected readonly i18n = injectAppI18n();
  protected readonly theme = inject(ThemeService);

  /** Emitted when the visitor asks for the about dialog. */
  readonly openAbout = output<void>();

  private readonly scrolled = signal(false);
  protected readonly stateClass = computed(() =>
    this.scrolled()
      ? 'bg-background/80 backdrop-blur-lg shadow-lg border-border/50 py-2'
      : 'bg-transparent border-transparent shadow-none py-4',
  );

  private readonly topMarker = viewChild.required<ElementRef<HTMLElement>>('topMarker');
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  /** Scroll offset to restore once a language switch has re-rendered the page. */
  private restoreTo = 0;

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return; // prerender
      const observer = new IntersectionObserver(([entry]) => {
        if (entry) this.scrolled.set(!entry.isIntersecting);
      });
      observer.observe(this.topMarker().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });

    // Switching language navigates, and the router would leave the visitor at the top of the
    // page. Put them back where they were reading.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const target = this.restoreTo;
        this.restoreTo = 0;
        if (target <= 0) return;
        const restore = () => {
          if (window.scrollY < target) window.scrollTo({ top: target, behavior: 'instant' });
        };
        requestAnimationFrame(() => requestAnimationFrame(restore));
        window.setTimeout(restore, 150);
      });
  }

  /** The page offset, also while a menu has locked scrolling by pinning <html> (top: -Npx). */
  private currentScroll(): number {
    const root = document.documentElement;
    if (root.style.position === 'fixed') return Math.max(0, -parseFloat(root.style.top || '0'));
    return window.scrollY;
  }

  protected nameOf(locale: string): string {
    return LOCALE_NAMES[locale] ?? locale;
  }

  protected switchTo(locale: string): void {
    this.restoreTo = this.currentScroll();
    void this.i18n.setLocale(locale).catch((error: unknown) => {
      console.error('Could not switch language', error);
    });
  }
}
