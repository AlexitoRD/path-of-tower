export const ENEMY_SPEED = 64; // map px per second
export const SPAWN_INTERVAL = 2; // seconds

export interface TestEnemy {
  id: number;
  /** Distance walked along the road, in px. */
  distance: number;
}

export interface EnemyField {
  enemies: TestEnemy[];
  /** Seconds until the next spawn. */
  nextSpawnIn: number;
  nextId: number;
}

export function createEnemyField(): EnemyField {
  return { enemies: [], nextSpawnIn: 0, nextId: 1 };
}

/**
 * Advances time by `dt` seconds. Enemies walk at a constant speed, one spawns
 * every SPAWN_INTERVAL (the first at once), and those past the exit are removed.
 * While paused nothing changes, so resuming neither skips ahead nor bursts.
 */
export function stepEnemies(field: EnemyField, dt: number, roadLength: number, paused: boolean): EnemyField {
  if (paused || dt <= 0) return field;
  const enemies = field.enemies.map((e) => ({ ...e, distance: e.distance + ENEMY_SPEED * dt }));
  let next = field.nextSpawnIn;
  let nextId = field.nextId;
  while (next <= dt) {
    enemies.push({ id: nextId++, distance: ENEMY_SPEED * (dt - next) });
    next += SPAWN_INTERVAL;
  }
  return {
    enemies: enemies.filter((e) => e.distance < roadLength),
    nextSpawnIn: next - dt,
    nextId,
  };
}
