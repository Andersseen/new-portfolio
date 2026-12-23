import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  VoltDialogDescription,
  VoltDialogRef,
  VoltDialogTitle,
  VoltNativeButton,
} from '@voltui/components/quartz';
import { MoveAnimator, type AnimationControls } from 'angular-movement';
import { LmnXMarkIcon } from 'lumen-icons/x-mark';

import type { PortfolioItem } from '../data/portfolio.types';
import { injectAppI18n } from '../i18n/inject';
import { Glyph } from '../ui/glyph';
import { IconTile } from '../ui/icon-tile';
import { OVERLAY_EXIT_MS, onOverlayExit } from '../ui/overlay-motion';
import { SheetDrag } from '../ui/sheet-drag';
import { IDENTITY } from './identity';
import { ModalDetails } from './modal-details';
import { ModalSkeleton } from './modal-skeleton';
import { ModalService } from './modal.service';

/** Duration of the fly animation in ms. */
const FLY_DURATION = 420;
/** Duration of the content fade in ms. */
const CONTENT_FADE = 160;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** The tile's radius (`--radius-tile`), so the surface keeps its corners all the way. */
const RADIUS = '28px';

/** Below this width the dialog is a bottom sheet. Same breakpoint as Tailwind's `sm`. */
const isPhone = () => window.innerWidth < 640;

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
 * The visible surface of the dialog; it is Volt's `voltDialogContent` element. It flies from the
 * activated card's rect to its resting rect with Angular Movement's `MoveAnimator`, so the tile
 * reads as one surface growing into the dialog. It is as tall as its content (within a min/max)
 * and follows it when the body swaps from the skeleton to the real details. Closing plays the
 * flight backwards, towards wherever the card is by then.
 *
 * The body is laid out at its final width inside the surface for the whole flight, so the text
 * never reflows while the surface grows around it.
 */
@Component({
  selector: 'app-portfolio-modal-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Glyph,
    IconTile,
    ModalDetails,
    ModalSkeleton,
    VoltDialogDescription,
    VoltDialogTitle,
    VoltNativeButton,
    LmnXMarkIcon,
  ],
  // Transparent, not hidden, until placed: Volt moves focus inside before the first frame.
  host: { style: 'opacity: 0', '[attr.aria-busy]': "loaded() ? null : 'true'" },
  template: `
    <div #inner class="flex flex-col">
      <!-- On phones the header is also the handle that drags the sheet away. -->
      <div
        data-testid="modal-header"
        class="relative z-10 flex shrink-0 items-start gap-4 border-b px-5 pt-6 pb-4 transition-colors duration-200 max-sm:touch-none max-sm:select-none sm:px-8 sm:pt-8 sm:pb-5"
        [class]="scrolled() ? 'border-border' : 'border-transparent'"
        (pointerdown)="drag.start($event)"
      >
        <span
          aria-hidden="true"
          class="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-foreground/20 sm:hidden"
        ></span>
        <app-icon-tile variant="solid" size="lg" [accent]="identity().accent">
          <app-glyph [name]="identity().icon" [size]="24" />
        </app-icon-tile>
        <div class="flex min-h-12 min-w-0 flex-1 flex-col justify-center">
          <h2
            voltDialogTitle
            class="font-heading truncate text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl"
          >
            {{ item().title }}
          </h2>
          @if (item().description) {
            <p voltDialogDescription class="mt-1 text-sm leading-relaxed text-pretty sm:text-base">
              {{ item().description }}
            </p>
          }
        </div>
        <button
          voltButton
          type="button"
          variant="ghost"
          size="icon"
          class="size-11 shrink-0 rounded-full bg-muted hover:bg-foreground/12"
          data-testid="modal-close"
          [attr.aria-label]="i18n.t('a11y.closeModal')"
          (click)="dialog.close()"
        >
          <lmn-x-mark [size]="20" />
        </button>
      </div>

      <div
        #body
        data-testid="modal-body"
        class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-6 sm:px-8 sm:pb-8"
        [style.pointer-events]="modal.phase() === 'open' ? 'auto' : 'none'"
        (scroll)="onScroll($event)"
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
  `,
})
export class PortfolioModalPanel implements OnDestroy {
  readonly item = input.required<PortfolioItem>();

  protected readonly modal = inject(ModalService);
  protected readonly dialog = inject(VoltDialogRef);
  protected readonly i18n = injectAppI18n();
  protected readonly loaded = signal(false);
  protected readonly identity = computed(() => IDENTITY[this.item().type]);
  /** The header is told apart from the body only once something has scrolled under it. */
  protected readonly scrolled = signal(false);
  protected readonly drag = new SheetDrag({
    enabled: () => this.modal.phase() === 'open' && isPhone(),
    dismiss: () => this.dialog.close(),
  });

  private readonly animator = inject(MoveAnimator);
  private readonly shell = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly inner = viewChild.required<ElementRef<HTMLElement>>('inner');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private resizeObserver: ResizeObserver | undefined;
  private fit: AnimationControls | null = null;
  private landed = false;
  /** The tallest the details have been: a shorter tab must not shrink the dialog. */
  private tallest = 0;

