import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Register asset loads here once the files exist. Loading a missing file
    // makes Phaser throw while parsing it, which fails the game-loads test.
  }

  create() {
    this.scene.start('GameScene');
  }
}
