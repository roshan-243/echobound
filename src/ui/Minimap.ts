declare const Phaser: any;

export class Minimap {
  private scene: any;
  private graphics!: any;
  private scale = 2;

  constructor(scene: any) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(150);
  }

  update(tiles: number[][], playerX: number, playerY: number, tileSize: number): void {
    this.graphics.clear();
    const offsetX = 620;
    const offsetY = 16;
    const w = tiles[0].length;
    const h = tiles.length;

    // Background
    this.graphics.fillStyle(0x000000, 0.6);
    this.graphics.fillRect(offsetX - 2, offsetY - 2, w * this.scale + 4, h * this.scale + 4);

    // Tiles
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (tiles[y][x] === 1) {
          this.graphics.fillStyle(0x444466, 0.9);
          this.graphics.fillRect(offsetX + x * this.scale, offsetY + y * this.scale, this.scale, this.scale);
        }
      }
    }

    // Player
    const px = Math.floor(playerX / tileSize);
    const py = Math.floor(playerY / tileSize);
    this.graphics.fillStyle(0x00ffff, 1);
    this.graphics.fillRect(offsetX + px * this.scale - 1, offsetY + py * this.scale - 1, this.scale + 2, this.scale + 2);
  }
}