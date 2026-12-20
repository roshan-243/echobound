/**
 * WorldGenerator — inspired by rot.js Map.Uniform
 * Places non-overlapping rooms, then connects them with corridors.
 * License note: Algorithm ideas from rot.js (BSD-3-Clause). Implementation is original.
 */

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

  generate(roomCount: number = 8): WorldData {
    const tileSize = 32;
    const mapW = 48;
    const mapH = 36;
    const tiles: number[][] = Array.from({ length: mapH }, () => Array(mapW).fill(0));
    const rooms: Room[] = [];

    // Place rooms (rot.js Uniform style: random attempts, reject overlaps)
    let attempts = 0;
    while (rooms.length < roomCount && attempts < roomCount * 20) {
      attempts++;
      const w = 5 + Math.floor(this.rng() * 5);
      const h = 4 + Math.floor(this.rng() * 4);
      const x = 2 + Math.floor(this.rng() * (mapW - w - 4));
      const y = 2 + Math.floor(this.rng() * (mapH - h - 4));

      if (this.overlaps(rooms, x, y, w, h)) continue;

      const room: Room = {
        id: rooms.length,
        x, y, width: w, height: h,
        type: rooms.length === 0 ? 'start' : (rooms.length === roomCount - 1 ? 'exit' : (this.rng() > 0.5 ? 'puzzle' : 'empty')),
        connections: []
      };
      rooms.push(room);

      // Carve room
      for (let ry = y; ry < y + h; ry++) {
        for (let rx = x; rx < x + w; rx++) {
          tiles[ry][rx] = 1;
        }
      }
    }

    // Connect rooms with corridors (nearest-neighbor style, then ensure connectivity)
    for (let i = 0; i < rooms.length - 1; i++) {
      const a = rooms[i];
      const b = rooms[i + 1];
      this.carveCorridor(tiles, a, b);
      a.connections.push(b.id);
      b.connections.push(a.id);
    }

    // Extra random connections for variety
    for (let i = 0; i < rooms.length; i++) {
      if (this.rng() > 0.6 && rooms.length > 2) {
        const other = rooms[Math.floor(this.rng() * rooms.length)];
        if (other.id !== i && !rooms[i].connections.includes(other.id)) {
          this.carveCorridor(tiles, rooms[i], other);
          rooms[i].connections.push(other.id);
          other.connections.push(i);
        }
      }
    }

    return {
      seed: this.seed,
      rooms,
      tileSize,
      width: mapW * tileSize,
      height: mapH * tileSize,
      startRoom: rooms[0],
      tiles
    };
  }

  private overlaps(rooms: Room[], x: number, y: number, w: number, h: number): boolean {
    const pad = 2;
    return rooms.some(r =>
      x < r.x + r.width + pad &&
      x + w + pad > r.x &&
      y < r.y + r.height + pad &&
      y + h + pad > r.y
    );
  }

  private carveCorridor(tiles: number[][], a: Room, b: Room): void {
    const ax = Math.floor(a.x + a.width / 2);
    const ay = Math.floor(a.y + a.height / 2);
    const bx = Math.floor(b.x + b.width / 2);
    const by = Math.floor(b.y + b.height / 2);

    // L-shaped corridor (horizontal then vertical)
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
    const h = tiles.length;
    const w = tiles[0].length;
    while (x !== x2 || y !== y2) {
      if (y >= 0 && y < h && x >= 0 && x < w) {
        tiles[y][x] = 1;
        if (y + 1 < h) tiles[y + 1][x] = 1;
        if (x + 1 < w) tiles[y][x + 1] = 1;
      }
      if (x !== x2) x += dx;
      else y += dy;
    }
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