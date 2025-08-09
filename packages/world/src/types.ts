export type VoxelId = number;

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 128; // keep small for first slice

export interface Chunk {
  x: number; // chunk coords
  z: number;
  voxels: Uint16Array; // length CHUNK_SIZE*CHUNK_HEIGHT*CHUNK_SIZE
}

export function index3D(x: number, y: number, z: number): number {
  return x + CHUNK_SIZE * (z + CHUNK_SIZE * y);
}

export function inBounds(x: number, y: number, z: number): boolean {
  return (
    x >= 0 && x < CHUNK_SIZE &&
    z >= 0 && z < CHUNK_SIZE &&
    y >= 0 && y < CHUNK_HEIGHT
  );
}
