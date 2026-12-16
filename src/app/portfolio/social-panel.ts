import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
  OnDestroy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VoltButton } from '@voltui/components';
import { LmnCheckIcon } from 'lumen-icons/check';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnRssIcon } from 'lumen-icons/rss';

import type { SocialLink } from '../data/portfolio.types';
import { injectAppI18n } from '../i18n/inject';
import { ThemeService } from '../theme/theme.service';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface Globe {
  destroy(): void;
}

/** Social links around a slowly turning globe, plus the contact form. */
@Component({
  selector: 'app-social-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, VoltButton, LmnCheckIcon, LmnGithubIcon, LmnRssIcon],
  template: `
    <div class="flex flex-col gap-8 md:flex-row">
      <div class="order-2 flex shrink-0 flex-col items-center gap-4 md:order-1 md:w-2/5">
        <div
          class="flex size-[260px] items-center justify-center overflow-hidden rounded-full"
          style="clip-path: inset(0 round 50%)"
          aria-hidden="true"
        >
          <canvas #globe class="block size-[340px] opacity-90"></canvas>
        </div>
        <ul class="flex flex-wrap justify-center gap-3">
          @for (link of links(); track link.url) {
            <li>
              <a
                [href]="link.url"
                target="_blank"
                rel="noopener noreferrer"
                [attr.aria-label]="link.label"
                class="bg-muted hover:bg-border text-foreground flex size-11 items-center justify-center rounded-full transition-colors"
              >
                @switch (link.icon) {
                  @case ('github') {
                    <lmn-github [size]="20" />
                  }
                  @case ('blog') {
                    <lmn-rss [size]="20" />
                  }
                  @default {
                    <img
                      [src]="'https://cdn.simpleicons.org/' + link.icon + '/currentColor'"
                      alt=""
                      width="20"
                      height="20"
                    />
                  }
                }
              </a>
            </li>
          }
        </ul>
      </div>

      <form
        class="order-1 flex flex-1 flex-col gap-4 md:order-2"
        data-testid="social-contact-form"
        (ngSubmit)="submit()"
      >
        @for (field of fields; track field.name) {
          <label class="flex flex-col gap-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {{ i18n.t(field.label) }}
            @if (field.name === 'message') {
              <textarea
                [name]="field.name"
                [attr.name]="field.name"
                [(ngModel)]="model[field.name]"
                required
                maxlength="5000"
                rows="4"
                class="border-border bg-background focus-visible:ring-ring w-full resize-none rounded-lg border px-4 py-3 text-base font-normal tracking-normal text-foreground normal-case focus-visible:ring-2 focus-visible:outline-none"
              ></textarea>
            } @else {
              <input
                [name]="field.name"
                [attr.name]="field.name"
                [type]="field.type"
                [autocomplete]="field.name"
                [(ngModel)]="model[field.name]"
                required
                [maxlength]="field.name === 'email' ? 254 : 100"
                class="border-border bg-background focus-visible:ring-ring w-full rounded-lg border px-4 py-3 text-base font-normal tracking-normal text-foreground normal-case focus-visible:ring-2 focus-visible:outline-none"
              />
            }
          </label>
        }

        <volt-button
          type="submit"
          class="w-full"
          [disabled]="status() === 'loading' || status() === 'success'"
        >
          @switch (status()) {
            @case ('loading') {
              {{ i18n.t('contact.sending') }}
            }
            @case ('success') {
              <lmn-check [size]="20" /> {{ i18n.t('contact.sent') }}
            }
            @case ('error') {
              {{ i18n.t('contact.retry') }}
            }
            @default {
              {{ i18n.t('contact.send') }}
            }
          }
        </volt-button>

        <div aria-live="polite" aria-atomic="true" data-testid="social-contact-error">
          @if (status() === 'error') {
            <p class="bg-danger/10 border-danger/20 text-danger rounded-lg border p-3 text-sm">
              {{ errorMessage() }}
            </p>
          }
        </div>
      </form>
    </div>
  `,
})
export class SocialPanel implements OnDestroy {
  readonly links = input.required<SocialLink[]>();

  protected readonly i18n = injectAppI18n();
  protected readonly status = signal<Status>('idle');
  protected readonly errorMessage = signal('');
  protected readonly model: Record<string, string> = { name: '', email: '', message: '' };
  protected readonly fields = [
    { name: 'name', type: 'text', label: 'contact.nameLabel' },
    { name: 'email', type: 'email', label: 'contact.emailLabel' },
    { name: 'message', type: 'textarea', label: 'contact.messageLabel' },
  ] as const;

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly theme = inject(ThemeService);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('globe');
  private globe: Globe | null = null;
  private ready = signal(false);

  constructor() {
    afterNextRender(() => this.ready.set(true));

    // Re-creates the globe when the light/dark mode flips (cobe bakes the palette in).
    effect((onCleanup) => {
      const dark = this.theme.mode() === 'dark';
      if (!this.browser || !this.ready()) return;
      let cancelled = false;
      void import('cobe').then(({ default: createGlobe }) => {
        if (cancelled) return;
        let phi = 0;
        this.globe = createGlobe(this.canvas().nativeElement, {
          devicePixelRatio: 2,
          width: 800,
          height: 800,
          phi: 0,
          theta: 0.3,
          dark: dark ? 1 : 0,
          diffuse: 1.2,
          mapSamples: 16000,
          mapBrightness: 6,
          baseColor: [0.3, 0.3, 0.3],
          markerColor: [0.14, 0.62, 0.98],
          glowColor: dark ? [0.3, 0.3, 0.35] : [1, 1, 1],
          opacity: dark ? 0.9 : 1,
          markers: [],
          onRender: (state) => {
            state['phi'] = phi;
            phi += 0.005;
          },
        });
      });
      onCleanup(() => {
        cancelled = true;
        this.globe?.destroy();
        this.globe = null;
      });
    });
  }

  ngOnDestroy(): void {
    this.globe?.destroy();
  }

  protected async submit(): Promise<void> {
    this.status.set('loading');
    this.errorMessage.set('');
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.model),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error);
      this.status.set('success');
      this.model['name'] = this.model['email'] = this.model['message'] = '';
    } catch (error) {
      this.status.set('error');
      // Server messages are English diagnostics; show the localised generic one.
      console.error('Contact form failed:', error);
      this.errorMessage.set(this.i18n.t('contact.error'));
    }
  }
}
