import { useGameStore } from '../../store/gameStore';

export function HUD() {
  const { gold, lives, wave, mapNumber, score, isPaused, setPaused, waveActive, startWave } = useGameStore();

  return (
    <div style={{
      flex: '0 0 auto',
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
      <span>Map {mapNumber}</span>
      <span>Wave {wave}</span>
      <span>Gold: {gold}</span>
      <span>Lives: {lives}</span>
      <span>Score: {score}</span>
      {!waveActive && (
        <button
          style={{ pointerEvents: 'all', cursor: isPaused ? 'default' : 'pointer', fontFamily: 'monospace' }}
          disabled={isPaused}
          onClick={() => startWave()}
        >
          Start wave {wave + 1}
        </button>
      )}
      <button
        style={{ pointerEvents: 'all', cursor: 'pointer', fontFamily: 'monospace' }}
        onClick={() => setPaused(!isPaused)}
      >
        {isPaused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}
