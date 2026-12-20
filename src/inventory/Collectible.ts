declare const Phaser: any;

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  private type: string;
  private collected = false;

  constructor(scene: any, x: number, y: number, type: string = 'shard') {
    super(scene, x, y, type);
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static

    this.type = type;
    this.setSize(16, 16);
    this.setOffset(8, 8);

    // Simple bobbing animation
    scene.tweens.add({
      targets: this,
      y: y - 4,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  collect(): string | null {
    if (this.collected) return null;
    this.collected = true;
    this.destroy();
    return this.type;
  }
}