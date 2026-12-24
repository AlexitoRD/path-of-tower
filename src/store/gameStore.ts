import { create } from 'zustand';
import type { PlacedTower } from '../types';

interface GameState {
  gold: number;
  lives: number;
  wave: number;
  mapNumber: number;
  score: number;
  isRunning: boolean;
  waveActive: boolean;
  isPaused: boolean;
  placedTowers: PlacedTower[];
  selectedTowerInstanceId: string | null;

  setGold: (gold: number) => void;
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  setLives: (lives: number) => void;
  loseLife: () => void;
  setMapNumber: (mapNumber: number) => void;
  nextWave: () => void;
  /** Starts the next wave. Returns false (and does nothing) during a wave or while paused. */
  startWave: () => boolean;
  endWave: () => void;
  addScore: (amount: number) => void;
  setRunning: (running: boolean) => void;
  setPaused: (paused: boolean) => void;
  placeTower: (tower: PlacedTower) => void;
  removeTower: (instanceId: string) => void;
  selectTower: (instanceId: string | null) => void;
  reset: () => void;
}

const initialState = {
  gold: 150,
  lives: 20,
  wave: 0,
  mapNumber: 1,
  score: 0,
  isRunning: false,
  waveActive: false,
  isPaused: false,
  placedTowers: [] as PlacedTower[],
  selectedTowerInstanceId: null as string | null,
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

  setMapNumber: (mapNumber) => set({ mapNumber }),
  nextWave: () => set((s) => ({ wave: s.wave + 1 })),
  startWave: () => {
    const { waveActive, isPaused } = get();
    if (waveActive || isPaused) return false;
    set((s) => ({ wave: s.wave + 1, waveActive: true }));
    return true;
  },
  endWave: () => set({ waveActive: false }),
  addScore: (amount) => set((s) => ({ score: s.score + amount })),

  setRunning: (isRunning) => set({ isRunning }),
  setPaused: (isPaused) => set({ isPaused }),

  placeTower: (tower) => set((s) => ({ placedTowers: [...s.placedTowers, tower] })),
  removeTower: (instanceId) =>
    set((s) => ({ placedTowers: s.placedTowers.filter((t) => t.instanceId !== instanceId) })),
  selectTower: (selectedTowerInstanceId) => set({ selectedTowerInstanceId }),

  reset: () => set(initialState),
}));
