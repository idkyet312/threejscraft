import { CHUNK_SIZE, CHUNK_HEIGHT, index3D } from './types';
import { isSolid, BLOCKS } from './blocks';

export interface MeshData {
  positions: number[];
  normals: number[];
  colors: number[];
  indices: number[];
}

const DIRS = [
  { n:[-1,0,0],  uv:[0,0] }, // -X
  { n:[ 1,0,0],  uv:[0,0] }, // +X
  { n:[0,-1,0],  uv:[0,0] }, // -Y
  { n:[0, 1,0],  uv:[0,0] }, // +Y
  { n:[0,0,-1],  uv:[0,0] }, // -Z
  { n:[0,0, 1],  uv:[0,0] }, // +Z
] as const;

const FACE = [
  // Quad vertices in local face plane order
  [[0,0,0],[0,1,0],[1,1,0],[1,0,0]], // will be rotated per face
];

export function meshChunk(voxels: Uint16Array): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  let base = 0;

  const get = (x:number,y:number,z:number) => {
    if (x<0||x>=CHUNK_SIZE||y<0||y>=CHUNK_HEIGHT||z<0||z>=CHUNK_SIZE) return 0;
    return voxels[index3D(x,y,z)];
  };

  for (let y=0;y<CHUNK_HEIGHT;y++)
    for (let z=0;z<CHUNK_SIZE;z++)
      for (let x=0;x<CHUNK_SIZE;x++) {
        const id = get(x,y,z);
        if (!isSolid(id)) continue;
        const col = BLOCKS[id].color;
        // For each face, if neighbor is empty or out-of-bounds, emit a quad
        // -X
        if (!isSolid(get(x-1,y,z))) emitFace(x,y,z, [-1,0,0], col);
        // +X
        if (!isSolid(get(x+1,y,z))) emitFace(x,y,z, [1,0,0], col);
        // -Y
        if (!isSolid(get(x,y-1,z))) emitFace(x,y,z, [0,-1,0], col);
        // +Y
        if (!isSolid(get(x,y+1,z))) emitFace(x,y,z, [0,1,0], col);
        // -Z
        if (!isSolid(get(x,y,z-1))) emitFace(x,y,z, [0,0,-1], col);
        // +Z
        if (!isSolid(get(x,y,z+1))) emitFace(x,y,z, [0,0,1], col);
      }

  function emitFace(x:number,y:number,z:number, n:[number,number,number], color:[number,number,number]) {
    const [nx,ny,nz] = n;
    // Build a quad aligned to the face normal
    const verts = faceVerts(n);
    for (const v of verts) {
      positions.push(x+v[0], y+v[1], z+v[2]);
      normals.push(nx,ny,nz);
      // simple vertex color, slight shade by normal for readability
      const shade = 0.9 + 0.1 * Math.max(0, ny);
      colors.push(color[0]*shade, color[1]*shade, color[2]*shade);
    }
    // Robust orientation: ensure triangle winding matches outward normal
    const p0x = positions[(base+0)*3+0], p0y = positions[(base+0)*3+1], p0z = positions[(base+0)*3+2];
    const p1x = positions[(base+1)*3+0], p1y = positions[(base+1)*3+1], p1z = positions[(base+1)*3+2];
    const p2x = positions[(base+2)*3+0], p2y = positions[(base+2)*3+1], p2z = positions[(base+2)*3+2];
    const abx = p1x - p0x, aby = p1y - p0y, abz = p1z - p0z;
    const acx = p2x - p0x, acy = p2y - p0y, acz = p2z - p0z;
    const cx = aby*acz - abz*acy;
    const cy = abz*acx - abx*acz;
    const cz = abx*acy - aby*acx;
    const dot = cx*nx + cy*ny + cz*nz;
    if (dot >= 0) {
      indices.push(base, base+1, base+2, base, base+2, base+3);
    } else {
      indices.push(base, base+2, base+1, base, base+3, base+2);
    }
    base += 4;
  }

  function faceVerts(n:[number,number,number]) {
    const [nx,ny,nz] = n;
  // CCW winding as seen from outside the cube for each face
  // -X
  if (nx === -1) return [[0,0,0],[0,0,1],[0,1,1],[0,1,0]];
  // +X
  if (nx ===  1) return [[1,0,1],[1,0,0],[1,1,0],[1,1,1]];
  // -Y (bottom)
  if (ny === -1) return [[0,0,1],[0,0,0],[1,0,0],[1,0,1]];
  // +Y (top)
  if (ny ===  1) return [[0,1,0],[0,1,1],[1,1,1],[1,1,0]];
  // -Z
  if (nz === -1) return [[1,0,0],[0,0,0],[0,1,0],[1,1,0]];
  // +Z
  return [[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  }

  return { positions, normals, colors, indices };
}
