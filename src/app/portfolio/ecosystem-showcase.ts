import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import { VoltBadge, VoltButton, VoltCard } from '@voltui/components';
import { MOVEMENT_STABLE_DIRECTIVES, MoveAnimator } from 'angular-movement';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnCheckIcon } from 'lumen-icons/check';
import { LmnCloudIcon } from 'lumen-icons/cloud';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnMoonIcon } from 'lumen-icons/moon';
import { LmnRssIcon } from 'lumen-icons/rss';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';
import { LmnSunIcon } from 'lumen-icons/sun';
import { LmnSwatchIcon } from 'lumen-icons/swatch';

import type { EcosystemPackage } from '../data/portfolio.types';
import { injectAppI18n } from '../i18n/inject';

/**
 * The author's Angular ecosystem, each package with a live demo rendered by that package:
 * the buttons and badge are Volt UI, the chip and bar are driven by Angular Movement, the
 * icons are Lumen and the labels are resolved by Etyma. This site is built with all four.
 */
@Component({
  selector: 'app-ecosystem-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    VoltBadge,
    VoltButton,
    VoltCard,
    ...MOVEMENT_STABLE_DIRECTIVES,
    LmnArrowUpRightIcon,
    LmnCheckIcon,
    LmnCloudIcon,
    LmnGithubIcon,
    LmnMoonIcon,
    LmnRssIcon,
    LmnSparklesIcon,
    LmnSunIcon,
    LmnSwatchIcon,
  ],
  template: `
    <ul class="grid gap-4 sm:grid-cols-2">
      @for (pkg of packages(); track pkg.title) {
        <li data-reveal class="flex">
          <volt-card class="flex w-full flex-col gap-3 p-5">
            <a
              [href]="pkg.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-1.5 self-start font-mono text-sm font-semibold text-foreground underline-offset-4 hover:underline"
            >
              {{ pkg.title }} <lmn-arrow-up-right [size]="14" />
            </a>
            <p class="text-sm text-muted-foreground">{{ pkg.description }}</p>

            <!-- Live demo: rendered by the package it describes. -->
            <div class="bg-muted mt-auto flex min-h-16 flex-wrap items-center gap-2 rounded-xl p-3">
              @switch (pkg.title) {
                @case ('@voltui/components') {
                  <volt-button size="sm">Primary</volt-button>
                  <volt-button size="sm" variant="outline">Outline</volt-button>
                  <volt-button size="sm" variant="ghost">Ghost</volt-button>
                  <volt-badge variant="secondary">Badge</volt-badge>
                }
                @case ('angular-movement') {
                  <span
                    moveWhileHover="lift"
                    moveWhileTap="press"
                    class="bg-surface shadow-tile inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 text-sm font-medium text-foreground"
                    >moveWhileHover</span
                  >
                  <volt-button size="sm" variant="outline" (click)="replay()">
                    <lmn-sparkles slot="leading" [size]="14" /> animate()
                  </volt-button>
                  <span #bar class="bg-primary h-2 w-16 rounded-full"></span>
                }
                @case ('lumen-icons') {
                  <span class="flex flex-wrap gap-3 text-foreground" aria-hidden="true">
                    <lmn-sun [size]="24" /><lmn-moon [size]="24" /><lmn-sparkles [size]="24" />
                    <lmn-github [size]="24" /><lmn-cloud [size]="24" /><lmn-swatch [size]="24" />
                    <lmn-rss [size]="24" /><lmn-check [size]="24" />
                  </span>
                }
                @case ('@etyma/core') {
                  <volt-badge variant="secondary">{{ i18n.locale() }}</volt-badge>
                  <code class="text-xs text-foreground">t('nav.home')</code>
                  <span class="text-sm font-medium text-foreground">→ {{ i18n.t('nav.home') }}</span>
                }
              }
            </div>
          </volt-card>
        </li>
      }
    </ul>
  `,
})
export class EcosystemShowcase {
  readonly details = input.required<unknown>();

  protected readonly i18n = injectAppI18n();
  protected readonly packages = computed(() => (this.details() ?? []) as EcosystemPackage[]);

  private readonly animator = inject(MoveAnimator);
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');

  protected replay(): void {
    const el = this.bar()?.nativeElement;
    if (!el) return;
    this.animator.animate(
      el,
      { transform: ['scaleX(1)', 'scaleX(2.4)', 'scaleX(1)'], opacity: [1, 0.5, 1] },
      { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }
}
