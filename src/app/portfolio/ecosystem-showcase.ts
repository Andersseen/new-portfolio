import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import {
  VoltBadge,
  VoltButton,
  VoltCard,
  VoltCardContent,
  VoltCardDescription,
  VoltCardHeader,
  VoltCardTitle,
  VoltNativeButton,
} from '@voltui/components/quartz';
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
 * the buttons and badge are Volt UI, the chip and square are moved by Angular Movement, the
 * icons are Lumen and the labels are resolved by Etyma. This site is built with all four.
 */
@Component({
  selector: 'app-ecosystem-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    VoltBadge,
    VoltButton,
    VoltCard,
    VoltCardContent,
    VoltCardDescription,
    VoltCardHeader,
    VoltCardTitle,
    VoltNativeButton,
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
          <volt-card class="flex w-full flex-col rounded-(--radius-cell) border-0 bg-muted p-2 shadow-none">
            <!-- Live demo: rendered by the package it describes. -->
            <volt-card-content
              class="flex min-h-28 flex-wrap items-center justify-center gap-2.5 rounded-[0.5rem] bg-surface p-4"
            >
              @switch (pkg.title) {
                @case ('@voltui/components') {
                  <volt-button size="sm">Primary</volt-button>
                  <volt-button size="sm" variant="outline">Outline</volt-button>
                  <volt-button size="sm" variant="ghost">Ghost</volt-button>
                  <volt-badge variant="outline">Badge</volt-badge>
                }
                @case ('angular-movement') {
                  <volt-badge
                    variant="outline"
                    moveWhileHover="lift"
                    moveWhileTap="press"
                    class="min-h-9 cursor-pointer px-4 text-sm"
                    >moveWhileHover</volt-badge
                  >
                  <volt-button size="sm" variant="outline" (click)="replay()">
                    <lmn-sparkles slot="leading" [size]="14" /> animate()
                  </volt-button>
                  <span #shape class="size-6 rounded-lg bg-primary"></span>
                }
                @case ('lumen-icons') {
                  <span class="flex flex-wrap gap-3 text-foreground" aria-hidden="true">
                    <lmn-sun [size]="24" /><lmn-moon [size]="24" /><lmn-sparkles [size]="24" />
                    <lmn-github [size]="24" /><lmn-cloud [size]="24" /><lmn-swatch [size]="24" />
                    <lmn-rss [size]="24" /><lmn-check [size]="24" />
                  </span>
                }
                @case ('@etyma/core') {
                  <volt-badge variant="outline" class="bg-surface">{{ i18n.locale() }}</volt-badge>
                  <code class="text-xs text-foreground">t('nav.home')</code>
                  <span class="text-sm font-medium text-foreground">→ {{ i18n.t('nav.home') }}</span>
                }
              }
            </volt-card-content>

            <volt-card-header class="gap-0 px-3 pt-2 pb-4">
              <volt-card-title>
                <h3>
                  <a
                    voltButton
                    variant="link"
                    [href]="pkg.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="min-h-11 px-0 font-mono text-sm font-bold text-foreground"
                  >
                    {{ pkg.title }} <lmn-arrow-up-right [size]="14" />
                  </a>
                </h3>
              </volt-card-title>
              <volt-card-description class="leading-relaxed text-pretty">{{
                pkg.description
              }}</volt-card-description>
            </volt-card-header>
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
  private readonly shape = viewChild<ElementRef<HTMLElement>>('shape');

  protected replay(): void {
    const el = this.shape()?.nativeElement;
    if (!el) return;
    this.animator.animate(
      el,
      { rotate: [0, 180], scale: [1, 0.7, 1] },
      { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }
}
