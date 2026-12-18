declare const Phaser: any;

import { Player } from '../player/Player';
import { EchoSystem } from '../echo/EchoSystem';
import { EchoGhost } from '../echo/EchoGhost';
import { PressurePlate } from '../puzzles/PressurePlate';
import { Door } from '../puzzles/Door';

export class GameScene extends Phaser.Scene {
  private player!: any;
  private walls!: any;
  private echoSystem!: EchoSystem;
  private echoGhost!: EchoGhost;
  private plates: PressurePlate[] = [];
  private doors: Door[] = [];
  private echoKey!: any;
  private statusText!: any;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    this.createPlaceholderAssets();
  }

  create(): void {
    this.createEnvironment();
    this.player = new Player(this, 400, 300);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, 1600, 1200);
    this.cameras.main.setZoom(1.5);

    this.physics.add.collider(this.player, this.walls);

    // Echo system
    this.echoSystem = new EchoSystem();
    this.echoGhost = new EchoGhost(this, 400, 300);
    this.echoGhost.setVisible(false);

    // Echo activation key (Q)
    this.echoKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);

    // Create a simple puzzle: pressure plate + door
    this.createPuzzle();

    // Status text
    this.statusText = this.add.text(16, 16, 'ECHOBOUND\nWASD: Move | Q: Echo', {
      fontSize: '14px',
      color: '#88ffff',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(100);

    this.add.text(16, 70, 'Walk around, then press Q\nto leave an Echo.', {
      fontSize: '12px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(100);
  }

  update(time: number): void {
    this.player.update();

    // Record player movement
    this.echoSystem.update(time, this.player.x, this.player.y, this.player.direction);

    // Update ghost playback
    if (this.echoGhost.isActive()) {
      this.echoGhost.update(time);
    }

    // Check pressure plates
    this.plates.forEach(plate => plate.checkOverlap(this.player, this.echoGhost));

    // Activate echo on Q press
    if (Phaser.Input.Keyboard.JustDown(this.echoKey)) {
      if (this.echoSystem.hasRecording() && !this.echoGhost.isActive()) {
        const frames = this.echoSystem.getBuffer();
        this.echoGhost.play(frames, () => {
          this.statusText.setText('ECHOBOUND\nWASD: Move | Q: Echo\nEcho finished.');
        });
        this.statusText.setText('ECHOBOUND\nWASD: Move | Q: Echo\nEcho playing...');
      }
    }
  }

  private createPlaceholderAssets(): void {
    // Player
    const playerGraphics = this.make.graphics({ x: 0, y: 0 });
    playerGraphics.fillStyle(0x00ffff);
    playerGraphics.fillRect(4, 2, 8, 12);
    playerGraphics.fillStyle(0xffffff);
    playerGraphics.fillRect(5, 4, 2, 2);
    playerGraphics.fillRect(9, 4, 2, 2);
    playerGraphics.generateTexture('player', 16, 16);
    playerGraphics.destroy();

    // Floor
    const floorGraphics = this.make.graphics({ x: 0, y: 0 });
    floorGraphics.fillStyle(0x1a1a3a);
    floorGraphics.fillRect(0, 0, 32, 32);
    floorGraphics.fillStyle(0x222244);
    floorGraphics.fillRect(0, 0, 32, 2);
    floorGraphics.fillRect(0, 0, 2, 32);
    floorGraphics.generateTexture('floor', 32, 32);
    floorGraphics.destroy();

    // Wall
    const wallGraphics = this.make.graphics({ x: 0, y: 0 });
    wallGraphics.fillStyle(0x0d0d20);
    wallGraphics.fillRect(0, 0, 32, 32);
    wallGraphics.fillStyle(0x2a2a4a);
    wallGraphics.fillRect(2, 2, 28, 28);
    wallGraphics.generateTexture('wall', 32, 32);
    wallGraphics.destroy();

    // Pressure plate
    const plateGraphics = this.make.graphics({ x: 0, y: 0 });
    plateGraphics.fillStyle(0x444466);
    plateGraphics.fillRect(0, 0, 32, 32);
    plateGraphics.fillStyle(0x666688);
    plateGraphics.fillCircle(16, 16, 10);
    plateGraphics.generateTexture('plate', 32, 32);
    plateGraphics.destroy();

    // Door
    const doorGraphics = this.make.graphics({ x: 0, y: 0 });
    doorGraphics.fillStyle(0x884422);
    doorGraphics.fillRect(0, 0, 32, 32);
    doorGraphics.fillStyle(0xaa6633);
    doorGraphics.fillRect(4, 4, 24, 24);
    doorGraphics.generateTexture('door', 32, 32);
    doorGraphics.destroy();
  }

  private createEnvironment(): void {
    this.walls = this.physics.add.staticGroup();

    const tileSize = 32;
    const roomWidth = 50;
    const roomHeight = 37;

    for (let x = 0; x < roomWidth; x++) {
      for (let y = 0; y < roomHeight; y++) {
        this.add.image(x * tileSize + 16, y * tileSize + 16, 'floor');
      }
    }

    for (let x = 0; x < roomWidth; x++) {
      this.walls.create(x * tileSize + 16, 16, 'wall');
      this.walls.create(x * tileSize + 16, (roomHeight - 1) * tileSize + 16, 'wall');
    }
    for (let y = 1; y < roomHeight - 1; y++) {
      this.walls.create(16, y * tileSize + 16, 'wall');
      this.walls.create((roomWidth - 1) * tileSize + 16, y * tileSize + 16, 'wall');
    }

    const obstacles = [
      { x: 10, y: 10 }, { x: 11, y: 10 },
      { x: 25, y: 15 }, { x: 25, y: 16 },
      { x: 15, y: 25 }, { x: 16, y: 25 }, { x: 17, y: 25 },
      { x: 35, y: 8 },
      { x: 8, y: 20 }, { x: 8, y: 21 }
    ];

    obstacles.forEach(obs => {
      this.walls.create(obs.x * tileSize + 16, obs.y * tileSize + 16, 'wall');
    });
  }

  private createPuzzle(): void {
    const tileSize = 32;

    // Door blocking a path
    const door = new Door(this, 20 * tileSize + 16, 18 * tileSize + 16);
    this.doors.push(door);
    this.physics.add.collider(this.player, door);

    // Pressure plate that opens the door
    const plate = new PressurePlate(this, 12 * tileSize + 16, 18 * tileSize + 16);
    plate.linkDoor(door);
    this.plates.push(plate);
  }
}