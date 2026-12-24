import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { mapFromSearch } from '../systems/mapSelect';
import { getRoadPath, positionAt } from '../systems/road';
import { createEnemyField, startWave, stepEnemies, type EnemyField } from '../systems/enemies';
import type { MapDefinition } from '../../types';

import { drawScenery } from './drawScenery';
import { ENEMY_COLOR } from '../systems/themes';

const ENEMY_RADIUS = 8;
const SCENERY_DEPTH = 0;
const ENEMY_DEPTH = 10;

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
    this.enemyGraphics.setDepth(ENEMY_DEPTH);
    this.setupInput();
    const store = useGameStore.getState();
    store.setMapNumber(this.map.number);
    store.setRunning(true);
  }

  private drawMap() {
    const g = this.add.graphics();
    g.setDepth(SCENERY_DEPTH);
    drawScenery(g, this.map);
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