  constructor() {
    afterNextRender(() => {
      this.resizeObserver = new ResizeObserver(() => this.onContentResize());
      this.resizeObserver.observe(this.inner().nativeElement);
      void this.enter();
    });
    onOverlayExit(() => this.exit());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.fit?.cancel();
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    this.tallest = 0; // the text wraps differently now
    if (this.landed && this.modal.phase() === 'open') this.commit(this.target());
  }

  protected onScroll(event: Event): void {
    this.scrolled.set((event.target as HTMLElement).scrollTop > 0);
  }

  /** Resting rect: full-width sheet on phones, centered dialog elsewhere, as tall as the content. */
  private target(): Target {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = isPhone();
    const width = mobile ? vw : Math.min(vw - 32, 800);
    const maxHeight = Math.floor(mobile ? vh * 0.92 : Math.min(vh * 0.9, 820));
    const minHeight = Math.min(mobile ? 360 : 300, maxHeight);

    // The body keeps this width and cap for good, so what is measured is what is shown.
    const inner = this.inner().nativeElement;
    inner.style.width = `${width}px`;
    inner.style.maxHeight = `${maxHeight}px`;
    inner.style.minHeight = `${minHeight}px`;

    const content = inner.offsetHeight;
    // The skeleton does not count: the details may well be shorter.
    if (this.loaded()) this.tallest = Math.max(this.tallest, content);
    const height = Math.min(Math.max(content, this.tallest, minHeight), maxHeight);
    return {
      width,
      height,
      left: mobile ? 0 : (vw - width) / 2,
      top: mobile ? vh - height : (vh - height) / 2,
      radius: mobile ? `${RADIUS} ${RADIUS} 0 0` : RADIUS,
    };
  }

  private commit(box: Target): void {
    Object.assign(this.shell.style, px(box), { borderRadius: box.radius });
  }

  /** Follows the content when it grows, and once when the details replace the skeleton. */
  private onContentResize(): void {
    if (!this.landed || this.modal.phase() !== 'open') return;
    const now = this.shell.getBoundingClientRect();
    const next = this.target();
    if (Math.abs(next.height - now.height) < 2) return;

    this.fit?.cancel();
    this.fit = this.animator.animate(
      this.shell,
      {
        top: [`${now.top}px`, `${next.top}px`],
        height: [`${now.height}px`, `${next.height}px`],
      },
      { duration: 280, easing: EASING },
    );
    this.commit(next);
  }

  private async enter(): Promise<void> {
    const target = this.target();
    const from = this.modal.rect();

    this.shell.style.opacity = '1';
    if (from) {
      Object.assign(this.shell.style, px(from), { borderRadius: RADIUS });
      await this.fly(from, RADIUS, target, target.radius, FLY_DURATION, EASING)?.finished;
    }

    // Closed in mid-flight: the exit already owns the geometry.
    if (this.modal.phase() !== 'entering') return;
    // Commit the resting state whether or not the animation ran (reduced motion skips it).
    this.commit(target);
    this.landed = true;
    this.modal.finishEntering();
    // The details may have changed the content's height during the flight: ease into it.
    this.onContentResize();
  }

  /**
   * Flies back to where the card is *now*, or leaves through the bottom when it was dragged there.
   * Volt removes the dialog when the animation ends.
   */
  private exit(): void {
    if (this.drag.dismissed) {
      this.modal.startExiting('dropped');
      this.fit?.cancel();
      this.drag.leave();
      return;
    }
    const here = this.shell.getBoundingClientRect();
    const radius = this.shell.style.borderRadius || RADIUS;
    const opener = this.modal.opener();
    const to = opener?.isConnected ? opener.getBoundingClientRect() : this.modal.rect();
    this.modal.startExiting();
    // Flying home, the body fades so the surface can become the card. Dropped, it stays whole.
    this.animator.animate(this.body(), { opacity: 0 }, { duration: CONTENT_FADE, easing: 'ease' });
    this.drag.release(); // `here` includes the offset of a sheet that was still springing back
    this.fit?.cancel();
    if (!to) return;
    if (this.fly(here, radius, to, RADIUS, OVERLAY_EXIT_MS, 'cubic-bezier(0.5, 0, 0.2, 1)')) {
      this.commit({ top: to.top, left: to.left, width: to.width, height: to.height, radius: RADIUS });
    }
  }

  private fly(
    from: Box,
    fromRadius: string,
    to: Box,
    toRadius: string,
    duration: number,
    easing: string,
  ): AnimationControls | null {
    return this.animator.animate(
      this.shell,
      {
        top: [`${from.top}px`, `${to.top}px`],
        left: [`${from.left}px`, `${to.left}px`],
        width: [`${from.width}px`, `${to.width}px`],
        height: [`${from.height}px`, `${to.height}px`],
        borderRadius: [fromRadius, toRadius],
      },
      { duration, easing },
    );
  }
}
