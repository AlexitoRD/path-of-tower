import { beforeEach, describe, expect, it } from 'vitest';
import type { PlacedTower } from '../types';
import { useGameStore } from './gameStore';

const state = () => useGameStore.getState();

const tower = (instanceId: string): PlacedTower => ({
  instanceId,
  definitionId: 'archer',
  tileX: 1,
  tileY: 2,
  level: 1,
  appliedModifiers: [],
});

describe('gameStore', () => {
  beforeEach(() => state().reset());

  it('deducts gold when the player can afford the cost', () => {
    state().setGold(100);
    expect(state().spendGold(60)).toBe(true);
    expect(state().gold).toBe(40);
  });

  it('allows spending the exact balance', () => {
    state().setGold(50);
    expect(state().spendGold(50)).toBe(true);
    expect(state().gold).toBe(0);
  });

  it('refuses to overspend and leaves gold unchanged', () => {
    state().setGold(50);
    expect(state().spendGold(51)).toBe(false);
    expect(state().gold).toBe(50);
  });

  it('never drops lives below zero', () => {
    state().setLives(1);
    state().loseLife();
    state().loseLife();
    expect(state().lives).toBe(0);
  });

  it('removes only the requested tower', () => {
    state().placeTower(tower('a'));
    state().placeTower(tower('b'));
    state().removeTower('a');
    expect(state().placedTowers.map((t) => t.instanceId)).toEqual(['b']);
  });

  it('reset restores a fresh game', () => {
    state().addGold(500);
    state().nextWave();
    state().placeTower(tower('a'));
    state().reset();
    expect(state()).toMatchObject({ gold: 150, lives: 20, wave: 0, placedTowers: [] });
  });
});
