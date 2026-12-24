import { create } from 'zustand';
import type { PlacedTower } from '../types';
import { TOWER_DEFINITIONS } from '../game/config/towers';

interface GameState {
  gold: number;
  lives: number;
  wave: number;
  score: number;
  isRunning: boolean;
  isPaused: boolean;
  placedTowers: PlacedTower[];
  selectedTowerInstanceId: string | null;
  selectedBuildTowerId: string | null;

  setGold: (gold: number) => void;
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  setLives: (lives: number) => void;
  loseLife: () => void;
  nextWave: () => void;
  addScore: (amount: number) => void;
  setRunning: (running: boolean) => void;
  setPaused: (paused: boolean) => void;
  placeTower: (tower: PlacedTower) => void;
  removeTower: (instanceId: string) => void;
  selectTower: (instanceId: string | null) => void;
  toggleBuildTower: (definitionId: string) => void;
  clearBuildTower: () => void;
  reset: () => void;
}

const initialState = {
  gold: 150,
  lives: 20,
  wave: 0,
  score: 0,
  isRunning: false,
  isPaused: false,
  placedTowers: [] as PlacedTower[],
  selectedTowerInstanceId: null as string | null,
  selectedBuildTowerId: null as string | null,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  setGold: (gold) => set({ gold }),
  addGold: (amount) => set((s) => ({ gold: s.gold + amount })),
  spendGold: (amount) => {
    const { gold } = get();
    if (gold < amount) return false;
    set({ gold: gold - amount });
    return true;
  },

  setLives: (lives) => set({ lives }),
  loseLife: () => set((s) => ({ lives: Math.max(0, s.lives - 1) })),

  nextWave: () => set((s) => ({ wave: s.wave + 1 })),
  addScore: (amount) => set((s) => ({ score: s.score + amount })),

  setRunning: (isRunning) => set({ isRunning }),
  setPaused: (isPaused) => set({ isPaused }),

  placeTower: (tower) => set((s) => ({ placedTowers: [...s.placedTowers, tower] })),
  removeTower: (instanceId) =>
    set((s) => ({ placedTowers: s.placedTowers.filter((t) => t.instanceId !== instanceId) })),
  selectTower: (selectedTowerInstanceId) => set({ selectedTowerInstanceId }),

  toggleBuildTower: (definitionId) =>
    set((s) => {
      if (s.selectedBuildTowerId === definitionId) return { selectedBuildTowerId: null };
      const def = TOWER_DEFINITIONS.find((d) => d.id === definitionId);
      if (!def || s.gold < def.cost) return {};
      return { selectedBuildTowerId: definitionId };
    }),
  clearBuildTower: () => set({ selectedBuildTowerId: null }),

  reset: () => set(initialState),
}));
