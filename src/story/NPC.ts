declare const Phaser: any;

export class NPC extends Phaser.Physics.Arcade.Sprite {
  public id: string;
  public dialogueKey: string;
  private interacted = false;

  constructor(scene: any, x: number, y: number, id: string, dialogueKey: string) {
    super(scene, x, y, 'npc');
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.id = id;
    this.dialogueKey = dialogueKey;
    this.setSize(14, 14);
    this.setOffset(1, 1);
    this.setTint(0x88ff88);
  }

  interact(): string | null {
    if (this.interacted) return null;
    this.interacted = true;
    return this.dialogueKey;
  }

  reset(): void {
    this.interacted = false;
  }
}