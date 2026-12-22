import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { VoltDialogContent, VoltDialogOverlay, VoltDialogRoot } from '@voltui/components/quartz';

import type { PortfolioItem } from '../data/portfolio.types';
import { BACKDROP } from '../ui/overlay-motion';
import { ModalService } from './modal.service';
import { PortfolioModalPanel } from './portfolio-modal-panel';

/**
 * The card, expanded, as a Volt UI dialog. Volt owns the focus trap, Escape, the backdrop click,
 * the scroll lock, the inert background and giving focus back; the panel owns its own geometry
 * and the flight from the card.
 */
@Component({
  selector: 'app-portfolio-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PortfolioModalPanel, VoltDialogContent, VoltDialogOverlay, VoltDialogRoot],
  template: `
    <ng-template
      voltDialogRoot
      [open]="true"
      initialFocus="[data-testid='modal-close']"
      (closed)="modal.finishExiting()"
    >
      <div voltDialogOverlay [class]="backdrop"></div>
      <!--
        Placed by the panel itself, so Volt's centring and size limits are switched off.
        transition-none: Volt sets a bare duration, which makes every property transition.
      -->
      <app-portfolio-modal-panel
        voltDialogContent
        class="bg-surface top-auto left-auto max-w-none translate-x-0 translate-y-0 overflow-clip p-0 shadow-2xl transition-none"
        [item]="item()"
      />
    </ng-template>
  `,
})
export class PortfolioModal {
  readonly item = input.required<PortfolioItem>();

  protected readonly modal = inject(ModalService);
  protected readonly backdrop = BACKDROP;
}
