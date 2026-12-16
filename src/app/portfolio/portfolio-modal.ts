import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  OnDestroy,
} from '@angular/core';
import { VoltButton } from '@voltui/components';
import { MoveAnimator, type AnimationControls } from 'angular-movement';
import { LmnXMarkIcon } from 'lumen-icons/x-mark';

import type { PortfolioItem } from '../data/portfolio.types';
import { injectAppI18n } from '../i18n/inject';
import { ModalDetails } from './modal-details';
import { ModalSkeleton } from './modal-skeleton';
import { ModalService } from './modal.service';

/** Duration of the fly animation in ms. */
const FLY_DURATION = 420;
/** Duration of the content fade in ms. */
const CONTENT_FADE = 160;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

type Target = Box & { radius: string };

const px = (box: Box) => ({
  top: `${box.top}px`,
  left: `${box.left}px`,
  width: `${box.width}px`,
  height: `${box.height}px`,
});

/**
 * The card, expanded. The shell flies from the activated card's rect to its resting rect
 * with Angular Movement's `MoveAnimator`, so the tile reads as one surface growing into the
 * dialog. The dialog is as tall as its content (within a min/max) and follows it when the
 * body swaps from the skeleton to the real details. Closing plays the flight backwards,
 * towards wherever the card is by then.
 *
 * The body is laid out at its final width inside the shell for the whole flight, so the text
 * never reflows while the surface grows around it.
 */
@Component({
  selector: 'app-portfolio-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalDetails, ModalSkeleton, VoltButton, LmnXMarkIcon],
  template: `
    <!-- Backdrop: pointer-only dismissal; keyboard users have Escape and the close button. -->
    <div
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      aria-hidden="true"
      [style.opacity]="modal.phase() === 'exiting' ? 0 : 1"
      [style.transition]="'opacity ' + (modal.phase() === 'exiting' ? 260 : 300) + 'ms ease'"
      (click)="modal.close()"
    ></div>

    <div
      #shell
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="'modal-title-' + item().id"
      [attr.aria-busy]="loaded() ? null : 'true'"
      class="border-border bg-surface fixed z-60 overflow-hidden border shadow-2xl"
      style="visibility: hidden"
    >
      <div #inner class="flex flex-col">
        <div
          class="border-border/60 bg-surface z-10 flex shrink-0 items-start justify-between border-b px-5 pt-5 pb-3 sm:px-8 sm:pt-8 sm:pb-4"
        >
          <div class="min-w-0 flex-1 pr-3 sm:pr-4">
            <h2
              [id]="'modal-title-' + item().id"
              class="font-heading truncate text-2xl font-bold text-foreground sm:text-4xl"
            >
              {{ item().title }}
            </h2>
            @if (item().description) {
              <p class="mt-1.5 line-clamp-2 text-sm text-muted-foreground sm:mt-2 sm:text-base">
                {{ item().description }}
              </p>
            }
          </div>
          <volt-button
            #closeButton
            variant="ghost"
            size="icon"
            class="mt-1 shrink-0 rounded-full"
            data-testid="modal-close"
            [aria-label]="i18n.t('a11y.closeModal')"
            (click)="modal.close()"
          >
            <lmn-x-mark [size]="24" />
          </volt-button>
        </div>

        <div
          class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-8 sm:py-6"
          [style.opacity]="modal.phase() === 'exiting' ? 0 : 1"
          [style.transition]="'opacity ' + contentFade + 'ms ease'"
          [style.pointer-events]="modal.phase() === 'open' ? 'auto' : 'none'"
        >
          <!--
            The skeleton shows from the first frame: nothing above gates its visibility. It stays
            at least as long as the flight, so the details arrive as the dialog lands.
          -->
          @defer (on immediate) {
            <app-modal-details [item]="item()" (ready)="loaded.set(true)" />
          } @placeholder (minimum 420ms) {
            <app-modal-skeleton [type]="item().type" />
          } @loading {
            <app-modal-skeleton [type]="item().type" />
          }
        </div>
      </div>
    </div>
  `,
})
export class PortfolioModal implements OnDestroy {
  readonly item = input.required<PortfolioItem>();

  protected readonly modal = inject(ModalService);
  protected readonly i18n = injectAppI18n();
  protected readonly loaded = signal(false);
  protected readonly contentFade = CONTENT_FADE;

  private readonly document = inject(DOCUMENT);
  private readonly animator = inject(MoveAnimator);
  private readonly shell = viewChild.required<ElementRef<HTMLElement>>('shell');
  private readonly inner = viewChild.required<ElementRef<HTMLElement>>('inner');
  private readonly closeButton = viewChild.required('closeButton', { read: ElementRef<HTMLElement> });
  /** Captured now: the service clears it before this component is destroyed. */
  private readonly opener = this.modal.opener();
  private timer: number | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private fit: AnimationControls | null = null;
  private landed = false;

