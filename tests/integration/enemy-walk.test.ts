import { beforeEach, describe, expect, it } from 'vitest';
import { MAPS } from '../../src/game/config/maps';
import { createEnemyField, ENEMY_SPEED, startWave, stepEnemies, waveSize } from '../../src/game/systems/enemies';
import { getRoadPath, positionAt } from '../../src/game/systems/road';
import { useGameStore } from '../../src/store/gameStore';

describe('a full wave 1 on every map', () => {
  beforeEach(() => useGameStore.getState().reset());

  it.each(MAPS)('map $number: 10 enemies appear, all leave, and the wave ends', (map) => {
    const path = getRoadPath(map);
    const store = useGameStore.getState();
    expect(store.startWave()).toBe(true);
    let field = startWave(createEnemyField(), useGameStore.getState().wave);
    const ids = new Set<number>();
    const dt = 1 / 30;
    let t = 0;
    while (useGameStore.getState().waveActive && t < 300) {
      field = stepEnemies(field, dt, path.length, false);
      field.enemies.forEach((e) => ids.add(e.id));
      if (!field.active) useGameStore.getState().endWave();
      t += dt;
    }
    expect(ids.size).toBe(waveSize(1));
    expect(field.enemies).toHaveLength(0);
    expect(useGameStore.getState().waveActive).toBe(false);
    expect(t).toBeCloseTo(18 + path.length / ENEMY_SPEED, 0);
    // the next wave waits for the button
    field = stepEnemies(field, 10, path.length, false);
    expect(field.enemies).toHaveLength(0);
    expect(useGameStore.getState().startWave()).toBe(true);
  });
});

describe('enemies walking every map', () => {
  beforeEach(() => useGameStore.getState().reset());

  it.each(MAPS)('an enemy walks map $number from entrance to exit without touching lives, gold or score', (map) => {
    const path = getRoadPath(map);
    const before = { ...useGameStore.getState() };
    let field = createEnemyField();
    field = stepEnemies(startWave(field, 1), 0.001, path.length, false);
    expect(positionAt(path, field.enemies[0].distance).x).toBeLessThan(1);

    let removedAt = -1;
    const dt = 1 / 30;
    for (let t = 0; t < path.length / ENEMY_SPEED + 3; t += dt) {
      field = stepEnemies(field, dt, path.length, false);
      if (!field.enemies.some((e) => e.id === 1)) {
        removedAt = t;
        break;
      }
    }
    expect(removedAt).toBeGreaterThan(0);
    expect(removedAt).toBeCloseTo(path.length / ENEMY_SPEED, 0);
    expect(positionAt(path, path.length).x).toBe(640);

    const after = useGameStore.getState();
    expect([after.lives, after.gold, after.score]).toEqual([before.lives, before.gold, before.score]);
  });
});
