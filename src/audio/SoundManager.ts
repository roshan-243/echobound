declare const Phaser: any;

export class SoundManager {
  private scene: any;
  private enabled = true;

  constructor(scene: any) {
    this.scene = scene;
  }

  playTone(freq: number = 440, duration: number = 0.1, type: string = 'square'): void {
    if (!this.enabled) return;
    try {
<<<<<<< HEAD
      const ctx = this.scene.sound?.context || new (window.AudioContext || (window as any).webkitAudioContext)();
=======
      const ctx = this.scene.sound.context || new (window.AudioContext || (window as any).webkitAudioContext)();
>>>>>>> 0153fbd (Add pause menu (P) and Echo pulse effect; include SoundManager and QuestTracker)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio not available
    }
  }

  playCollect(): void {
    this.playTone(880, 0.08, 'sine');
    setTimeout(() => this.playTone(1100, 0.1, 'sine'), 60);
  }

  playEcho(): void {
    this.playTone(520, 0.15, 'triangle');
  }

  playDash(): void {
    this.playTone(180, 0.06, 'square');
  }

  toggle(): void {
    this.enabled = !this.enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}