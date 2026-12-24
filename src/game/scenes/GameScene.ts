import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { mapFromSearch } from '../systems/mapSelect';
import { getRoadPath, positionAt } from '../systems/road';
import { createEnemyField, startWave, stepEnemies, type EnemyField } from '../systems/enemies';
import type { MapDefinition } from '../../types';

const LAND_COLOR = 0x4a7c59;
const ROAD_COLOR = 0xc9a66b;
const ENTRANCE_COLOR = 0x3b82f6;
const EXIT_COLOR = 0xdc2626;
const ENEMY_COLOR = 0x7c1d6f;
const ENEMY_RADIUS = 8;

export class GameScene extends Phaser.Scene {
  private map!: MapDefinition;
  private field: EnemyField = createEnemyField();
  private enemyGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.map = mapFromSearch(window.location.search);
    this.field = createEnemyField();
    this.drawMap();
    this.enemyGraphics = this.add.graphics();
    this.setupInput();
    const store = useGameStore.getState();
    store.setMapNumber(this.map.number);
    store.setRunning(true);
  }

  private drawMap() {
    const { width, height, roadWidth } = this.map;
    const path = getRoadPath(this.map);
    const g = this.add.graphics();
    g.fillStyle(LAND_COLOR);
    g.fillRect(0, 0, width, height);

    // Round brush stamped along the same sampled centerline the rules use.
    g.fillStyle(ROAD_COLOR);
    const step = 3;
    for (let d = 0; d <= path.length; d += step) {
      const p = positionAt(path, d);
      g.fillCircle(p.x, p.y, roadWidth / 2);
    }
    const end = positionAt(path, path.length);
    g.fillCircle(end.x, end.y, roadWidth / 2);

    // Entrance and exit marks sit on the map edges, across the road.
    const start = positionAt(path, 0);
    g.fillStyle(ENTRANCE_COLOR);
    g.fillRect(0, start.y - roadWidth / 2, 8, roadWidth);
    g.fillStyle(EXIT_COLOR);
    g.fillRect(width - 8, end.y - roadWidth / 2, 8, roadWidth);
  }

  private setupInput() {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.events.emit('mapClicked', { x: pointer.worldX, y: pointer.worldY });
    });
  }

  update(_time: number, delta: number) {
    const { isPaused, waveActive, wave, endWave } = useGameStore.getState();
    const path = getRoadPath(this.map);
    if (waveActive && !this.field.active) this.field = startWave(this.field, wave);
    this.field = stepEnemies(this.field, delta / 1000, path.length, isPaused);
    if (waveActive && !this.field.active) endWave();

    this.enemyGraphics.clear();
    this.enemyGraphics.fillStyle(ENEMY_COLOR);
    for (const e of this.field.enemies) {
      const p = positionAt(path, e.distance);
      this.enemyGraphics.fillCircle(p.x, p.y, ENEMY_RADIUS);
    }
  }
}
