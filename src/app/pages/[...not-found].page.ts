import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VoltCard, VoltNativeButton } from '@voltui/components/quartz';

import { injectAppI18n } from '../i18n/inject';

// Catch-all route: any path that matches no page renders this.
// TODO(migrate-to-analog 1.2): add `notFound.*` keys to Glossa for the title and message;
// until then it shows the code and a localised link home.
@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VoltCard, VoltNativeButton],
  template: `
    <section class="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <volt-card class="shadow-tile w-full max-w-xl rounded-(--radius-tile) border-0 p-8 text-center sm:p-14">
        <h1 class="font-heading text-8xl leading-none font-bold tracking-tighter text-foreground sm:text-9xl">404</h1>
        <a
          voltButton
          size="lg"
          [routerLink]="i18n.path('/')"
          class="mt-8 min-h-11 rounded-full px-6"
          >{{ i18n.t('nav.home') }}</a
        >
      </volt-card>
    </section>
  `,
})
export default class NotFoundPage {
  protected readonly i18n = injectAppI18n();
}
