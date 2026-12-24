import type { TowerDefinition } from '../../types';

export const TOWER_DEFINITIONS: TowerDefinition[] = [
  {
    id: 'archer',
    name: 'Archer',
    rarity: 'common',
    cost: 50,
    spriteKey: 'tower_archer',
    modifierSlots: 2,
    baseStats: {
      damage: 10,
      attackSpeed: 1.5,
      range: 96,
      projectileSpeed: 300,
    },
  },
  {
    id: 'mage',
    name: 'Mage',
    rarity: 'uncommon',
    cost: 100,
    spriteKey: 'tower_mage',
    modifierSlots: 3,
    baseStats: {
      damage: 25,
      attackSpeed: 0.8,
      range: 128,
      projectileSpeed: 400,
    },
  },
  {
    id: 'cannon',
    name: 'Cannon',
    rarity: 'uncommon',
    cost: 125,
    spriteKey: 'tower_cannon',
    modifierSlots: 2,
    baseStats: {
      damage: 60,
      attackSpeed: 0.4,
      range: 80,
      projectileSpeed: 500,
    },
  },
];
