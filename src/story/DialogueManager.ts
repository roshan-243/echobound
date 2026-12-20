import { DialogueNode, DialogueLine } from './DialogueData';

export class DialogueManager {
  private flags: Set<string> = new Set();
  private currentNode: DialogueNode | null = null;
  private lineIndex: number = 0;
  private onComplete?: (flags: string[]) => void;
  private onChoice?: (choice: { text: string; next: string; flag?: string }) => void;

  setOnComplete(cb: (flags: string[]) => void): void {
    this.onComplete = cb;
  }

  setOnChoice(cb: (choice: { text: string; next: string; flag?: string }) => void): void {
    this.onChoice = cb;
  }

  start(node: DialogueNode): void {
    this.currentNode = node;
    this.lineIndex = 0;
    if (node.flags) node.flags.forEach(f => this.flags.add(f));
  }

  getCurrentLine(): DialogueLine | null {
    if (!this.currentNode) return null;
    return this.currentNode.lines[this.lineIndex] || null;
  }

  advance(): boolean {
    if (!this.currentNode) return false;
    this.lineIndex++;
    if (this.lineIndex >= this.currentNode.lines.length) {
      if (this.currentNode.choices && this.currentNode.choices.length > 0) {
        return false; // waiting for choice
      }
      this.finish();
      return false;
    }
    return true;
  }

  choose(index: number): string | null {
    if (!this.currentNode?.choices) return null;
    const choice = this.currentNode.choices[index];
    if (!choice) return null;
    if (choice.flag) this.flags.add(choice.flag);
    if (this.onChoice) this.onChoice(choice);
    this.finish();
    return choice.next;
  }

  private finish(): void {
    const flags = Array.from(this.flags);
    this.currentNode = null;
    this.lineIndex = 0;
    if (this.onComplete) this.onComplete(flags);
  }

  hasFlag(flag: string): boolean {
    return this.flags.has(flag);
  }

  addFlag(flag: string): void {
    this.flags.add(flag);
  }

  getFlags(): string[] {
    return Array.from(this.flags);
  }

  isActive(): boolean {
    return this.currentNode !== null;
  }
}