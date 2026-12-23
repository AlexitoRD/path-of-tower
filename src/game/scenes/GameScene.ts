import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.setupMap();
    this.setupInput();
    useGameStore.getState().setRunning(true);
  }

  private setupMap() {
    // Placeholder until tilemap assets exist — renders a colored grid
    const tileSize = 32;
    const cols = 20;
    const rows = 15;

    const graphics = this.add.graphics();

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const color = (row + col) % 2 === 0 ? 0x4a7c59 : 0x3d6b4a;
        graphics.fillStyle(color);
        graphics.fillRect(col * tileSize, row * tileSize, tileSize - 1, tileSize - 1);
      }
    }
  }

  private setupInput() {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const tileX = Math.floor(pointer.worldX / 32);
      const tileY = Math.floor(pointer.worldY / 32);
      this.events.emit('tileClicked', { tileX, tileY });
    });
  }

  update() {
    const { isPaused } = useGameStore.getState();
    if (isPaused) return;
  }
}
