import { DOCUMENT, isPlatformBrowser } from '@angular/common';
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
import { FormsModule, type NgForm } from '@angular/forms';
import {
  VoltAlert,
  VoltAlertDescription,
  VoltButton,
  VoltFormField,
  VoltInput,
  VoltLabel,
  VoltNativeButton,
  VoltSpinner,
  VoltTextarea,
} from '@voltui/components/quartz';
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
import { BrandIcon } from '../ui/brand-icon';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface Globe {
  destroy(): void;
}

/** Social links around a slowly turning globe, plus the contact form. */
@Component({
  selector: 'app-social-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BrandIcon,
    FormsModule,
    VoltAlert,
    VoltAlertDescription,
    VoltButton,
    VoltFormField,
    VoltInput,
    VoltLabel,
    VoltNativeButton,
    VoltSpinner,
    VoltTextarea,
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
                voltButton
                variant="ghost"
                [href]="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group min-h-12 w-full justify-start gap-2.5 rounded-(--radius-cell) bg-muted hover:bg-foreground/12 px-3.5 text-foreground"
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
                      <app-brand-icon [slug]="link.icon" [mono]="true" />
                    }
                  }
                </span>
                <span class="min-w-0 flex-1 truncate text-left">{{ link.label }}</span>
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
        #form="ngForm"
        class="order-1 flex min-w-0 flex-col gap-5 md:order-2"
        data-testid="social-contact-form"
        [attr.aria-busy]="status() === 'loading' ? 'true' : null"
        (ngSubmit)="submit(form)"
      >
        @for (field of fields; track field.name) {
          <volt-form-field data-reveal>
            <div class="flex items-baseline justify-between">
              <volt-label>{{ i18n.t(field.label) }}</volt-label>
              @if (field.name === 'message') {
                <span class="text-xs text-muted-foreground tabular-nums" aria-hidden="true">
                  {{ model['message'].length }}/5000
                </span>
              }
            </div>
            @if (field.name === 'message') {
              <volt-textarea
                [id]="'contact-' + field.name"
                [name]="field.name"
                [(ngModel)]="model[field.name]"
                required
                maxlength="5000"
                size="lg"
                resize="none"
                [rows]="5"
                [disabled]="locked()"
              />
            } @else {
              <!-- Volt's input has no slot for an icon, so it is laid over the padding. -->
              <div class="relative">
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
                <volt-input
                  [id]="'contact-' + field.name"
                  [name]="field.name"
                  [type]="field.type"
                  [autocomplete]="field.name"
                  [(ngModel)]="model[field.name]"
                  required
                  [email]="field.name === 'email'"
                  [maxlength]="field.name === 'email' ? 254 : 100"
                  size="lg"
                  class="pl-10"
                  [disabled]="locked()"
                />
              </div>
            }
          </volt-form-field>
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

        <!-- Always in the DOM, so it is announced. Empty, the margin cancels the gap it would add. -->
        <div aria-live="polite" aria-atomic="true" data-testid="social-contact-error" [class]="status() === 'error' || status() === 'success' ? '' : '-mt-5'">
          @if (status() === 'error') {
            <volt-alert variant="destructive">
              <lmn-exclamation-circle slot="icon" [size]="16" />
              <volt-alert-description><p>{{ errorMessage() }}</p></volt-alert-description>
            </volt-alert>
          } @else if (status() === 'success') {
            <volt-alert variant="success">
              <lmn-check-circle slot="icon" [size]="16" />
              <volt-alert-description><p>{{ i18n.t('contact.sent') }}</p></volt-alert-description>
            </volt-alert>
          }
        </div>

        <volt-button
          type="submit"
          size="lg"
          class="w-full rounded-(--radius-cell)"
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

  /** The form is read-only while sending and once sent. */
  protected readonly locked = computed(() => this.status() === 'loading' || this.status() === 'success');

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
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

  protected async submit(form: NgForm): Promise<void> {
    if (form.invalid) {
      form.control.markAllAsTouched();
      const first = this.fields.find(({ name }) => form.controls[name]?.invalid);
      if (first) this.document.getElementById(`contact-${first.name}`)?.focus();
      return;
    }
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
      const empty = { name: '', email: '', message: '', website: '' };
      Object.assign(this.model, empty);
      form.resetForm(empty); // back to untouched, or the emptied fields would read as errors
    } catch (error) {
      this.status.set('error');
      // Server messages are English diagnostics; show the localised generic one.
      console.error('Contact form failed:', error);
      this.errorMessage.set(this.i18n.t('contact.error'));
    }
  }
}
