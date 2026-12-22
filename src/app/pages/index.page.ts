import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ArticlesService } from '../data/articles.service';
import { getPortfolioItems } from '../data/portfolio';
import { injectAppI18n } from '../i18n/inject';
import { PortfolioGrid } from '../portfolio/portfolio-grid';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PortfolioGrid],
  template: `
    <section class="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-16 lg:px-8">
      <!-- The hero copy lives in the about dialog; the page keeps a hidden h1 for the outline. -->
      <h1 class="sr-only">
        {{ i18n.t('portfolio.hero.role') }} — {{ i18n.t('portfolio.hero.headline') }}
      </h1>
      <app-portfolio-grid [items]="items()" />
    </section>
  `,
})
export default class HomePage {
  protected readonly i18n = injectAppI18n();
  private readonly articles = inject(ArticlesService).articles;

  // Reads `i18n.t` signals, so the tiles retranslate when the language changes.
  protected readonly items = computed(() =>
    getPortfolioItems((key) => this.i18n.t(key as never) as string, this.articles()),
  );
}
