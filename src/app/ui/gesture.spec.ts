import { describe, expect, it } from 'vitest';

import { VelocityTracker, project, rubberBand, shouldDismiss } from './gesture';

describe('VelocityTracker', () => {
  it('measures px per second over the recent moves', () => {
    const tracker = new VelocityTracker();
    for (let i = 0; i <= 5; i += 1) tracker.add(i * 10, i * 10);
    expect(tracker.at(50)).toBeCloseTo(1000);
  });

  it('forgets a fast start once the pointer has slowed down', () => {
    const tracker = new VelocityTracker();
    tracker.add(0, 0);
    tracker.add(300, 50);
    tracker.add(301, 200);
    tracker.add(302, 250);
    expect(tracker.at(250)).toBeCloseTo(20);
  });

  it('is zero after a pause', () => {
    const tracker = new VelocityTracker();
    tracker.add(0, 0);
    tracker.add(200, 40);
    expect(tracker.at(400)).toBe(0);
  });
});

describe('shouldDismiss', () => {
  it('closes on a short flick and on a long slow drag', () => {
    expect(shouldDismiss(40, 900, 700)).toBe(true);
    expect(shouldDismiss(400, 0, 700)).toBe(true);
  });

  it('stays on a short slow drag, and when flicked back up', () => {
    expect(shouldDismiss(120, 0, 700)).toBe(false);
    expect(shouldDismiss(400, -800, 700)).toBe(false);
    expect(shouldDismiss(-20, 2000, 700)).toBe(false);
  });
});

describe('edges', () => {
  it('follows less the further it is pulled', () => {
    expect(rubberBand(50, 700)).toBeLessThan(50);
    expect(rubberBand(200, 700) / 200).toBeLessThan(rubberBand(50, 700) / 50);
    expect(rubberBand(-50, 700)).toBe(-rubberBand(50, 700));
  });

  it('projects farther for a faster flick', () => {
    expect(project(1000)).toBeCloseTo(499);
    expect(project(0)).toBe(0);
  });
});
