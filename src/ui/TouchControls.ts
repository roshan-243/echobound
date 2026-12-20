declare const Phaser: any;

export class TouchControls {
  private scene: any;
  private leftBtn: any;
  private rightBtn: any;
  private upBtn: any;
  private downBtn: any;
  private echoBtn: any;
  private dashBtn: any;
  private interactBtn: any;

  public left = false;
  public right = false;
  public up = false;
  public down = false;
  public echoPressed = false;
  public dashPressed = false;
  public interactPressed = false;

  constructor(scene: any) {
    this.scene = scene;
    this.createButtons();
    this.preventScroll();
  }

  private preventScroll(): void {
    const canvas = this.scene.game.canvas;
    if (canvas) {
      canvas.addEventListener('touchmove', (e: Event) => e.preventDefault(), { passive: false });
    }
  }

  private createButtons(): void {
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const size = 56;
    const margin = 20;

    // D-pad (bottom-left) — larger hit targets
    this.leftBtn = this.makeButton(margin + size * 0.5, h - margin - size, '◀', () => this.left = true, () => this.left = false);
    this.rightBtn = this.makeButton(margin + size * 2.5, h - margin - size, '▶', () => this.right = true, () => this.right = false);
    this.upBtn = this.makeButton(margin + size * 1.5, h - margin - size * 1.8, '▲', () => this.up = true, () => this.up = false);
    this.downBtn = this.makeButton(margin + size * 1.5, h - margin - size * 0.2, '▼', () => this.down = true, () => this.down = false);

    // Action buttons (bottom-right)
    this.echoBtn = this.makeButton(w - margin - size * 0.5, h - margin - size * 1.8, 'Echo', () => this.echoPressed = true, () => this.echoPressed = false);
    this.dashBtn = this.makeButton(w - margin - size * 1.8, h - margin - size * 0.5, 'Dash', () => this.dashPressed = true, () => this.dashPressed = false);
    this.interactBtn = this.makeButton(w - margin - size * 0.5, h - margin - size * 0.5, 'Talk', () => this.interactPressed = true, () => this.interactPressed = false);
  }

  private makeButton(x: number, y: number, label: string, onDown: () => void, onUp: () => void): any {
    const btn = this.scene.add.text(x, y, label, {
      fontSize: '16px',
      color: '#ffffff',
      backgroundColor: '#1a1a3acc',
      padding: { x: 14, y: 12 },
      fontFamily: 'monospace',
      align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(300).setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => {
      onDown();
      btn.setBackgroundColor('#3a3a6acc');
    });
    btn.on('pointerup', () => {
      onUp();
      btn.setBackgroundColor('#1a1a3acc');
    });
    btn.on('pointerout', () => {
      onUp();
      btn.setBackgroundColor('#1a1a3acc');
    });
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

  consumeInteract(): boolean {
    const v = this.interactPressed;
    this.interactPressed = false;
    return v;
  }
}