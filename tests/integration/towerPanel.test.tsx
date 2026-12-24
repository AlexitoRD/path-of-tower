import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '../../src/store/gameStore';
import { TowerPanel } from '../../src/ui/components/TowerPanel';

const card = (id: string) => screen.getByTestId(`tower-card-${id}`);

describe('TowerPanel selection', () => {
  beforeEach(() => useGameStore.getState().reset());
  afterEach(cleanup);

  it('selects, highlights, switches and deselects cards', () => {
    act(() => useGameStore.getState().setGold(500));
    render(<TowerPanel />);
    fireEvent.click(card('archer'));
    expect(card('archer').getAttribute('aria-pressed')).toBe('true');
    expect(useGameStore.getState().selectedBuildTowerId).toBe('archer');
    fireEvent.click(card('mage'));
    expect(card('archer').getAttribute('aria-pressed')).toBe('false');
    expect(card('mage').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(card('mage'));
    expect(useGameStore.getState().selectedBuildTowerId).toBeNull();
  });

  it('clears the selection with Escape', () => {
    render(<TowerPanel />);
    fireEvent.click(card('archer'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useGameStore.getState().selectedBuildTowerId).toBeNull();
    expect(card('archer').getAttribute('aria-pressed')).toBe('false');
  });

  it('does not select a card the player cannot afford', () => {
    act(() => useGameStore.getState().setGold(99));
    render(<TowerPanel />);
    fireEvent.click(card('mage'));
    expect(useGameStore.getState().selectedBuildTowerId).toBeNull();
  });
});
