export interface EchoFrame {
  timestamp: number;
  x: number;
  y: number;
  direction: string;
  dashing?: boolean;
  interacting?: boolean;
}

export class EchoSystem {
  private buffer: EchoFrame[] = [];
  private readonly maxDuration = 8000; // 8 seconds in ms
  private recording = true;
  private lastRecordTime = 0;
  private recordInterval = 50; // record every 50ms

  constructor() {}

  update(time: number, x: number, y: number, direction: string, dashing: boolean = false, interacting: boolean = false): void {
    if (!this.recording) return;

    if (time - this.lastRecordTime >= this.recordInterval) {
      this.buffer.push({ timestamp: time, x, y, direction, dashing, interacting });
      this.lastRecordTime = time;

      const cutoff = time - this.maxDuration;
      while (this.buffer.length > 0 && this.buffer[0].timestamp < cutoff) {
        this.buffer.shift();
      }
    }
  }

  getBuffer(): EchoFrame[] {
    return [...this.buffer];
  }

  clear(): void {
    this.buffer = [];
  }

  setRecording(enabled: boolean): void {
    this.recording = enabled;
  }

  hasRecording(): boolean {
    return this.buffer.length > 10; // minimum frames for meaningful playback
  }
}