declare const Phaser: any;

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors!: any;
  private wasd!: any;
  private speed: number = 120;
  public direction: string = 'down';

  constructor(scene: any, x: number, y: number) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setSize(12, 12);
    this.setOffset(2, 2);

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = {
      up: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    };
  }

  update(): void {
    const body = this.body;
    body.setVelocity(0);

    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;

    if (left) {
      body.setVelocityX(-this.speed);
      this.direction = 'left';
    } else if (right) {
      body.setVelocityX(this.speed);
      this.direction = 'right';
    }

    if (up) {
      body.setVelocityY(-this.speed);
      this.direction = 'up';
    } else if (down) {
      body.setVelocityY(this.speed);
      this.direction = 'down';
    }

    if (body.velocity.x !== 0 && body.velocity.y !== 0) {
      body.velocity.normalize().scale(this.speed);
    }
  }
}