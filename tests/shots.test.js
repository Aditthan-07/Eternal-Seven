import { describe, expect, it } from 'vitest';
import {
  ALL_SHOTS,
  LEG_SIDE_SHOTS,
  OFF_SIDE_SHOTS,
  STRAIGHT_SHOTS,
  pickUniqueShot,
  resolveSixerShot,
} from '../src/game/shots.js';

describe('Eternal Seven shot selection & timing mechanics', () => {
  it('defines 8 unique directional sixer shots with upward trajectory', () => {
    expect(ALL_SHOTS).toHaveLength(8);
    const ids = new Set(ALL_SHOTS.map((s) => s.id));
    expect(ids.size).toBe(8);
    for (const shot of ALL_SHOTS) {
      expect(shot.vy).toBeLessThan(0);
      expect(shot.shortName.length).toBeGreaterThan(0);
    }
  });

  it('never repeats the previous shot when alternatives exist', () => {
    const last = LEG_SIDE_SHOTS[0].shortName;
    for (let r = 0; r < 1; r += 0.1) {
      const picked = pickUniqueShot(LEG_SIDE_SHOTS, last, () => r);
      expect(picked.shortName).not.toBe(last);
    }
  });

  it('handles single-item pool and empty pool guard', () => {
    const single = [{ id: 'only', shortName: 'ONLY', vx: 0, vy: -12 }];
    expect(pickUniqueShot(single, 'ONLY', () => 0)).toEqual(single[0]);
    expect(() => pickUniqueShot([], 'ANY')).toThrow('non-empty array');
  });

  it('maps early swing bias to leg-side shots with leftward velocity', () => {
    const { shot, vx, vy } = resolveSixerShot(-8.0, '', () => 0.5);
    expect(LEG_SIDE_SHOTS.map((s) => s.id)).toContain(shot.id);
    expect(vx).toBeLessThanOrEqual(-1.0);
    expect(vy).toBeLessThan(0);
  });

  it('maps late swing bias to off-side shots with rightward velocity', () => {
    const { shot, vx, vy } = resolveSixerShot(8.0, '', () => 0.5);
    expect(OFF_SIDE_SHOTS.map((s) => s.id)).toContain(shot.id);
    expect(vx).toBeGreaterThanOrEqual(1.0);
    expect(vy).toBeLessThan(0);
  });

  it('maps centered timing to straight sixes down the ground', () => {
    const { shot, vx, vy } = resolveSixerShot(0.0, '', () => 0.5);
    expect(STRAIGHT_SHOTS.map((s) => s.id)).toContain(shot.id);
    expect(Math.abs(vx)).toBeLessThanOrEqual(0.08);
    expect(vy).toBeLessThan(0);
  });
});
