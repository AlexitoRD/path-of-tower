import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '../../src/store/gameStore';
import { HUD } from '../../src/ui/components/HUD';

describe('HUD with the game store', () => {
  beforeEach(() => useGameStore.getState().reset());
  afterEach(cleanup);

  it('shows changes the game makes to the store', () => {
    render(<HUD />);
    act(() => {
      useGameStore.getState().addGold(25);
      useGameStore.getState().loseLife();
      useGameStore.getState().nextWave();
    });
    expect(screen.getByText('Gold: 175')).toBeTruthy();
    expect(screen.getByText('Lives: 19')).toBeTruthy();
    expect(screen.getByText('Wave 1')).toBeTruthy();
  });

  it('shows the current map from the store', () => {
    render(<HUD />);
    expect(screen.getByText('Map 1')).toBeTruthy();
    act(() => useGameStore.getState().setMapNumber(7));
    expect(screen.getByText('Map 7')).toBeTruthy();
  });

  it('pauses and resumes the game from the button', () => {
    render(<HUD />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(useGameStore.getState().isPaused).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    expect(useGameStore.getState().isPaused).toBe(false);
  });
});
