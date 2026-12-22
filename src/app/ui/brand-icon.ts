import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Logos whose brand colour is close to black: painted with the text colour, or dark mode hides them. */
const MONOCHROME: ReadonlySet<string> = new Set([
  'angular',
  'express',
  'medium',
  'nextdotjs',
  'nx',
]);

/**
 * A brand logo from Simple Icons (Lumen has none beyond GitHub). Decorative: the name is written
 * next to it. `mono` paints any logo with the text colour.
 */
@Component({
  selector: 'app-brand-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex shrink-0', 'aria-hidden': 'true' },
  template: `
    @if (masked()) {
      <span
        class="block bg-current"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [style.mask]="mask()"
        [style.-webkit-mask]="mask()"
      ></span>
    } @else {
      <img [src]="url()" alt="" [width]="size()" [height]="size()" />
    }
  `,
})
export class BrandIcon {
  readonly slug = input.required<string>();
  readonly size = input(20);
  readonly mono = input(false);

  protected readonly url = computed(() => `https://cdn.simpleicons.org/${this.slug()}`);
  protected readonly masked = computed(() => this.mono() || MONOCHROME.has(this.slug()));
  protected readonly mask = computed(() => `url(${this.url()}) center / contain no-repeat`);
}
