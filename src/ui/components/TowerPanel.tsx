import { useGameStore } from '../../store/gameStore';
import { TOWER_DEFINITIONS } from '../../game/config/towers';

const RARITY_COLORS: Record<string, string> = {
  common: '#aaaaaa',
  uncommon: '#4fc84f',
  rare: '#4f9fff',
  epic: '#a855f7',
  legendary: '#f97316',
};

export function TowerPanel() {
  const { gold } = useGameStore();

  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      display: 'flex',
      gap: '8px',
      padding: '8px 16px',
      background: 'rgba(0,0,0,0.8)',
      overflowX: 'auto',
    }}>
      {TOWER_DEFINITIONS.map((def) => (
        <div
          key={def.id}
          style={{
            border: `2px solid ${RARITY_COLORS[def.rarity]}`,
            borderRadius: '4px',
            padding: '8px',
            color: '#fff',
            fontFamily: 'monospace',
            fontSize: '12px',
            minWidth: '90px',
            cursor: gold >= def.cost ? 'pointer' : 'not-allowed',
            opacity: gold >= def.cost ? 1 : 0.5,
            background: 'rgba(255,255,255,0.05)',
          }}
        >
          <div style={{ color: RARITY_COLORS[def.rarity], fontWeight: 'bold' }}>{def.name}</div>
          <div style={{ fontSize: '10px', marginTop: '4px' }}>
            <div>DMG {def.baseStats.damage}</div>
            <div>SPD {def.baseStats.attackSpeed}/s</div>
            <div>RNG {def.baseStats.range}</div>
            <div>Slots {def.modifierSlots}</div>
          </div>
          <div style={{ marginTop: '4px', color: '#ffd700' }}>{def.cost}g</div>
        </div>
      ))}
    </div>
  );
}
