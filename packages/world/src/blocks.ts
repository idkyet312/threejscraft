export enum BlockId {
  Air = 0,
  Grass = 1,
  Dirt = 2,
  Stone = 3,
}

export interface BlockDef {
  id: BlockId;
  solid: boolean;
  color: [number, number, number]; // sRGB 0-1
}

export const BLOCKS: Record<number, BlockDef> = {
  [BlockId.Air]: { id: BlockId.Air, solid: false, color: [0, 0, 0] },
  [BlockId.Grass]: { id: BlockId.Grass, solid: true, color: [0.33, 0.6, 0.33] },
  [BlockId.Dirt]: { id: BlockId.Dirt, solid: true, color: [0.4, 0.25, 0.17] },
  [BlockId.Stone]: { id: BlockId.Stone, solid: true, color: [0.5, 0.5, 0.5] },
};

export function isSolid(id: number) { return !!BLOCKS[id]?.solid; }
