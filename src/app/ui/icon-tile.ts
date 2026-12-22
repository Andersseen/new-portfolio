import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type Accent = 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'neutral';

// One pairing per accent, so contrast holds under the runtime theme randomizer.
const TINT: Record<Accent, string> = {
  primary: 'bg-primary/12 text-primary',
  secondary: 'bg-secondary/12 text-secondary',
  info: 'bg-info/12 text-info',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-warning',
  neutral: 'bg-muted text-foreground',
};

const SOLID: Record<Accent, string> = {
  primary: 'icon-gloss bg-primary text-primary-foreground',
  secondary: 'icon-gloss bg-secondary text-secondary-foreground',
  info: 'icon-gloss bg-info text-info-foreground',
  success: 'icon-gloss bg-success text-success-foreground',
  warning: 'icon-gloss bg-warning text-warning-foreground',
  neutral: 'icon-gloss bg-foreground text-background',
};

const SIZE = {
  md: 'size-9 rounded-(--radius-icon)',
  lg: 'size-12 rounded-(--radius-cell)',
  /** As wide as its grid cell; the height comes from the caller. */
  fill: 'w-full rounded-(--radius-cell)',
} as const;

const ACCENTS: readonly Accent[] = ['primary', 'info', 'success', 'warning', 'secondary'];

/** A steady accent for the nth item of a list. */
export const accentAt = (index: number): Accent => ACCENTS[index % ACCENTS.length] ?? 'primary';

/**
 * A decorative icon on a rounded square: `solid` like an app icon, or `tint` inside lists.
 * Stand-in for an atom Volt UI does not have yet (docs/feedback/volt-ui-next-minor.md): replace it
 * when Volt ships one.
 */
@Component({
  selector: 'app-icon-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class]': 'classes()' },
  template: `<ng-content />`,
})
export class IconTile {
  readonly accent = input<Accent>('primary');
  readonly size = input<keyof typeof SIZE>('md');
  readonly variant = input<'solid' | 'tint'>('tint');

  protected readonly classes = computed(() => {
    const colours = this.variant() === 'solid' ? SOLID : TINT;
    return `flex shrink-0 items-center justify-center ${SIZE[this.size()]} ${colours[this.accent()]}`;
  });
}
