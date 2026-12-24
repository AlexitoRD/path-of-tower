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

  it('starts waves from the button: hides during a wave, returns after, disabled while paused', () => {
    render(<HUD />);
    expect(screen.getByText('Wave 0')).toBeTruthy();
    const start = screen.getByRole('button', { name: 'Start wave 1' });
    fireEvent.click(start);
    fireEvent.click(start); // double click
    expect(useGameStore.getState().wave).toBe(1);
    expect(screen.getByText('Wave 1')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Start wave/ })).toBeNull();

    act(() => useGameStore.getState().endWave());
    const next = screen.getByRole('button', { name: 'Start wave 2' }) as HTMLButtonElement;
    expect(next.disabled).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect((screen.getByRole('button', { name: 'Start wave 2' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Start wave 2' }));
    expect(useGameStore.getState().wave).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start wave 2' }));
    expect(screen.getByText('Wave 2')).toBeTruthy();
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
