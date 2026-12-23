# Path of Tower

Web-based tower defense game with deep tower customization. Visually simple pixel art (32x32 tiles, top-down).

## Stack

- **Phaser 3** — game engine (canvas, loop, tilemaps, entities)
- **React** — overlay UI (HUD, tower panel, upgrade screens)
- **Zustand** (`src/store/gameStore.ts`) — shared state between Phaser and React
- **TypeScript** — strict typing throughout
- **Vite 5** — build and dev server

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview production build
```

## Project structure

```
src/
  types/          # Shared TypeScript interfaces (TowerDefinition, EnemyDefinition, etc.)
  store/          # Zustand stores (gameStore.ts)
  game/
    PhaserGame.ts # Creates and configures the Phaser.Game instance
    scenes/       # Phaser scenes (BootScene, GameScene)
    entities/     # Tower, Enemy, Projectile Phaser GameObjects
    systems/      # WaveManager, PathFinder, etc.
    config/       # Static data: tower definitions, enemy definitions, wave configs
  ui/
    components/   # React overlay components (HUD, TowerPanel, TowerInspector)
  assets/
    sprites/      # 32x32 pixel art PNGs
    tilemaps/     # Tiled JSON maps + tilesets
```

## Key architecture rules

- **Phaser owns the canvas.** Never put game objects in React.
- **React owns all UI panels.** Never use Phaser's built-in text/buttons for persistent UI.
- **Zustand is the bridge.** Phaser reads/writes game state via `useGameStore.getState()` (outside React). React components subscribe normally with `useGameStore()`.
- **Tower definitions are data, not code.** Add towers in `src/game/config/towers.ts`. Modifiers are composable stat transforms.

## Adding a tower

1. Add a `TowerDefinition` to `src/game/config/towers.ts`
2. Add its sprite to `src/assets/sprites/`
3. Register the sprite load in `BootScene.ts`

## Adding a modifier

Modifiers are functions `(stats: TowerStats) => TowerStats`. Define them in `src/game/config/modifiers.ts` (create if needed).

## GitHub automation

Issues labeled `agent` are automatically picked up by the Claude agent workflow (`.github/workflows/claude-agent.yml`). The agent reads the issue, implements it, and opens a PR. Use the Feature or Bug issue templates — structured descriptions produce better results.