  constructor() {
    afterNextRender(() => {
      this.document.body.style.overflow = 'hidden';
      this.resizeObserver = new ResizeObserver(() => this.onContentResize());
      this.resizeObserver.observe(this.inner().nativeElement);
      void this.enter();
    });

    effect(() => {
      if (this.modal.phase() === 'exiting') untracked(() => void this.exit());
    });
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.timer);
    this.resizeObserver?.disconnect();
    this.fit?.cancel();
    this.document.body.style.overflow = '';
    this.opener?.focus({ preventScroll: true });
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.modal.close();
      return;
    }
    if (event.key !== 'Tab' || this.modal.phase() !== 'open') return;

    const focusable = Array.from(
      this.shell().nativeElement.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    const active = this.document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    if (this.landed && this.modal.phase() === 'open') this.commit(this.target());
  }

  /** Resting rect: full-width sheet on phones, centered dialog elsewhere, as tall as the content. */
  private target(): Target {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 640;
    const width = mobile ? vw : Math.min(vw - 32, 800);
    const maxHeight = Math.floor(mobile ? vh * 0.92 : Math.min(vh * 0.9, 820));
    const minHeight = Math.min(mobile ? 360 : 300, maxHeight);

    // The body keeps this width and cap for good, so what is measured is what is shown.
    const inner = this.inner().nativeElement;
    inner.style.width = `${width}px`;
    inner.style.maxHeight = `${maxHeight}px`;
    inner.style.minHeight = `${minHeight}px`;

    const height = Math.min(Math.max(inner.offsetHeight, minHeight), maxHeight);
    return {
      width,
      height,
      left: mobile ? 0 : (vw - width) / 2,
      top: mobile ? vh - height : (vh - height) / 2,
      radius: mobile ? '24px 24px 0 0' : '24px',
    };
  }

  private commit(box: Target): void {
    Object.assign(this.shell().nativeElement.style, px(box), { borderRadius: box.radius });
  }

  /** Follows the content when it changes height (skeleton to details, tabs, wrapping). */
  private onContentResize(): void {
    if (!this.landed || this.modal.phase() !== 'open') return;
    const el = this.shell().nativeElement;
    const now = el.getBoundingClientRect();
    const next = this.target();
    if (Math.abs(next.height - now.height) < 2) return;

    this.fit?.cancel();
    this.fit = this.animator.animate(
      el,
      {
        top: [`${now.top}px`, `${next.top}px`],
        height: [`${now.height}px`, `${next.height}px`],
      },
      { duration: 280, easing: EASING },
    );
    this.commit(next);
  }

  private async enter(): Promise<void> {
    const el = this.shell().nativeElement;
    const target = this.target();
    const from = this.modal.rect();

    el.style.visibility = 'visible';
    if (from) {
      Object.assign(el.style, px(from), { borderRadius: '24px' });
      await this.animator.animate(
        el,
        {
          top: [`${from.top}px`, `${target.top}px`],
          left: [`${from.left}px`, `${target.left}px`],
          width: [`${from.width}px`, `${target.width}px`],
          height: [`${from.height}px`, `${target.height}px`],
          borderRadius: ['24px', target.radius],
        },
        { duration: FLY_DURATION, easing: EASING },
      )?.finished;
    }

    // Commit the resting state whether or not the animation ran (reduced motion skips it).
    this.commit(target);
    if (this.modal.phase() !== 'entering') return;
    this.landed = true;
    this.modal.finishEntering();
    // The details may have changed the content's height during the flight: ease into it.
    this.onContentResize();
    this.closeButton().nativeElement.querySelector('button')?.focus();
  }

  private async exit(): Promise<void> {
    this.fit?.cancel();
    const el = this.shell().nativeElement;
    // Wait for the content to fade, then fly back to where the card is *now*.
    await new Promise<void>((resolve) => {
      this.timer = window.setTimeout(resolve, CONTENT_FADE);
    });

    const here = el.getBoundingClientRect();
    const to = this.opener?.isConnected ? this.opener.getBoundingClientRect() : this.modal.rect();
    if (to) {
      await this.animator.animate(
        el,
        {
          top: [`${here.top}px`, `${to.top}px`],
          left: [`${here.left}px`, `${to.left}px`],
          width: [`${here.width}px`, `${to.width}px`],
          height: [`${here.height}px`, `${to.height}px`],
          borderRadius: [el.style.borderRadius || '24px', '24px'],
        },
        { duration: FLY_DURATION * 0.8, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
      )?.finished;
    }
    this.modal.finishExiting();
  }
}
