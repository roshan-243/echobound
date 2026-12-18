declare const Phaser: any;

import { Player } from '../player/Player';
import { EchoSystem } from '../echo/EchoSystem';
import { EchoGhost } from '../echo/EchoGhost';
import { PressurePlate } from '../puzzles/PressurePlate';
import { Door } from '../puzzles/Door';
import { WorldGenerator, WorldData } from '../world/WorldGenerator';

export class GameScene extends Phaser.Scene {
  private player!: any;
  private walls!: any;
  private echoSystem!: EchoSystem;
  private echoGhost!: EchoGhost;
  private plates: PressurePlate[] = [];
  private doors: Door[] = [];
  private echoKey!: any;
  private statusText!: any;
  private worldData!: WorldData;
  private seedText!: any;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    this.createPlaceholderAssets();
  }

  create(): void {
    // Generate procedural world
    const urlParams = new URLSearchParams(window.location.search);
    const seedParam = urlParams.get('seed');
    const seed = seedParam ? parseInt(seedParam, 10) : undefined;

    const generator = new WorldGenerator(seed);
    this.worldData = generator.generate(7);

    this.createEnvironment();

    // Spawn player in start room
    const start = this.worldData.startRoom;
    const spawnX = (start.x + start.width / 2) * this.worldData.tileSize;
    const spawnY = (start.y + start.height / 2) * this.worldData.tileSize;
    this.player = new Player(this, spawnX, spawnY);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, this.worldData.width, this.worldData.height);
    this.cameras.main.setZoom(1.2);

    this.physics.add.collider(this.player, this.walls);

    // Echo system
    this.echoSystem = new EchoSystem();
    this.echoGhost = new EchoGhost(this, spawnX, spawnY);
    this.echoGhost.setVisible(false);

    this.echoKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);

    // Place puzzles in puzzle rooms
    this.placePuzzles();

    // UI
    this.statusText = this.add.text(16, 16, 'ECHOBOUND V0.3\nWASD: Move | Q: Echo', {
      fontSize: '14px',
      color: '#88ffff',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(100);

    this.seedText = this.add.text(16, 70, `Seed: ${this.worldData.seed}`, {
      fontSize: '12px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(100);

    this.add.text(16, 100, 'Procedural world.\nAdd ?seed=123 to URL.', {
      fontSize: '11px',
      color: '#888888',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(100);
  }

  update(time: number): void {
    this.player.update();
    this.echoSystem.update(time, this.player.x, this.player.y, this.player.direction);

    if (this.echoGhost.isActive()) {
      this.echoGhost.update(time);
    }

    this.plates.forEach(plate => plate.checkOverlap(this.player, this.echoGhost));

    if (Phaser.Input.Keyboard.JustDown(this.echoKey)) {
      if (this.echoSystem.hasRecording() && !this.echoGhost.isActive()) {
        const frames = this.echoSystem.getBuffer();
        this.echoGhost.play(frames, () => {
          this.statusText.setText('ECHOBOUND V0.3\nWASD: Move | Q: Echo\nEcho finished.');
        });
        this.statusText.setText('ECHOBOUND V0.3\nWASD: Move | Q: Echo\nEcho playing...');
      }
    }
  }

  private createPlaceholderAssets(): void {
    const playerGraphics = this.make.graphics({ x: 0, y: 0 });
    playerGraphics.fillStyle(0x00ffff);
    playerGraphics.fillRect(4, 2, 8, 12);
    playerGraphics.fillStyle(0xffffff);
    playerGraphics.fillRect(5, 4, 2, 2);
    playerGraphics.fillRect(9, 4, 2, 2);
    playerGraphics.generateTexture('player', 16, 16);
    playerGraphics.destroy();

    const floorGraphics = this.make.graphics({ x: 0, y: 0 });
    floorGraphics.fillStyle(0x1a1a3a);
    floorGraphics.fillRect(0, 0, 32, 32);
    floorGraphics.fillStyle(0x222244);
    floorGraphics.fillRect(0, 0, 32, 2);
    floorGraphics.fillRect(0, 0, 2, 32);
    floorGraphics.generateTexture('floor', 32, 32);
    floorGraphics.destroy();

    const wallGraphics = this.make.graphics({ x: 0, y: 0 });
    wallGraphics.fillStyle(0x0d0d20);
    wallGraphics.fillRect(0, 0, 32, 32);
    wallGraphics.fillStyle(0x2a2a4a);
    wallGraphics.fillRect(2, 2, 28, 28);
    wallGraphics.generateTexture('wall', 32, 32);
    wallGraphics.destroy();

    const plateGraphics = this.make.graphics({ x: 0, y: 0 });
    plateGraphics.fillStyle(0x444466);
    plateGraphics.fillRect(0, 0, 32, 32);
    plateGraphics.fillStyle(0x666688);
    plateGraphics.fillCircle(16, 16, 10);
    plateGraphics.generateTexture('plate', 32, 32);
    plateGraphics.destroy();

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
    const ts = this.worldData.tileSize;
    const worldW = Math.ceil(this.worldData.width / ts);
    const worldH = Math.ceil(this.worldData.height / ts);

    // Fill floor
    for (let x = 0; x < worldW; x++) {
      for (let y = 0; y < worldH; y++) {
        this.add.image(x * ts + 16, y * ts + 16, 'floor');
      }
    }

    // Build walls around each room and corridors
    const occupied = new Set<string>();
    this.worldData.rooms.forEach(room => {
      for (let rx = room.x; rx < room.x + room.width; rx++) {
        for (let ry = room.y; ry < room.y + room.height; ry++) {
          occupied.add(`${rx},${ry}`);
        }
      }
    });

    // Outer bounds and non-room tiles as walls
    for (let x = 0; x < worldW; x++) {
      for (let y = 0; y < worldH; y++) {
        if (!occupied.has(`${x},${y}`)) {
          this.walls.create(x * ts + 16, y * ts + 16, 'wall');
        }
      }
    }

    // Room border walls with doorways for connections
    this.worldData.rooms.forEach(room => {
      const doorway = new Set<string>();
      room.connections.forEach(connId => {
        const other = this.worldData.rooms[connId];
        // Simple midpoint doorway
        const mx = Math.floor((room.x + other.x) / 2);
        const my = Math.floor((room.y + other.y) / 2);
        doorway.add(`${mx},${my}`);
      });

      // Top and bottom walls
      for (let rx = room.x; rx < room.x + room.width; rx++) {
        if (!doorway.has(`${rx},${room.y}`)) {
          this.walls.create(rx * ts + 16, room.y * ts + 16, 'wall');
        }
        if (!doorway.has(`${rx},${room.y + room.height - 1}`)) {
          this.walls.create(rx * ts + 16, (room.y + room.height - 1) * ts + 16, 'wall');
        }
      }
      // Side walls
      for (let ry = room.y; ry < room.y + room.height; ry++) {
        if (!doorway.has(`${room.x},${ry}`)) {
          this.walls.create(room.x * ts + 16, ry * ts + 16, 'wall');
        }
        if (!doorway.has(`${room.x + room.width - 1},${ry}`)) {
          this.walls.create((room.x + room.width - 1) * ts + 16, ry * ts + 16, 'wall');
        }
      }
    });
  }

  private placePuzzles(): void {
    const ts = this.worldData.tileSize;
    this.worldData.rooms.forEach(room => {
      if (room.type === 'puzzle') {
        const doorX = (room.x + room.width - 2) * ts + 16;
        const doorY = (room.y + Math.floor(room.height / 2)) * ts + 16;
        const door = new Door(this, doorX, doorY);
        this.doors.push(door);
        this.physics.add.collider(this.player, door);

        const plateX = (room.x + 2) * ts + 16;
        const plateY = (room.y + Math.floor(room.height / 2)) * ts + 16;
        const plate = new PressurePlate(this, plateX, plateY);
        plate.linkDoor(door);
        this.plates.push(plate);
      }
    });
  }
}