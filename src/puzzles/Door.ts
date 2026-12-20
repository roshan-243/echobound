declare const Phaser: any;

export class Door extends Phaser.Physics.Arcade.Sprite {
  private isOpen = false;

  constructor(scene: any, x: number, y: number) {
    super(scene, x, y, 'door');
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static by default

    this.setSize(32, 32);
  }

  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.setAlpha(0.3);
    this.body.enable = false; // disable collision
  }

  close(): void {
    if (!this.isOpen) return;
    // Do not close if player is overlapping the door (prevent trapping)
    const player = this.scene.player;
    if (player && this.scene.physics.overlap(this, player)) {
      return;
    }
    this.isOpen = false;
    this.setAlpha(1);
    this.body.enable = true;
  }

  isCurrentlyOpen(): boolean {
    return this.isOpen;
  }
}