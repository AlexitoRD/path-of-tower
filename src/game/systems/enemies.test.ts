import { describe, expect, it } from 'vitest';
import { createEnemyField, stepEnemies, type EnemyField } from './enemies';

const run = (field: EnemyField, total: number, dt: number, length = 10000, paused = false) => {
  for (let t = 0; t < total - 1e-9; t += dt) field = stepEnemies(field, dt, length, paused);
  return field;
};

describe('stepEnemies', () => {
  it('spawns the first enemy at the entrance at once', () => {
    const f = stepEnemies(createEnemyField(), 0.016, 1000, false);
    expect(f.enemies).toHaveLength(1);
    expect(f.enemies[0].distance).toBeCloseTo(64 * 0.016, 6);
  });

  it('spawns one every 2 seconds', () => {
    expect(run(createEnemyField(), 1.9, 0.1).enemies).toHaveLength(1);
    expect(run(createEnemyField(), 2.1, 0.1).enemies).toHaveLength(2);
    expect(run(createEnemyField(), 6.1, 0.1).enemies).toHaveLength(4);
  });

  it('moves at 64 px per second regardless of frame rate', () => {
    const a = run(createEnemyField(), 5, 1 / 60);
    const b = run(createEnemyField(), 5, 1 / 20);
    expect(a.enemies[0].distance).toBeCloseTo(320, 3);
    expect(b.enemies[0].distance).toBeCloseTo(320, 3);
    expect(a.enemies.length).toBe(b.enemies.length);
  });

  it('spawns the right number and positions with one big step', () => {
    const f = stepEnemies(createEnemyField(), 5, 10000, false);
    expect(f.enemies.map((e) => e.distance)).toEqual([320, 192, 64]);
  });

  it('does nothing while paused, and resuming does not skip or burst', () => {
    let f = run(createEnemyField(), 1, 0.1);
    const before = f;
    f = run(f, 30, 0.1, 10000, true);
    expect(f).toEqual(before);
    f = run(f, 0.5, 0.1);
    expect(f.enemies).toHaveLength(1);
    expect(f.enemies[0].distance).toBeCloseTo(96, 3);
  });

  it('removes enemies at the exit', () => {
    const f = run(createEnemyField(), 10.5, 0.1, 320);
    expect(f.enemies.every((e) => e.distance < 320)).toBe(true);
    expect(f.enemies).toHaveLength(3);
  });
});
