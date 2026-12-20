export class Inventory {
  private items: Map<string, number> = new Map();

  add(type: string, count: number = 1): void {
    const current = this.items.get(type) || 0;
    this.items.set(type, current + count);
  }

  get(type: string): number {
    return this.items.get(type) || 0;
  }

  getAll(): { type: string; count: number }[] {
    return Array.from(this.items.entries()).map(([type, count]) => ({ type, count }));
  }

  has(type: string, amount: number = 1): boolean {
    return this.get(type) >= amount;
  }
}