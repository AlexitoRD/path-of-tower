import { useGameStore } from '../../store/gameStore';

export function HUD() {
  const { gold, lives, wave, score, isPaused, setPaused } = useGameStore();

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '8px 16px',
      background: 'rgba(0,0,0,0.7)',
      color: '#fff',
      fontFamily: 'monospace',
      fontSize: '14px',
      pointerEvents: 'none',
      userSelect: 'none',
    }}>
      <span>Wave {wave}</span>
      <span>Gold: {gold}</span>
      <span>Lives: {lives}</span>
      <span>Score: {score}</span>
      <button
        style={{ pointerEvents: 'all', cursor: 'pointer', fontFamily: 'monospace' }}
        onClick={() => setPaused(!isPaused)}
      >
        {isPaused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}
