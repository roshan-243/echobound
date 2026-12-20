export interface Quest {
  id: string;
  title: string;
  description: string;
  completeFlag: string;
}

export const QUESTS: Quest[] = [
  {
    id: 'meet_elian',
    title: 'Meet the Archivist',
    description: 'Find Elian in the starting chamber.',
    completeFlag: 'met_elian'
  },
  {
    id: 'collect_shards',
    title: 'Gather Memory Shards',
    description: 'Collect 3 Memory Shards.',
    completeFlag: 'shards_collected'
  },
  {
    id: 'find_nyra',
    title: 'Seek Nyra',
    description: 'Find the entity called Nyra.',
    completeFlag: 'met_nyra'
  },
  {
    id: 'reach_exit',
    title: 'Reach the Exit Chamber',
    description: 'Find the edge of the fracture.',
    completeFlag: 'entered_chapter2'
  }
];

export class QuestTracker {
  private flags: Set<string>;

  constructor(flags: string[] = []) {
    this.flags = new Set(flags);
  }

  updateFlags(flags: string[]): void {
    this.flags = new Set(flags);
  }

  getActive(): Quest[] {
    return QUESTS.filter(q => !this.flags.has(q.completeFlag));
  }

  getCompleted(): Quest[] {
    return QUESTS.filter(q => this.flags.has(q.completeFlag));
  }

  checkShardProgress(count: number): string | null {
    if (count >= 3 && !this.flags.has('shards_collected')) {
      this.flags.add('shards_collected');
      return 'shards_collected';
    }
    return null;
  }
}