export const CHUNK_SIZE_X = 16;
export const CHUNK_SIZE_Y = 128;
export const CHUNK_SIZE_Z = 16;

export function toIndex(x: number, y: number, z: number): number {
  return x + CHUNK_SIZE_X * (z + CHUNK_SIZE_Z * y);
}

export function fromIndex(i: number): [number, number, number] {
  const x = i % CHUNK_SIZE_X;
  const yz = Math.floor(i / CHUNK_SIZE_X);
  const z = yz % CHUNK_SIZE_Z;
  const y = Math.floor(yz / CHUNK_SIZE_Z);
  return [x, y, z];
}
