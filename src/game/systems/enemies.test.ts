import { describe, expect, it } from 'vitest';
import { createEnemyField, startWave, stepEnemies, waveSize, type EnemyField } from './enemies';

const run = (field: EnemyField, total: number, dt: number, length = 10000, paused = false) => {
  for (let t = 0; t < total - 1e-9; t += dt) field = stepEnemies(field, dt, length, paused);
  return field;
};
const started = (wave = 1) => startWave(createEnemyField(), wave);

describe('waveSize', () => {
  it('is 10 for wave 1 and grows by 2 each wave', () => {
    expect([1, 2, 3, 4, 10].map(waveSize)).toEqual([10, 12, 14, 16, 28]);
  });
});

describe('stepEnemies', () => {
  it('spawns nothing before a wave starts, however long it waits', () => {
    const f = run(createEnemyField(), 600, 0.5);
    expect(f.enemies).toHaveLength(0);
    expect(f.active).toBe(false);
  });

  it('spawns the first enemy at the entrance at once', () => {
    const f = stepEnemies(started(), 0.016, 1000, false);
    expect(f.enemies).toHaveLength(1);
    expect(f.enemies[0].distance).toBeCloseTo(64 * 0.016, 6);
  });

  it('spawns one every 2 seconds', () => {
    expect(run(started(), 1.9, 0.1).enemies).toHaveLength(1);
    expect(run(started(), 2.1, 0.1).enemies).toHaveLength(2);
    expect(run(started(), 6.1, 0.1).enemies).toHaveLength(4);
  });

  it('moves at 64 px per second regardless of frame rate', () => {
    const a = run(started(), 5, 1 / 60);
    const b = run(started(), 5, 1 / 20);
    expect(a.enemies[0].distance).toBeCloseTo(320, 3);
    expect(b.enemies[0].distance).toBeCloseTo(320, 3);
    expect(a.enemies.length).toBe(b.enemies.length);
  });

  it('spawns the right number and positions with one big step', () => {
    const f = stepEnemies(started(), 5, 10000, false);
    expect(f.enemies.map((e) => e.distance)).toEqual([320, 192, 64]);
  });

  it('spawns exactly the wave size, then stops', () => {
    for (const wave of [1, 2, 3]) {
      let f = started(wave);
      let spawned = 0;
      for (let i = 0; i < 4000; i++) {
        const before = f.nextId;
        f = stepEnemies(f, 0.05, 100000, false);
        spawned += f.nextId - before;
      }
      expect(spawned).toBe(waveSize(wave));
      expect(f.active).toBe(true); // road is long, enemies still walking
    }
  });

  it('does nothing while paused, and resuming does not skip or burst', () => {
    let f = run(started(), 1, 0.1);
    const before = f;
    f = run(f, 30, 0.1, 10000, true);
    expect(f).toEqual(before);
    f = run(f, 0.5, 0.1);
    expect(f.enemies).toHaveLength(1);
    expect(f.enemies[0].distance).toBeCloseTo(96, 3);
  });

  it('removes enemies at the exit', () => {
    const f = run(started(), 10.5, 0.1, 320);
    expect(f.enemies.every((e) => e.distance < 320)).toBe(true);
    expect(f.enemies).toHaveLength(3);
  });

  it('ends the wave only after the last enemy has left the map', () => {
    let f = started(1);
    const length = 128; // 2 s walk
    let t = 0;
    while (f.active && t < 100) {
      f = stepEnemies(f, 0.05, length, false);
      t += 0.05;
    }
    // last spawn at 18 s, leaves 2 s later
    expect(t).toBeCloseTo(20, 1);
    expect(f.enemies).toHaveLength(0);
    expect(f.toSpawn).toBe(0);
    expect(f.active).toBe(false);
  });

  it('does not spawn between waves, and ignores startWave during a wave', () => {
    let f = run(started(), 1, 0.1);
    expect(startWave(f, 5)).toBe(f);
    f = run(f, 100, 0.1, 64);
    expect(f.active).toBe(false);
    expect(run(f, 50, 0.5, 64).enemies).toHaveLength(0);
    expect(startWave(f, 2).toSpawn).toBe(12);
  });
});
