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
  tiles: number[][]; // 0 = wall, 1 = floor
}

export class WorldGenerator {
  private seed: number;
  private rng: () => number;

  constructor(seed?: number) {
    this.seed = seed ?? Math.floor(Math.random() * 1000000);
    this.rng = this.mulberry32(this.seed);
  }

  generate(roomCount: number = 7): WorldData {
    const rooms: Room[] = [];
    const tileSize = 32;
    const gridSize = Math.ceil(Math.sqrt(roomCount));

    // Place rooms on a grid with spacing for corridors
    for (let i = 0; i < roomCount; i++) {
      const gx = i % gridSize;
      const gy = Math.floor(i / gridSize);
      const width = 7 + Math.floor(this.rng() * 4);
      const height = 5 + Math.floor(this.rng() * 3);

      rooms.push({
        id: i,
        x: gx * 16 + 3,
        y: gy * 14 + 3,
        width,
        height,
        type: i === 0 ? 'start' : i === roomCount - 1 ? 'exit' : (this.rng() > 0.45 ? 'puzzle' : 'empty'),
        connections: []
      });
    }

    // Build connections
    for (let i = 0; i < rooms.length; i++) {
      const neighbors = this.getNeighbors(i, rooms, gridSize);
      neighbors.forEach(n => {
        if (!rooms[i].connections.includes(n)) {
          rooms[i].connections.push(n);
          rooms[n].connections.push(i);
        }
      });
    }
    this.ensureConnected(rooms);

    // Create tile grid large enough for rooms + corridors
    const maxX = Math.max(...rooms.map(r => r.x + r.width)) + 6;
    const maxY = Math.max(...rooms.map(r => r.y + r.height)) + 6;
    const tiles: number[][] = Array.from({ length: maxY }, () => Array(maxX).fill(0));

    // Carve rooms
    rooms.forEach(room => {
      for (let ry = room.y; ry < room.y + room.height; ry++) {
        for (let rx = room.x; rx < room.x + room.width; rx++) {
          if (ry >= 0 && ry < maxY && rx >= 0 && rx < maxX) {
            tiles[ry][rx] = 1;
          }
        }
      }
    });

    // Carve corridors between connected rooms
    rooms.forEach(room => {
      room.connections.forEach(connId => {
        if (connId > room.id) this.carveCorridor(tiles, room, rooms[connId]);
      });
    });

    return {
      seed: this.seed,
      rooms,
      tileSize,
      width: maxX * tileSize,
      height: maxY * tileSize,
      startRoom: rooms[0],
      tiles
    };
  }

  private carveCorridor(tiles: number[][], a: Room, b: Room): void {
    const ax = Math.floor(a.x + a.width / 2);
    const ay = Math.floor(a.y + a.height / 2);
    const bx = Math.floor(b.x + b.width / 2);
    const by = Math.floor(b.y + b.height / 2);

    // Horizontal then vertical L-shaped corridor
    const midX = Math.floor((ax + bx) / 2);
    this.carveLine(tiles, ax, ay, midX, ay);
    this.carveLine(tiles, midX, ay, midX, by);
    this.carveLine(tiles, midX, by, bx, by);
  }

  private carveLine(tiles: number[][], x1: number, y1: number, x2: number, y2: number): void {
    const dx = Math.sign(x2 - x1);
    const dy = Math.sign(y2 - y1);
    let x = x1;
    let y = y1;
    while (x !== x2 || y !== y2) {
      if (y >= 0 && y < tiles.length && x >= 0 && x < tiles[0].length) {
        tiles[y][x] = 1;
        // Widen slightly for comfortable passage
        if (y + 1 < tiles.length) tiles[y + 1][x] = 1;
        if (x + 1 < tiles[0].length) tiles[y][x + 1] = 1;
      }
      if (x !== x2) x += dx;
      else y += dy;
    }
  }

  private getNeighbors(index: number, rooms: Room[], gridSize: number): number[] {
    const neighbors: number[] = [];
    const gx = index % gridSize;
    const gy = Math.floor(index / gridSize);

    if (gx > 0) neighbors.push(index - 1);
    if (gx < gridSize - 1 && index + 1 < rooms.length) neighbors.push(index + 1);
    if (gy > 0) neighbors.push(index - gridSize);
    if (gy < gridSize - 1 && index + gridSize < rooms.length) neighbors.push(index + gridSize);

    return neighbors.filter(_n => this.rng() > 0.25);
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