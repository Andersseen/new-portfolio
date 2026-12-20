import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  OnDestroy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VoltButton, VoltSpinner } from '@voltui/components';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnCheckIcon } from 'lumen-icons/check';
import { LmnCheckCircleIcon } from 'lumen-icons/check-circle';
import { LmnEnvelopeIcon } from 'lumen-icons/envelope';
import { LmnExclamationCircleIcon } from 'lumen-icons/exclamation-circle';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnPaperAirplaneIcon } from 'lumen-icons/paper-airplane';
import { LmnRssIcon } from 'lumen-icons/rss';
import { LmnUserIcon } from 'lumen-icons/user';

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
  imports: [
    FormsModule,
    VoltButton,
    VoltSpinner,
    LmnArrowUpRightIcon,
    LmnCheckIcon,
    LmnCheckCircleIcon,
    LmnEnvelopeIcon,
    LmnExclamationCircleIcon,
    LmnGithubIcon,
    LmnPaperAirplaneIcon,
    LmnRssIcon,
    LmnUserIcon,
  ],
  template: `
    <div class="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
      <!-- Left: the globe and where else to find me. -->
      <div class="order-2 flex min-w-0 flex-col items-center gap-6 md:order-1" data-reveal>
        <div class="relative flex size-[240px] shrink-0 items-center justify-center sm:size-[260px]">
          <span
            aria-hidden="true"
            class="bg-primary/15 absolute inset-2 rounded-full blur-2xl"
          ></span>
          <div
            class="ring-border relative flex size-full items-center justify-center overflow-hidden rounded-full ring-1"
            style="clip-path: inset(0 round 50%)"
            aria-hidden="true"
          >
            <canvas #globe class="block size-[340px] max-w-none opacity-90"></canvas>
          </div>
        </div>

        <ul class="grid w-full max-w-sm grid-cols-2 gap-2.5">
          @for (link of links(); track link.url) {
            <li>
              <a
                [href]="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group bg-muted hover:bg-border focus-visible:ring-ring flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium text-foreground transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <span class="flex size-5 shrink-0 items-center justify-center" aria-hidden="true">
                  @switch (link.icon) {
                    @case ('github') {
                      <lmn-github [size]="20" />
                    }
                    @case ('blog') {
                      <lmn-rss [size]="20" />
                    }
                    @default {
                      <!-- Brand glyph painted with the text colour through a mask. -->
                      <span
                        class="block size-5 bg-current"
                        [style.mask]="brandMask(link.icon)"
                        [style.-webkit-mask]="brandMask(link.icon)"
                      ></span>
                    }
                  }
                </span>
                <span class="min-w-0 flex-1 truncate">{{ link.label }}</span>
                <lmn-arrow-up-right
                  [size]="14"
                  class="text-muted-foreground shrink-0 -translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                />
              </a>
            </li>
          }
        </ul>
      </div>

      <!-- Right: the contact form. -->
      <form
        class="order-1 flex min-w-0 flex-col gap-5 md:order-2"
        data-testid="social-contact-form"
        [attr.aria-busy]="status() === 'loading' ? 'true' : null"
        (ngSubmit)="submit()"
      >
        @for (field of fields; track field.name) {
          <div class="flex flex-col gap-2" data-reveal>
            <label [for]="'contact-' + field.name" class="flex items-baseline justify-between text-sm font-semibold text-foreground">
              {{ i18n.t(field.label) }}
              @if (field.name === 'message') {
                <span class="text-xs font-normal text-muted-foreground tabular-nums" aria-hidden="true">
                  {{ model['message'].length }}/5000
                </span>
              }
            </label>
            <div class="relative">
              @if (field.name === 'message') {
                <textarea
                  [id]="'contact-' + field.name"
                  [name]="field.name"
                  [attr.name]="field.name"
                  [(ngModel)]="model[field.name]"
                  required
                  maxlength="5000"
                  rows="5"
                  [disabled]="locked()"
                  [class]="control + ' min-h-32 resize-none py-3'"
                ></textarea>
              } @else {
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted-foreground"
                >
                  @if (field.name === 'email') {
                    <lmn-envelope [size]="16" />
                  } @else {
                    <lmn-user [size]="16" />
                  }
                </span>
                <input
                  [id]="'contact-' + field.name"
                  [name]="field.name"
                  [attr.name]="field.name"
                  [type]="field.type"
                  [autocomplete]="field.name"
                  [(ngModel)]="model[field.name]"
                  required
                  [maxlength]="field.name === 'email' ? 254 : 100"
                  [disabled]="locked()"
                  [class]="control + ' h-12 pl-10'"
                />
              }
            </div>
          </div>
        }

        <!-- Honeypot: invisible to people and assistive tech, tempting to bots. Never labelled in the UI. -->
        <div class="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label for="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabindex="-1"
            autocomplete="off"
            [(ngModel)]="model['website']"
          />
        </div>

        <div aria-live="polite" aria-atomic="true" data-testid="social-contact-error">
          @if (status() === 'error') {
            <p
              class="border-error/40 bg-error/10 flex items-start gap-2.5 rounded-xl border p-3 text-sm text-foreground"
            >
              <lmn-exclamation-circle [size]="20" class="text-error mt-px shrink-0" />
              {{ errorMessage() }}
            </p>
          } @else if (status() === 'success') {
            <p
              class="border-success/40 bg-success/10 flex items-start gap-2.5 rounded-xl border p-3 text-sm text-foreground"
            >
              <lmn-check-circle [size]="20" class="text-success mt-px shrink-0" />
              {{ i18n.t('contact.sent') }}
            </p>
          }
        </div>

        <volt-button
          type="submit"
          size="lg"
          class="w-full"
          data-reveal
          [disabled]="status() === 'loading' || status() === 'success'"
        >
          <span slot="leading" class="flex items-center" aria-hidden="true">
            @switch (status()) {
              @case ('loading') {
                <volt-spinner size="sm" />
              }
              @case ('success') {
                <lmn-check [size]="20" />
              }
              @default {
                <lmn-paper-airplane [size]="16" />
              }
            }
          </span>
          @switch (status()) {
            @case ('loading') {
              {{ i18n.t('contact.sending') }}
            }
            @case ('success') {
              {{ i18n.t('contact.sent') }}
            }
            @case ('error') {
              {{ i18n.t('contact.retry') }}
            }
            @default {
              {{ i18n.t('contact.send') }}
            }
          }
        </volt-button>
      </form>
    </div>
  `,
})
export class SocialPanel implements OnDestroy {
  readonly links = input.required<SocialLink[]>();

