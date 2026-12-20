declare const Phaser: any;

export class TouchControls {
  private scene: any;
  private leftBtn: any;
  private rightBtn: any;
  private upBtn: any;
  private downBtn: any;
  private echoBtn: any;
  private dashBtn: any;

  public left = false;
  public right = false;
  public up = false;
  public down = false;
  public echoPressed = false;
  public dashPressed = false;

  constructor(scene: any) {
    this.scene = scene;
    this.createButtons();
  }

  private createButtons(): void {
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const size = 48;
    const margin = 16;

    // D-pad (bottom-left)
    this.leftBtn = this.makeButton(margin + size, h - margin - size, '◀', () => this.left = true, () => this.left = false);
    this.rightBtn = this.makeButton(margin + size * 3, h - margin - size, '▶', () => this.right = true, () => this.right = false);
    this.upBtn = this.makeButton(margin + size * 2, h - margin - size * 2, '▲', () => this.up = true, () => this.up = false);
    this.downBtn = this.makeButton(margin + size * 2, h - margin, '▼', () => this.down = true, () => this.down = false);

    // Action buttons (bottom-right)
    this.echoBtn = this.makeButton(w - margin - size, h - margin - size * 2, 'Q', () => this.echoPressed = true, () => this.echoPressed = false);
    this.dashBtn = this.makeButton(w - margin - size * 2.5, h - margin - size, 'Dash', () => this.dashPressed = true, () => this.dashPressed = false);
  }

  private makeButton(x: number, y: number, label: string, onDown: () => void, onUp: () => void): any {
    const btn = this.scene.add.text(x, y, label, {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#222244cc',
      padding: { x: 10, y: 8 },
      fontFamily: 'monospace'
    }).setScrollFactor(0).setDepth(300).setInteractive();

    btn.on('pointerdown', onDown);
    btn.on('pointerup', onUp);
    btn.on('pointerout', onUp);
    return btn;
  }

  consumeEcho(): boolean {
    const v = this.echoPressed;
    this.echoPressed = false;
    return v;
  }

  consumeDash(): boolean {
    const v = this.dashPressed;
    this.dashPressed = false;
    return v;
  }
}