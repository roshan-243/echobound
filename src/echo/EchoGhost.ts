declare const Phaser: any;

import { EchoFrame } from './EchoSystem';

export class EchoGhost extends Phaser.Physics.Arcade.Sprite {
  private frames: EchoFrame[] = [];
  private startTime = 0;
  private active = false;
  private onComplete?: () => void;

  constructor(scene: any, x: number, y: number) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setAlpha(0.55);
    this.setTint(0x66ffff);
    this.setSize(12, 12);
    this.setOffset(2, 2);
    this.setImmovable(true);
    this.body.setAllowGravity(false);
  }

  play(frames: EchoFrame[], onComplete?: () => void): void {
    if (frames.length === 0) return;

    this.frames = frames;
    this.startTime = this.scene.time.now;
    this.active = true;
    this.onComplete = onComplete;

    this.setPosition(frames[0].x, frames[0].y);
    this.setVisible(true);
    this.setAlpha(0.6);
  }

  update(time: number): void {
    if (!this.active || this.frames.length === 0) return;

    const elapsed = time - this.startTime;
    const lastFrameTime = this.frames[this.frames.length - 1].timestamp - this.frames[0].timestamp;

    if (elapsed >= lastFrameTime) {
      this.finish();
      return;
    }

    // Pulse alpha for visual feedback
    const pulse = 0.45 + Math.sin(elapsed / 120) * 0.2;
    this.setAlpha(pulse);

    // Find the two frames to interpolate between
    const baseTime = this.frames[0].timestamp;
    const currentTime = baseTime + elapsed;

    let prev = this.frames[0];
    let next = this.frames[this.frames.length - 1];

    for (let i = 0; i < this.frames.length - 1; i++) {
      if (this.frames[i].timestamp <= currentTime && this.frames[i + 1].timestamp >= currentTime) {
        prev = this.frames[i];
        next = this.frames[i + 1];
        break;
      }
    }

    const t = next.timestamp === prev.timestamp ? 0 : (currentTime - prev.timestamp) / (next.timestamp - prev.timestamp);
    const x = prev.x + (next.x - prev.x) * t;
    const y = prev.y + (next.y - prev.y) * t;

    this.setPosition(x, y);
  }

  private finish(): void {
    this.active = false;
    this.setVisible(false);
    if (this.onComplete) this.onComplete();
  }

  isActive(): boolean {
    return this.active;
  }

  destroy(): void {
    this.active = false;
    super.destroy();
  }
}