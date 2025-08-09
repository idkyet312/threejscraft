import { describe, it, expect } from 'vitest';
import { toIndex, fromIndex, CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from './src/world/VoxelWorld';

describe('voxel indexing', () => {
  it('roundtrip index <-> coords', () => {
    for (let x=0;x<CHUNK_SIZE_X;x++)
      for (let y=0;y<CHUNK_SIZE_Y;y++)
        for (let z=0;z<CHUNK_SIZE_Z;z++) {
          const i = toIndex(x,y,z);
          const [X,Y,Z] = fromIndex(i);
          expect([X,Y,Z]).toEqual([x,y,z]);
        }
  }, 20_000);
});
