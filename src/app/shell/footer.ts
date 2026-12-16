import { ChangeDetectionStrategy, Component } from '@angular/core';

import { injectAppI18n } from '../i18n/inject';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-border/30 mt-auto border-t py-8 text-sm text-muted-foreground">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
        <p>&copy; {{ year }} Andersseen Dev. {{ i18n.t('footer.copyright') }}.</p>
        <p class="text-xs">
          <span class="text-primary font-medium">Analog</span> +
          <span class="text-primary font-medium">Angular</span> +
          <span class="text-primary font-medium">Volt UI</span> +
          <span class="text-primary font-medium">Movement</span> +
          <span class="text-primary font-medium">Etyma</span>
        </p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly i18n = injectAppI18n();
  protected readonly year = new Date().getFullYear();
}
