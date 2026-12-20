declare const Phaser: any;

export class FullscreenManager {
  private game: any;
  private button: any;
  private isFullscreen = false;

  constructor(scene: any) {
    this.game = scene.game;
    this.createButton(scene);
    this.listenForChanges();
  }

  private createButton(scene: any): void {
    const w = scene.scale.width;
    this.button = scene.add.text(w - 16, 16, '⛶', {
      fontSize: '22px',
      color: '#88ffff',
      backgroundColor: '#000000aa',
      padding: { x: 8, y: 4 },
      fontFamily: 'monospace'
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(500).setInteractive({ useHandCursor: true });

    this.button.on('pointerdown', () => this.toggle());
  }

  private listenForChanges(): void {
    const onChange = () => {
      this.isFullscreen = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
      this.button.setText(this.isFullscreen ? '✕' : '⛶');
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
  }

  toggle(): void {
    const elem = document.documentElement;
    if (!this.isFullscreen) {
      const req = elem.requestFullscreen || (elem as any).webkitRequestFullscreen || (elem as any).msRequestFullscreen;
      if (req) {
        req.call(elem).catch(() => {
          // Fallback: try Phaser scale
          if (this.game.scale.startFullscreen) this.game.scale.startFullscreen();
        });
      } else if (this.game.scale.startFullscreen) {
        this.game.scale.startFullscreen();
      }
    } else {
      const exit = document.exitFullscreen || (document as any).webkitExitFullscreen || (document as any).msExitFullscreen;
      if (exit) {
        exit.call(document);
      } else if (this.game.scale.stopFullscreen) {
        this.game.scale.stopFullscreen();
      }
    }
  }
}