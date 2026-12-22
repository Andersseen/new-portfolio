import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

import { VoltCard, VoltNativeButton } from '@voltui/components/quartz';

import { injectAppI18n } from '../i18n/inject';

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface Response {
  contributions?: Day[];
  total?: { lastYear?: number };
}

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const TOP = 18;
const OPACITY = [1, 0.25, 0.45, 0.7, 1] as const;

/**
 * The GitHub contribution graph of the last year. It carries no copy of its own (the total,
 * the month names and the day tooltips are numbers and locale-formatted dates), and it
 * renders nothing when the API is unreachable.
 */
@Component({
  selector: 'app-github-activity',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VoltCard, VoltNativeButton],
  template: `
    @if (weeks().length > 0) {
      <volt-card class="w-full overflow-hidden rounded-(--radius-cell) border-0 bg-muted p-5 shadow-none">
        <div class="mb-4 flex items-center justify-between gap-2">
          <h3 class="font-heading text-lg font-bold text-foreground tabular-nums">{{ total() }}</h3>
          <a
            voltButton
            variant="link"
            [href]="'https://github.com/' + username()"
            target="_blank"
            rel="noopener noreferrer"
            class="min-h-11 px-0 text-xs"
            >&#64;{{ username() }}</a
          >
        </div>
        <div class="-mx-1 overflow-x-auto px-1 pb-1">
          <svg
            class="block"
            role="img"
            [attr.aria-label]="'GitHub @' + username() + ': ' + total()"
            [attr.width]="weeks().length * STEP + 2"
            [attr.height]="7 * STEP + TOP + 6"
          >
            @for (label of months(); track label.x) {
              <text [attr.x]="label.x" y="10" class="fill-muted-foreground" font-size="10">{{ label.text }}</text>
            }
            @for (week of weeks(); track $index; let w = $index) {
              @for (day of week; track day.date; let d = $index) {
                <rect
                  [attr.x]="w * STEP"
                  [attr.y]="d * STEP + TOP"
                  [attr.width]="CELL"
                  [attr.height]="CELL"
                  rx="2"
                  [class]="day.level === 0 ? 'fill-border' : 'fill-primary'"
                  [style.opacity]="OPACITY[day.level]"
                >
                  <title>{{ day.count }} · {{ day.date }}</title>
                </rect>
              }
            }
          </svg>
        </div>
      </volt-card>
    }
  `,
})
export class GithubActivity {
  readonly username = input.required<string>();

  protected readonly STEP = STEP;
  protected readonly TOP = TOP;
  protected readonly CELL = CELL;
  protected readonly OPACITY = OPACITY;

  private readonly i18n = injectAppI18n();
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly weeks = signal<Day[][]>([]);
  private readonly count = signal(0);

  protected readonly total = computed(() => this.count().toLocaleString(this.i18n.locale()));
  protected readonly months = computed(() => {
    const names = new Intl.DateTimeFormat(this.i18n.locale(), { month: 'short' });
    const labels: { text: string; x: number }[] = [];
    let last = -1;
    this.weeks().forEach((week, index) => {
      const first = week[0];
      if (!first) return;
      const date = new Date(first.date);
      if (date.getMonth() === last) return;
      last = date.getMonth();
      labels.push({ text: names.format(date), x: index * STEP });
    });
    return labels;
  });

  constructor() {
    afterNextRender(async () => {
      if (!this.browser) return;
      try {
        const response = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${this.username().trim()}?y=last`,
        );
        if (!response.ok) return;
        const payload = (await response.json()) as Response;
        const days = payload.contributions ?? [];
        const weeks: Day[][] = [];
        for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
        this.count.set(payload.total?.lastYear ?? days.reduce((sum, day) => sum + day.count, 0));
        this.weeks.set(weeks);
      } catch (error) {
        console.error('GitHub contributions fetch error:', error);
      }
    });
  }
}
