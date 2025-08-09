import { CHUNK_HEIGHT } from './types';

export interface RayHit {
  wx: number; wy: number; wz: number; // hit block coords
  nx: number; ny: number; nz: number; // face normal
}

export function raycastVoxel(get:(x:number,y:number,z:number)=>number, ox:number, oy:number, oz:number, dx:number, dy:number, dz:number, maxDist:number): RayHit | null {
  // 3D DDA based on Amanatides & Woo
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
  const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;
  const stepZ = dz > 0 ? 1 : dz < 0 ? -1 : 0;
  const tDeltaX = stepX !== 0 ? Math.abs(1 / dx) : Infinity;
  const tDeltaY = stepY !== 0 ? Math.abs(1 / dy) : Infinity;
  const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dz) : Infinity;
  const frac = (v:number)=> v - Math.floor(v);
  let tMaxX = stepX > 0 ? (1 - frac(ox)) * tDeltaX : frac(ox) * tDeltaX;
  let tMaxY = stepY > 0 ? (1 - frac(oy)) * tDeltaY : frac(oy) * tDeltaY;
  let tMaxZ = stepZ > 0 ? (1 - frac(oz)) * tDeltaZ : frac(oz) * tDeltaZ;
  let t = 0;

  let nx=0, ny=0, nz=0;
  for (;;) {
    if (y < 0 || y >= CHUNK_HEIGHT) return null;
    if (get(x,y,z)) return { wx:x, wy:y, wz:z, nx, ny, nz };

    if (tMaxX < tMaxY) {
      if (tMaxX < tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; nx = -stepX; ny = 0; nz = 0; }
      else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -stepZ; }
    } else {
      if (tMaxY < tMaxZ) { y += stepY; t = tMaxY; tMaxY += tDeltaY; nx = 0; ny = -stepY; nz = 0; }
      else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -stepZ; }
    }
    if (t > maxDist) return null;
  }
}
