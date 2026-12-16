import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { injectAppI18n } from '../i18n/inject';

// Catch-all route: any path that matches no page renders this.
// TODO(migrate-to-analog 1.2): add `notFound.*` keys to Glossa for the title and message;
// until then it shows the code and a localised link home.
@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div class="bg-surface shadow-tile w-full max-w-xl rounded-3xl p-8 text-center sm:p-12">
        <h1 class="text-primary text-6xl font-bold sm:text-8xl">404</h1>
        <a
          [routerLink]="i18n.path('/')"
          class="bg-primary text-primary-foreground mt-8 inline-flex min-h-11 items-center rounded-lg px-6 font-medium"
          >{{ i18n.t('nav.home') }}</a
        >
      </div>
    </section>
  `,
})
export default class NotFoundPage {
  protected readonly i18n = injectAppI18n();
}