  protected readonly i18n = injectAppI18n();
  protected readonly status = signal<Status>('idle');
  protected readonly errorMessage = signal('');
  protected readonly model: Record<string, string> = { name: '', email: '', message: '', website: '' };
  protected readonly fields = [
    { name: 'name', type: 'text', label: 'contact.nameLabel' },
    { name: 'email', type: 'email', label: 'contact.emailLabel' },
    { name: 'message', type: 'textarea', label: 'contact.messageLabel' },
  ] as const;

  /** Shared field styling: a soft well that lifts and rings on focus, and turns red once touched and invalid. */
  protected readonly control =
    'border-border bg-muted/50 hover:border-input focus-visible:border-ring focus-visible:ring-ring/40 user-invalid:border-error user-invalid:focus-visible:ring-error/40 block w-full rounded-xl border px-4 text-base text-foreground transition focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60';

  /** The form is read-only while sending and once sent. */
  protected readonly locked = computed(() => this.status() === 'loading' || this.status() === 'success');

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

  protected brandMask(icon: string): string {
    return `url(https://cdn.simpleicons.org/${icon}) center / contain no-repeat`;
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
      this.model['name'] = this.model['email'] = this.model['message'] = this.model['website'] = '';
    } catch (error) {
      this.status.set('error');
      // Server messages are English diagnostics; show the localised generic one.
      console.error('Contact form failed:', error);
      this.errorMessage.set(this.i18n.t('contact.error'));
    }
  }
}
