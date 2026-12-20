declare const Phaser: any;

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors!: any;
  private wasd!: any;
  private speed: number = 120;
  private dashSpeed: number = 280;
  private dashCooldown: number = 0;
  private knockbackTimer: number = 0;
  public direction: string = 'down';
  public isDashing: boolean = false;
  public isInteracting: boolean = false;
  private spaceKey!: any;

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
    this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update(delta: number = 16, touch?: any): void {
    const body = this.body;

    if (this.knockbackTimer > 0) {
      this.knockbackTimer -= delta;
      this.isDashing = false;
      return;
    }

    body.setVelocity(0);
    this.isDashing = false;

    if (this.dashCooldown > 0) this.dashCooldown -= delta;

    const left = this.cursors.left.isDown || this.wasd.left.isDown || (touch && touch.left);
    const right = this.cursors.right.isDown || this.wasd.right.isDown || (touch && touch.right);
    const up = this.cursors.up.isDown || this.wasd.up.isDown || (touch && touch.up);
    const down = this.cursors.down.isDown || this.wasd.down.isDown || (touch && touch.down);

    let moveSpeed = this.speed;
    const dashTrigger = Phaser.Input.Keyboard.JustDown(this.spaceKey) || (touch && touch.consumeDash && touch.consumeDash());
    if (dashTrigger && this.dashCooldown <= 0) {
      moveSpeed = this.dashSpeed;
      this.dashCooldown = 800;
      this.isDashing = true;
      this.setTint(0xffffff);
      this.scene.time.delayedCall(120, () => this.clearTint());
    }

    if (left) {
      body.setVelocityX(-moveSpeed);
      this.direction = 'left';
    } else if (right) {
      body.setVelocityX(moveSpeed);
      this.direction = 'right';
    }

    if (up) {
      body.setVelocityY(-moveSpeed);
      this.direction = 'up';
    } else if (down) {
      body.setVelocityY(moveSpeed);
      this.direction = 'down';
    }

    if (body.velocity.x !== 0 && body.velocity.y !== 0) {
      body.velocity.normalize().scale(moveSpeed);
    }
  }

  applyKnockback(vx: number, vy: number, duration: number = 200): void {
    this.knockbackTimer = duration;
    this.body.setVelocity(vx, vy);
  }
}