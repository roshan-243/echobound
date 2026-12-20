export interface SaveData {
  version: number;
  seed: number;
  shards: number;
  flags: string[];
  playerX?: number;
  playerY?: number;
  timestamp: number;
}

const SAVE_KEY = 'echobound_save_v1';

export class SaveManager {
  static save(data: Omit<SaveData, 'version' | 'timestamp'>): void {
    const full: SaveData = {
      version: 1,
      timestamp: Date.now(),
      ...data
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(full));
    } catch (e) {
      console.warn('Save failed', e);
    }
  }

  static load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      if (data.version !== 1) return null;
      return data;
    } catch {
      return null;
    }
  }

  static clear(): void {
    localStorage.removeItem(SAVE_KEY);
  }

  static hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null;
  }
}