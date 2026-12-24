export const ENEMY_SPEED = 64; // map px per second
export const SPAWN_INTERVAL = 2; // seconds

/** Enemies in a wave: 10 for wave 1, then 2 more each wave. */
export function waveSize(wave: number): number {
  return 10 + 2 * (wave - 1);
}

export interface TestEnemy {
  id: number;
  /** Distance walked along the road, in px. */
  distance: number;
}

export interface EnemyField {
  enemies: TestEnemy[];
  /** Enemies of the current wave that have not appeared yet. */
  toSpawn: number;
  /** True from the start of a wave until its last enemy has left the map. */
  active: boolean;
  /** Seconds until the next spawn. */
  nextSpawnIn: number;
  nextId: number;
}

export function createEnemyField(): EnemyField {
  return { enemies: [], toSpawn: 0, active: false, nextSpawnIn: 0, nextId: 1 };
}

/** Starts the given wave. Ignored while a wave is already running. */
export function startWave(field: EnemyField, wave: number): EnemyField {
  if (field.active) return field;
  return { ...field, active: true, toSpawn: waveSize(wave), nextSpawnIn: 0 };
}

/**
 * Advances time by `dt` seconds. Enemies walk at a constant speed, one spawns
 * every SPAWN_INTERVAL (the first at once) until the wave is used up, and those
 * past the exit are removed. The wave ends when nothing is left to spawn or walk.
 * Between waves nothing spawns. While paused nothing changes, so resuming
 * neither skips ahead nor bursts.
 */
export function stepEnemies(field: EnemyField, dt: number, roadLength: number, paused: boolean): EnemyField {
  if (paused || dt <= 0 || !field.active) return field;
  const enemies = field.enemies.map((e) => ({ ...e, distance: e.distance + ENEMY_SPEED * dt }));
  let next = field.nextSpawnIn;
  let nextId = field.nextId;
  let toSpawn = field.toSpawn;
  while (toSpawn > 0 && next <= dt) {
    toSpawn--;
    enemies.push({ id: nextId++, distance: ENEMY_SPEED * (dt - next) });
    next += SPAWN_INTERVAL;
  }
  const remaining = enemies.filter((e) => e.distance < roadLength);
  return {
    enemies: remaining,
    toSpawn,
    active: toSpawn > 0 || remaining.length > 0,
    nextSpawnIn: toSpawn > 0 ? next - dt : 0,
    nextId,
  };
}
