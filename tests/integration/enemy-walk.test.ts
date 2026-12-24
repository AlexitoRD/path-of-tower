import { beforeEach, describe, expect, it } from 'vitest';
import { MAPS } from '../../src/game/config/maps';
import { createEnemyField, ENEMY_SPEED, stepEnemies } from '../../src/game/systems/enemies';
import { getRoadPath, positionAt } from '../../src/game/systems/road';
import { useGameStore } from '../../src/store/gameStore';

describe('enemies walking every map', () => {
  beforeEach(() => useGameStore.getState().reset());

  it.each(MAPS)('an enemy walks map $number from entrance to exit without touching lives, gold or score', (map) => {
    const path = getRoadPath(map);
    const before = { ...useGameStore.getState() };
    let field = createEnemyField();
    field = stepEnemies(field, 0.001, path.length, false);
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
