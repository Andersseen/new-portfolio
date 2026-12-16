import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AboutDrawer } from './shell/about-drawer';
import { Footer } from './shell/footer';
import { SeoService } from './seo/seo.service';
import { Navbar } from './shell/navbar';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Navbar, Footer, AboutDrawer],
  template: `
    <app-navbar (openAbout)="aboutOpen.set(true)" />
    <main class="min-h-[calc(100vh-6rem)] bg-background pt-8 text-foreground">
      <router-outlet />
    </main>
    <app-footer />
    @if (aboutOpen()) {
      <app-about-drawer (closed)="aboutOpen.set(false)" />
    }
  `,
})
export class App {
  protected readonly aboutOpen = signal(false);
  // Instantiated for its effect: it keeps the head in step with the locale.
  private readonly seo = inject(SeoService);
}
