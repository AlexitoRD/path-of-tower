export type TowerRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface TowerStats {
  damage: number;
  attackSpeed: number; // attacks per second
  range: number;       // in tiles
  projectileSpeed: number;
}

export interface TowerModifier {
  id: string;
  name: string;
  description: string;
  apply: (stats: TowerStats) => TowerStats;
}

export interface TowerDefinition {
  id: string;
  name: string;
  rarity: TowerRarity;
  baseStats: TowerStats;
  cost: number;
  spriteKey: string;
  modifierSlots: number;
}

export interface PlacedTower {
  instanceId: string;
  definitionId: string;
  tileX: number;
  tileY: number;
  level: number;
  appliedModifiers: TowerModifier[];
}

export interface EnemyDefinition {
  id: string;
  name: string;
  hp: number;
  speed: number;        // tiles per second
  reward: number;
  spriteKey: string;
}

export interface WaveDefinition {
  waveNumber: number;
  enemies: Array<{ enemyId: string; count: number; spawnDelay: number }>;
}

export interface GameConfig {
  mapKey: string;
  startingGold: number;
  startingLives: number;
  waves: WaveDefinition[];
}
