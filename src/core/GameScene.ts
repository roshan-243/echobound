declare const Phaser: any;

import { Player } from '../player/Player';
import { EchoSystem } from '../echo/EchoSystem';
import { EchoGhost } from '../echo/EchoGhost';
import { PressurePlate } from '../puzzles/PressurePlate';
import { Door } from '../puzzles/Door';
import { WorldGenerator, WorldData } from '../world/WorldGenerator';
import { Inventory } from '../inventory/Inventory';
import { Collectible } from '../inventory/Collectible';
import { Enemy } from '../enemies/Enemy';
import { DialogueManager } from '../story/DialogueManager';
import { CHAPTER_1 } from '../story/DialogueData';
import { NPC } from '../story/NPC';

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
  private inventory!: Inventory;
  private collectibles: Collectible[] = [];
  private enemies: Enemy[] = [];
  private inventoryText!: any;
  private dialogueManager!: DialogueManager;
  private npcs: NPC[] = [];
  private interactKey!: any;
  private dialogueBox!: any;
  private dialogueText!: any;
  private choiceTexts: any[] = [];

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
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // Place puzzles in puzzle rooms
    this.placePuzzles();

    // Inventory and collectibles
    this.inventory = new Inventory();
    this.placeCollectibles();
    this.placeEnemies();
    this.placeNPCs();

    // Dialogue system
    this.dialogueManager = new DialogueManager();
    this.dialogueManager.setOnComplete(() => this.hideDialogue());

    // UI
    this.statusText = this.add.text(16, 16, 'ECHOBOUND\nWASD: Move | Q: Echo | Space: Dash | E: Talk', {
      fontSize: '12px',
      color: '#88ffff',
      fontFamily: 'monospace',
      backgroundColor: '#000000cc',
      padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(100);

    this.inventoryText = this.add.text(16, 70, 'Shards: 0', {
      fontSize: '12px',
      color: '#ffff88',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(100);

    this.add.text(16, 100, `Seed: ${this.worldData.seed}`, {
      fontSize: '11px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(100);

    // Dialogue box (hidden by default)
    this.dialogueBox = this.add.rectangle(400, 520, 760, 100, 0x000000, 0.85).setScrollFactor(0).setDepth(200).setVisible(false);
    this.dialogueText = this.add.text(30, 480, '', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
      wordWrap: { width: 740 }
    }).setScrollFactor(0).setDepth(201).setVisible(false);
  }

  update(time: number, delta: number): void {
    this.player.update(delta);
    this.echoSystem.update(time, this.player.x, this.player.y, this.player.direction);

    if (this.echoGhost.isActive()) {
      this.echoGhost.update(time);
    }

    this.plates.forEach(plate => plate.checkOverlap(this.player, this.echoGhost));

    // Update enemies
    this.enemies.forEach(enemy => enemy.update());

    // Player-enemy collision (simple knockback)
    this.enemies.forEach(enemy => {
      if (this.physics.overlap(this.player, enemy)) {
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        this.player.body.setVelocity(dx / len * 200, dy / len * 200);
      }
    });

    // Check collectibles
    this.collectibles.forEach(collectible => {
      if (this.physics.overlap(this.player, collectible)) {
        const type = collectible.collect();
        if (type) {
          this.inventory.add(type);
          this.inventoryText.setText(`Shards: ${this.inventory.get('shard')}`);
          this.cameras.main.flash(100, 136, 255, 255);
        }
      }
    });

    if (Phaser.Input.Keyboard.JustDown(this.echoKey) && !this.dialogueManager.isActive()) {
      if (this.echoSystem.hasRecording() && !this.echoGhost.isActive()) {
        const frames = this.echoSystem.getBuffer();
        this.echoGhost.play(frames, () => {
          this.statusText.setText('ECHOBOUND\nWASD: Move | Q: Echo | Space: Dash | E: Talk');
        });
        this.statusText.setText('ECHOBOUND\nEcho playing...');
      }
    }

    // Interaction with NPCs
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      if (this.dialogueManager.isActive()) {
        const advanced = this.dialogueManager.advance();
        if (advanced) this.showCurrentLine();
      } else {
        this.tryInteract();
      }
    }
  }

  private tryInteract(): void {
    const nearby = this.npcs.find(npc => {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
      return dist < 48;
    });
    if (nearby) {
      const key = nearby.interact();
      if (key && CHAPTER_1[key]) {
        this.dialogueManager.start(CHAPTER_1[key]);
        this.showCurrentLine();
      }
    }
  }

  private showCurrentLine(): void {
    const line = this.dialogueManager.getCurrentLine();
    if (!line) {
      this.hideDialogue();
      return;
    }
    this.dialogueBox.setVisible(true);
    this.dialogueText.setVisible(true);
    this.dialogueText.setText(`${line.speaker}: ${line.text}`);
    this.choiceTexts.forEach(t => t.destroy());
    this.choiceTexts = [];
  }

  private hideDialogue(): void {
    this.dialogueBox.setVisible(false);
    this.dialogueText.setVisible(false);
    this.choiceTexts.forEach(t => t.destroy());
    this.choiceTexts = [];
    this.statusText.setText('ECHOBOUND\nWASD: Move | Q: Echo | Space: Dash | E: Talk');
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

    // Shard collectible
    const shardGraphics = this.make.graphics({ x: 0, y: 0 });
    shardGraphics.fillStyle(0x88ffff);
    shardGraphics.fillCircle(8, 8, 6);
    shardGraphics.fillStyle(0xffffff);
    shardGraphics.fillCircle(6, 6, 2);
    shardGraphics.generateTexture('shard', 16, 16);
    shardGraphics.destroy();

    // Enemy
    const enemyGraphics = this.make.graphics({ x: 0, y: 0 });
    enemyGraphics.fillStyle(0xff4466);
    enemyGraphics.fillRect(2, 2, 12, 12);
    enemyGraphics.fillStyle(0xffffff);
    enemyGraphics.fillRect(4, 4, 2, 2);
    enemyGraphics.fillRect(10, 4, 2, 2);
    enemyGraphics.generateTexture('enemy', 16, 16);
    enemyGraphics.destroy();

    // NPC
    const npcGraphics = this.make.graphics({ x: 0, y: 0 });
    npcGraphics.fillStyle(0x88ff88);
    npcGraphics.fillRect(3, 2, 10, 12);
    npcGraphics.fillStyle(0xffffff);
    npcGraphics.fillRect(5, 4, 2, 2);
    npcGraphics.fillRect(9, 4, 2, 2);
    npcGraphics.generateTexture('npc', 16, 16);
    npcGraphics.destroy();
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

  private placeCollectibles(): void {
    const ts = this.worldData.tileSize;
    this.worldData.rooms.forEach(room => {
      if (room.type === 'empty' || room.type === 'puzzle') {
        const count = room.type === 'puzzle' ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const x = (room.x + 2 + i * 2) * ts + 16;
          const y = (room.y + 2) * ts + 16;
          const shard = new Collectible(this, x, y, 'shard');
          this.collectibles.push(shard);
        }
      }
    });
  }

  private placeEnemies(): void {
    const ts = this.worldData.tileSize;
    this.worldData.rooms.forEach(room => {
      if (room.type === 'empty' && room.id > 1) {
        const x = (room.x + Math.floor(room.width / 2)) * ts + 16;
        const y = (room.y + Math.floor(room.height / 2)) * ts + 16;
        const enemy = new Enemy(this, x, y);
        this.enemies.push(enemy);
        this.physics.add.collider(enemy, this.walls);
      }
    });
  }

  private placeNPCs(): void {
    const ts = this.worldData.tileSize;
    // Place Elian in the start room
    const start = this.worldData.startRoom;
    const elianX = (start.x + 2) * ts + 16;
    const elianY = (start.y + Math.floor(start.height / 2)) * ts + 16;
    const elian = new NPC(this, elianX, elianY, 'elian', 'intro');
    this.npcs.push(elian);

    // Place Nyra in an empty room further away
    const farRoom = this.worldData.rooms.find(r => r.type === 'empty' && r.id > 2);
    if (farRoom) {
      const nyraX = (farRoom.x + Math.floor(farRoom.width / 2)) * ts + 16;
      const nyraY = (farRoom.y + Math.floor(farRoom.height / 2)) * ts + 16;
      const nyra = new NPC(this, nyraX, nyraY, 'nyra', 'nyra_first');
      this.npcs.push(nyra);
    }
  }
}