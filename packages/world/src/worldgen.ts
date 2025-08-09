import { CHUNK_HEIGHT, CHUNK_SIZE, Chunk, index3D } from './types';
import { createNoise2D } from 'simplex-noise';

const HEIGHT_SCALE = 24;
const SEA_LEVEL = 48;

function seededRng(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >> 17; h >>>= 0;
    h ^= h << 5;  h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
}

export class WorldGen {
  private heightNoise = createNoise2D(seededRng('seed'));

  getHeight(wx: number, wz: number): number {
  const n = this.heightNoise(wx * 0.01, wz * 0.01);
    const h = Math.floor(SEA_LEVEL + n * HEIGHT_SCALE);
    return Math.max(1, Math.min(CHUNK_HEIGHT - 1, h));
  }

  generateChunk(cx: number, cz: number): Chunk {
    const voxels = new Uint16Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = cx * CHUNK_SIZE + lx;
        const wz = cz * CHUNK_SIZE + lz;
        const h = this.getHeight(wx, wz);
        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          const id = y < h - 4 ? 3 : y < h - 1 ? 2 : y === h ? 0 : 1; // 3=stone,2=dirt,1=grass,0=air
          const idx = index3D(lx, y, lz);
          voxels[idx] = y > h ? 0 : id;
        }
      }
    }
    return { x: cx, z: cz, voxels };
  }
}
