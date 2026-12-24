# Path of Tower

Web-based tower defense game with deep tower customization. Visually simple, top-down pixel art. Maps are open terrain with a road running through them, not a tile grid.

## Stack

- **Phaser 4** — game engine (canvas, loop, maps, entities)
- **React** — overlay UI (HUD, tower panel, upgrade screens)
- **Zustand** (`src/store/gameStore.ts`) — shared state between Phaser and React
- **TypeScript** — strict typing throughout
- **Vite 5** — build and dev server

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview production build
npm run lint     # ESLint
npm test         # unit and integration tests (Vitest)
npm run test:e2e # browser test against the production build (run build first, needs Node 20+)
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
    config/       # Static data: tower, enemy, map and wave definitions
  ui/
    components/   # React overlay components (HUD, TowerPanel, TowerInspector)
  assets/
    sprites/      # 32x32 pixel art PNGs
    maps/         # Optional map background art
```

## Map model

- **No tiles or grid.** Maps are continuous 2D space. Positions, distances, tower range and road width are in map pixels, and speeds are in map pixels per second. Never snap positions to a grid or store tile coordinates.
- **A map is its geography:** a road, defined as a centerline and a width, running from an entrance on the left edge to an exit on the right edge, with open land around it.
- **Large obstacles block towers; small decoration does not.** Each map has trees and rocks, each a circle in map pixels, and a tower's footprint may not overlap one. Small decoration (tufts, pebbles, bones and so on) is only drawn and never affects placement. Scenery is generated in `src/game/systems/scenery.ts` from a fixed seed per map, and the drawing and the buildable rule use the same data.
- **Enemies follow the road** along its centerline from entrance to exit.
- **Towers can go anywhere off the road.** A tower is placed at the exact point the player chooses, as long as its whole footprint is on the map, clear of the road and clear of other towers.
- **Maps are data.** Add them in `src/game/config/maps.ts`. The drawn road and the placement rules must use the same road data, so what the player sees is what the rules allow.

## Key architecture rules

- **Phaser owns the canvas.** Never put game objects in React.
- **React owns all UI panels.** Never use Phaser's built-in text/buttons for persistent UI.
- **Zustand is the bridge.** Phaser reads/writes game state via `useGameStore.getState()` (outside React). React components subscribe normally with `useGameStore()`.
- **Tower definitions are data, not code.** Add towers in `src/game/config/towers.ts`. Modifiers are composable stat transforms.
- **Game rules live outside Phaser.** Damage, targeting, waves, economy and pathing are plain TypeScript in `src/game/systems/` with no Phaser import. Scenes and entities call them and draw the result.

## Testing

- **Unit tests** sit next to the code as `*.test.ts`. Cover the rules in `systems/`, store actions and modifiers, including edge cases such as exact costs, range limits and zero lives.
- **Integration tests** live in `tests/integration/` and combine real modules, such as a React component with the real store, or several systems over a full wave. Avoid mocking our own code.
- **Browser tests** live in `tests/e2e/`. Keep them few: the game loads, and critical flows only.
- Test behavior, not implementation details. Pass in time and randomness so tests are repeatable.
- Bug fixes need a test that fails without the fix.

## Adding a tower

1. Add a `TowerDefinition` to `src/game/config/towers.ts`
2. Add its sprite to `src/assets/sprites/`
3. Register the sprite load in `BootScene.ts`

## Adding a modifier

Modifiers are functions `(stats: TowerStats) => TowerStats`. Define them in `src/game/config/modifiers.ts` (create if needed).

## GitHub automation

Adding the `agent` label to an issue starts `.github/workflows/agent-loop.yml`. Each round (`agent-round.yml`) implements the issue on `agent/issue-<number>`, runs lint, tests and build, then has a read-only agent review the PR. Failures feed the next round, up to three.

- Passed: the PR gets `ready-to-merge`. A person merges it, which closes the issue.
- Not passed or errored: the issue gets `needs-human`. Comment with guidance and add `agent` again to retry.
