declare const Phaser: any;

export class PressurePlate extends Phaser.Physics.Arcade.Sprite {
  private isPressed = false;
  private linkedDoor: any = null;

  constructor(scene: any, x: number, y: number) {
    super(scene, x, y, 'plate');
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static

    this.setSize(28, 28);
    this.setOffset(2, 2);
  }

  linkDoor(door: any): void {
    this.linkedDoor = door;
  }

  checkOverlap(player: any, ghost: any): void {
    const playerOverlap = this.scene.physics.overlap(this, player);
    const ghostOverlap = ghost && ghost.isActive() && this.scene.physics.overlap(this, ghost);

    const shouldPress = playerOverlap || ghostOverlap;

    if (shouldPress && !this.isPressed) {
      this.isPressed = true;
      this.setTint(0x00ff88);
      if (this.linkedDoor) this.linkedDoor.open();
    } else if (!shouldPress && this.isPressed) {
      this.isPressed = false;
      this.clearTint();
      if (this.linkedDoor) this.linkedDoor.close();
    }
  }
}