declare const Phaser: any;

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 40;
  private direction: number = 1;
  private patrolDistance: number = 80;
  private startX: number;

  constructor(scene: any, x: number, y: number) {
    super(scene, x, y, 'enemy');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.startX = x;
    this.setSize(14, 14);
    this.setOffset(1, 1);
    this.setTint(0xff4466);
  }

  update(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.speed * this.direction);

    if (Math.abs(this.x - this.startX) > this.patrolDistance) {
      this.direction *= -1;
    }
  }
}