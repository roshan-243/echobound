export interface DialogueLine {
  speaker: string;
  text: string;
  portrait?: string;
  choices?: { text: string; next: string; flag?: string }[];
}

export interface DialogueNode {
  id: string;
  lines: DialogueLine[];
  next?: string;
  flags?: string[];
  choices?: { text: string; next: string; flag?: string }[];
}

export const CHAPTER_1: Record<string, DialogueNode> = {
  intro: {
    id: 'intro',
    lines: [
      { speaker: '???', text: 'You awaken in a place that should not exist.' },
      { speaker: '???', text: 'The air tastes of static. Time itself has cracked.' },
      { speaker: 'Elian', text: 'Another one... still breathing. Good.' },
      { speaker: 'Elian', text: 'I am Elian. Archivist of the Echo Project. You are Aer.' },
      { speaker: 'Elian', text: 'You have the gift. Your actions leave echoes. Use them.' }
    ],
    next: 'elian_after',
    flags: ['met_elian']
  },
  elian_after: {
    id: 'elian_after',
    lines: [
      { speaker: 'Elian', text: 'The Curator believes the past must be frozen forever.' },
      { speaker: 'Elian', text: 'I believe memories should guide the living. Which side are you on?' }
    ],
    choices: [
      { text: 'I will help you.', next: 'agree', flag: 'helping_elian' },
      { text: 'I need to understand more.', next: 'curious' }
    ]
  },
  agree: {
    id: 'agree',
    lines: [
      { speaker: 'Elian', text: 'Then find the Memory Shards. They hold fragments of the First Fracture.' },
      { speaker: 'Elian', text: 'And beware the Watchers. They serve the Curator.' }
    ],
    flags: ['chapter1_started']
  },
  curious: {
    id: 'curious',
    lines: [
      { speaker: 'Elian', text: 'Fair. Explore. The echoes will teach you what words cannot.' },
      { speaker: 'Elian', text: 'Return when you are ready.' }
    ]
  },
  nyra_first: {
    id: 'nyra_first',
    lines: [
      { speaker: 'Nyra', text: 'You carry the resonance. I can feel it.' },
      { speaker: 'Nyra', text: 'I am Nyra. I exist between the cracks. The Curator fears what we are.' },
      { speaker: 'Nyra', text: 'Listen carefully. Your echoes can open more than doors.' }
    ],
    next: 'nyra_offer',
    flags: ['met_nyra']
  },
  nyra_offer: {
    id: 'nyra_offer',
    lines: [
      { speaker: 'Nyra', text: 'The First Fracture left scars. Memory Shards are pieces of that moment.' },
      { speaker: 'Nyra', text: 'Will you help me gather them, or will you leave the past sealed?' }
    ],
    choices: [
      { text: 'I will help.', next: 'nyra_ally', flag: 'helping_nyra' },
      { text: 'I need time.', next: 'nyra_wait' }
    ]
  },
  nyra_ally: {
    id: 'nyra_ally',
    lines: [
      { speaker: 'Nyra', text: 'Then the resonance will answer you. Seek the exit chamber when you are ready.' },
      { speaker: 'Nyra', text: 'The Curator is watching.' }
    ],
    flags: ['chapter1_complete']
  },
  nyra_wait: {
    id: 'nyra_wait',
    lines: [
      { speaker: 'Nyra', text: 'Time is already broken here. Return when you decide.' }
    ]
  }
};