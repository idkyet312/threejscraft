import { CHUNK_SIZE, CHUNK_HEIGHT, Chunk, index3D } from './types';
import { WorldGen } from './worldgen';

function floorDiv(n: number, d: number) {
  return Math.floor(n / d);
}
function mod(n: number, d: number) {
  return ((n % d) + d) % d;
}

export function chunkKey(cx: number, cz: number) { return `${cx},${cz}`; }

export class ChunkStore {
  private gen: WorldGen;
  private chunks = new Map<string, Chunk & { dirty?: boolean }>();

  constructor(gen?: WorldGen) { this.gen = gen ?? new WorldGen(); }

  getChunk(cx: number, cz: number): Chunk & { dirty?: boolean } {
    const key = chunkKey(cx, cz);
    let c = this.chunks.get(key);
    if (!c) {
      const base = this.gen.generateChunk(cx, cz);
      c = Object.assign(base, { dirty: true });
      this.chunks.set(key, c);
    }
    return c;
  }

  getVoxel(wx: number, wy: number, wz: number): number {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return 0;
    const cx = floorDiv(wx, CHUNK_SIZE);
    const cz = floorDiv(wz, CHUNK_SIZE);
    const lx = mod(wx, CHUNK_SIZE);
    const lz = mod(wz, CHUNK_SIZE);
    const c = this.getChunk(cx, cz);
    return c.voxels[index3D(lx, wy, lz)] ?? 0;
  }

  setVoxel(wx: number, wy: number, wz: number, id: number) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return;
    const cx = floorDiv(wx, CHUNK_SIZE);
    const cz = floorDiv(wz, CHUNK_SIZE);
    const lx = mod(wx, CHUNK_SIZE);
    const lz = mod(wz, CHUNK_SIZE);
    const c = this.getChunk(cx, cz);
    const idx = index3D(lx, wy, lz);
    c.voxels[idx] = id;
    c.dirty = true;
  }

  isDirty(cx: number, cz: number): boolean {
    const c = this.chunks.get(chunkKey(cx, cz));
    return !!c?.dirty;
  }
  clearDirty(cx: number, cz: number) {
    const c = this.chunks.get(chunkKey(cx, cz));
    if (c) c.dirty = false;
  }

  keys(): IterableIterator<string> { return this.chunks.keys(); }
}
