import { useEffect, useRef } from 'react';
import { createPhaserGame } from './game/PhaserGame';
import { HUD } from './ui/components/HUD';
import { TowerPanel } from './ui/components/TowerPanel';
import { useGameStore } from './store/gameStore';
import type Phaser from 'phaser';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const isRunning = useGameStore((s) => s.isRunning);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;
    gameRef.current = createPhaserGame(containerRef.current);
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div data-game-running={isRunning} style={{ position: 'relative', width: '100vw', height: '100vh', background: '#1a1a2e', overflow: 'hidden' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <HUD />
      <TowerPanel />
    </div>
  );
}
