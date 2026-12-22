/** Critically damped: they settle without bouncing. See the `apple-fluid-ui` skill. */
export const SPRING = {
  snappy: { stiffness: 439, damping: 42 }, // response 0.3 s: controls, small panels
  standard: { stiffness: 247, damping: 31 }, // response 0.4 s: sheets, repositioning
} as const;

/** Only movement this recent (ms) says how fast the finger is going when it lifts. */
const VELOCITY_WINDOW = 100;

/** px travelled after release, as scroll views do it; velocity in px/s. */
export const project = (velocity: number, rate = 0.998): number =>
  ((velocity / 1000) * rate) / (1 - rate);

/** Soft edge: the further past the limit, the less it follows. */
export const rubberBand = (over: number, size: number, c = 0.55): number =>
  (over * size * c) / (size + c * Math.abs(over));

/** Decides by where the flick is going, not by where the finger lifted. */
export const shouldDismiss = (offset: number, velocity: number, size: number): boolean =>
  offset > 0 && offset + project(velocity) > size / 2;

/** Pointer speed in px/s. Zero after a pause, so holding still and letting go never flings. */
export class VelocityTracker {
  private samples: { time: number; value: number }[] = [];

  add(value: number, time: number): void {
    this.samples.push({ value, time });
    this.trim(time);
  }

  at(time: number): number {
    this.trim(time);
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    if (!first || !last || last.time === first.time) return 0;
    return ((last.value - first.value) / (last.time - first.time)) * 1000;
  }

  private trim(now: number): void {
    this.samples = this.samples.filter(({ time }) => now - time <= VELOCITY_WINDOW);
  }
}
