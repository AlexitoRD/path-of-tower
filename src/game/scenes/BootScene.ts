import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Placeholder assets until real pixel art is created
    this.load.image('tiles', '/assets/tilemaps/tiles.png');
    this.load.tilemapTiledJSON('map1', '/assets/tilemaps/map1.json');

    // Tower sprites
    this.load.image('tower_archer', '/assets/sprites/tower_archer.png');
    this.load.image('tower_mage', '/assets/sprites/tower_mage.png');
    this.load.image('tower_cannon', '/assets/sprites/tower_cannon.png');

    // Enemy sprites
    this.load.image('enemy_basic', '/assets/sprites/enemy_basic.png');
  }

  create() {
    this.scene.start('GameScene');
  }
}
