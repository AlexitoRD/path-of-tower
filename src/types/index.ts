export type TowerRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface TowerStats {
  damage: number;
  attackSpeed: number; // attacks per second
  range: number;       // in map pixels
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
  x: number; // map pixels
  y: number; // map pixels
  level: number;
  appliedModifiers: TowerModifier[];
}

export interface EnemyDefinition {
  id: string;
  name: string;
  hp: number;
  speed: number;        // map pixels per second
  reward: number;
  spriteKey: string;
}

export interface WaveDefinition {
  waveNumber: number;
  enemies: Array<{ enemyId: string; count: number; spawnDelay: number }>;
}

export interface Point {
  x: number;
  y: number;
}

export type ThemeId = 'grassland' | 'autumn' | 'desert' | 'snow';

export interface MapDefinition {
  number: number; // 1-based position in the ordered map list
  name: string;
  theme: ThemeId;
  width: number; // map pixels
  height: number;
  roadWidth: number;
  length: number; // expected road length in px
  centerline: Point[];
}

export interface GameConfig {
  mapKey: string;
  startingGold: number;
  startingLives: number;
  waves: WaveDefinition[];
}
