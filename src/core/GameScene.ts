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
import { TouchControls } from '../ui/TouchControls';
import { Minimap } from '../ui/Minimap';
import { FullscreenManager } from '../ui/FullscreenManager';
import { SaveManager } from '../save/SaveManager';
import { SoundManager } from '../audio/SoundManager';
import { QuestTracker } from '../quests/QuestTracker';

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
  private touchControls!: TouchControls;
  private sound!: SoundManager;
  private questTracker!: QuestTracker;
  private questText!: any;
  private pauseKey!: any;
  private paused = false;
  private pauseOverlay!: any;
  private pauseText!: any;
  private minimap!: Minimap;
  private fullscreen!: FullscreenManager;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    this.createPlaceholderAssets();
  }

  create(): void {
    // Generate procedural world (prefer URL seed, then save, then random)
    const urlParams = new URLSearchParams(window.location.search);
    const seedParam = urlParams.get('seed');
    let seed = seedParam ? parseInt(seedParam, 10) : undefined;

    const saved = SaveManager.load();
    if (!seed && saved) {
      seed = saved.seed;
    }

    const generator = new WorldGenerator(seed);
    this.worldData = generator.generate(7);

    this.createEnvironment();

    // Spawn player in start room (or restored position)
    const start = this.worldData.startRoom;
    let spawnX = (start.x + start.width / 2) * this.worldData.tileSize;
    let spawnY = (start.y + start.height / 2) * this.worldData.tileSize;
    if (saved && saved.playerX && saved.playerY) {
      spawnX = saved.playerX;
      spawnY = saved.playerY;
    }
    this.player = new Player(this, spawnX, spawnY);
    (this as any).player = this.player;

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, this.worldData.width, this.worldData.height);
    this.cameras.main.setZoom(1.2);

    // Set physics world bounds to match generated map
    this.physics.world.setBounds(0, 0, this.worldData.width, this.worldData.height);

    this.physics.add.collider(this.player, this.walls);

    // Echo system
    this.echoSystem = new EchoSystem();
    this.echoGhost = new EchoGhost(this, spawnX, spawnY);
    this.echoGhost.setVisible(false);

    this.echoKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.pauseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

    // Place puzzles in puzzle rooms
    this.placePuzzles();

    // Inventory and collectibles
    this.inventory = new Inventory();
    if (saved) {
      // Restore shards
      for (let i = 0; i < saved.shards; i++) this.inventory.add('shard');
    }
    this.placeCollectibles();
    this.placeEnemies();
    this.placeNPCs();

    // Dialogue system
    this.dialogueManager = new DialogueManager();
    this.dialogueManager.setOnComplete((flags) => {
      this.hideDialogue();
      this.questTracker.updateFlags(flags);
      this.updateQuestDisplay();
      this.autoSave();
    });

    // UI
    this.statusText = this.add.text(16, 16, 'ECHOBOUND\nWASD | Q: Echo | Space: Dash | E: Talk | P: Pause\n(Touch buttons available)', {
      fontSize: '12px',
      color: '#88ffff',
      fontFamily: 'monospace',
      backgroundColor: '#000000cc',
      padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(100);

    this.inventoryText = this.add.text(16, 70, `Shards: ${this.inventory.get('shard')}`, {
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

    // Touch controls
    this.touchControls = new TouchControls(this);

    // Audio and quests
    this.sound = new SoundManager(this);
    this.questTracker = new QuestTracker(saved ? saved.flags : []);
    this.updateQuestDisplay();

    // Pause overlay
    this.pauseOverlay = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7).setScrollFactor(0).setDepth(400).setVisible(false);
    this.pauseText = this.add.text(400, 280, 'PAUSED\n\nP: Resume\nQ: Echo | Space: Dash | E: Talk', {
      fontSize: '18px',
      color: '#88ffff',
      fontFamily: 'monospace',
      align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(401).setVisible(false);

    this.minimap = new Minimap(this);
    this.fullscreen = new FullscreenManager(this);
  }

  update(time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.pauseKey)) {
      this.togglePause();
    }
    if (this.paused) return;

    this.player.update(delta, this.touchControls);
    this.echoSystem.update(time, this.player.x, this.player.y, this.player.direction, this.player.isDashing, this.player.isInteracting);
    this.minimap.update(this.worldData.tiles, this.player.x, this.player.y, this.worldData.tileSize);

    if (this.echoGhost.isActive()) {
      this.echoGhost.update(time);
    }

    this.plates.forEach(plate => plate.checkOverlap(this.player, this.echoGhost));

    // Update enemies
    this.enemies.forEach(enemy => enemy.update());

    // Player-enemy collision (knockback with timer)
    this.enemies.forEach(enemy => {
      if (this.physics.overlap(this.player, enemy)) {
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        this.player.applyKnockback(dx / len * 220, dy / len * 220, 180);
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
          this.sound.playCollect();
          const newFlag = this.questTracker.checkShardProgress(this.inventory.get('shard'));
          if (newFlag) this.dialogueManager.addFlag(newFlag);
          this.updateQuestDisplay();
          this.autoSave();
        }
      }
    });

    const echoTrigger = Phaser.Input.Keyboard.JustDown(this.echoKey) || this.touchControls.consumeEcho();
    if (echoTrigger && !this.dialogueManager.isActive()) {
      if (this.echoSystem.hasRecording() && !this.echoGhost.isActive()) {
        const frames = this.echoSystem.getBuffer();
        this.echoGhost.play(frames, () => {
          this.statusText.setText('ECHOBOUND\nWASD: Move | Q: Echo | Space: Dash | E: Talk');
        });
        this.statusText.setText('ECHOBOUND\nEcho playing...');
        this.sound.playEcho();
      }
    }

    // Interaction with NPCs (keyboard or touch)
    const interactTrigger = Phaser.Input.Keyboard.JustDown(this.interactKey) || this.touchControls.consumeInteract();
    if (interactTrigger) {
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
    const tiles = this.worldData.tiles;
    const worldH = tiles.length;
    const worldW = tiles[0].length;

    for (let y = 0; y < worldH; y++) {
      for (let x = 0; x < worldW; x++) {
        const px = x * ts + 16;
        const py = y * ts + 16;
        if (tiles[y][x] === 1) {
          this.add.image(px, py, 'floor');
        } else {
          this.walls.create(px, py, 'wall');
        }
      }
    }
  }

  private togglePause(): void {
    this.paused = !this.paused;
    this.pauseOverlay.setVisible(this.paused);
    this.pauseText.setVisible(this.paused);
    if (this.paused) {
      this.physics.pause();
    } else {
      this.physics.resume();
    }
  }

  private updateQuestDisplay(): void {
    const active = this.questTracker.getActive();
    const lines = active.length > 0
      ? active.map(q => `• ${q.title}`).join('\n')
      : 'All objectives complete';
    if (!this.questText) {
      this.questText = this.add.text(16, 130, lines, {
        fontSize: '11px',
        color: '#aaffaa',
        fontFamily: 'monospace',
        backgroundColor: '#000000aa',
        padding: { x: 6, y: 3 }
      }).setScrollFactor(0).setDepth(100);
    } else {
      this.questText.setText(lines);
    }
  }

  private autoSave(): void {
    SaveManager.save({
      seed: this.worldData.seed,
      shards: this.inventory.get('shard'),
      flags: this.dialogueManager.getFlags(),
      playerX: this.player.x,
      playerY: this.player.y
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