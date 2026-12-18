export interface Room {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'start' | 'puzzle' | 'empty' | 'exit';
  connections: number[];
}

export interface WorldData {
  seed: number;
  rooms: Room[];
  tileSize: number;
  width: number;
  height: number;
  startRoom: Room;
}

export class WorldGenerator {
  private seed: number;
  private rng: () => number;

  constructor(seed?: number) {
    this.seed = seed ?? Math.floor(Math.random() * 1000000);
    this.rng = this.mulberry32(this.seed);
  }

  generate(roomCount: number = 8): WorldData {
    const rooms: Room[] = [];
    const tileSize = 32;

    // Generate rooms on a grid
    const gridSize = Math.ceil(Math.sqrt(roomCount));
    for (let i = 0; i < roomCount; i++) {
      const gx = i % gridSize;
      const gy = Math.floor(i / gridSize);
      const width = 8 + Math.floor(this.rng() * 6);
      const height = 6 + Math.floor(this.rng() * 5);

      rooms.push({
        id: i,
        x: gx * 14 + 2,
        y: gy * 12 + 2,
        width,
        height,
        type: i === 0 ? 'start' : i === roomCount - 1 ? 'exit' : (this.rng() > 0.5 ? 'puzzle' : 'empty'),
        connections: []
      });
    }

    // Connect rooms (simple nearest-neighbor + ensure connectivity)
    for (let i = 0; i < rooms.length; i++) {
      const neighbors = this.getNeighbors(i, rooms, gridSize);
      neighbors.forEach(n => {
        if (!rooms[i].connections.includes(n)) {
          rooms[i].connections.push(n);
          rooms[n].connections.push(i);
        }
      });
    }

    // Ensure full connectivity via DFS validation
    this.ensureConnected(rooms);

    const maxX = Math.max(...rooms.map(r => r.x + r.width)) + 4;
    const maxY = Math.max(...rooms.map(r => r.y + r.height)) + 4;

    return {
      seed: this.seed,
      rooms,
      tileSize,
      width: maxX * tileSize,
      height: maxY * tileSize,
      startRoom: rooms[0]
    };
  }

  private getNeighbors(index: number, rooms: Room[], gridSize: number): number[] {
    const neighbors: number[] = [];
    const gx = index % gridSize;
    const gy = Math.floor(index / gridSize);

    if (gx > 0) neighbors.push(index - 1);
    if (gx < gridSize - 1 && index + 1 < rooms.length) neighbors.push(index + 1);
    if (gy > 0) neighbors.push(index - gridSize);
    if (gy < gridSize - 1 && index + gridSize < rooms.length) neighbors.push(index + gridSize);

    return neighbors.filter(_n => this.rng() > 0.3); // randomly drop some connections
  }

  private ensureConnected(rooms: Room[]): void {
    const visited = new Set<number>();
    const stack = [0];
    visited.add(0);

    while (stack.length > 0) {
      const current = stack.pop()!;
      rooms[current].connections.forEach(n => {
        if (!visited.has(n)) {
          visited.add(n);
          stack.push(n);
        }
      });
    }

    // Connect any unvisited rooms
    rooms.forEach((room, i) => {
      if (!visited.has(i) && i > 0) {
        room.connections.push(0);
        rooms[0].connections.push(i);
      }
    });
  }

  private mulberry32(a: number): () => number {
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
}