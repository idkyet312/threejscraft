import { Engine } from '@voxel/engine';
import { WorldGen, CHUNK_SIZE, CHUNK_HEIGHT, meshChunk, BlockId, ChunkStore, raycastVoxel } from '@voxel/world';
import * as THREE from 'three';
import PlayerController from './player';

const root = document.getElementById('app')!;
const canvas = document.createElement('canvas');
root.appendChild(canvas);

const engine = new Engine(canvas);

const gen = new WorldGen();
const store = new ChunkStore(gen);
// Replace free-fly controller with physics-based player
const player = new PlayerController(engine as any, store);

// Spawn on ground near origin
const spawnX = 8, spawnZ = 8;
const spawnY = Math.min(CHUNK_HEIGHT - 1, gen.getHeight(spawnX, spawnZ) + 2);
player.setPosition(spawnX + 0.5, spawnY, spawnZ + 0.5);

// Streaming + meshing
const sceneChunks = new Map<string, THREE.Mesh>();
const RADIUS = 2;

const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true });

// Normals visualization (toggle with 'N')
let showNormals = false;
let VertexNormalsHelperCtor: any; // loaded lazily from three/examples
const normalHelpers = new Map<string, any>();

async function ensureNormalsHelperFor(key: string, mesh: THREE.Mesh) {
  if (!showNormals || normalHelpers.has(key)) return;
  if (!VertexNormalsHelperCtor) {
    const mod: any = await import('three/examples/jsm/helpers/VertexNormalsHelper.js');
    VertexNormalsHelperCtor = mod.VertexNormalsHelper;
  }
  const helper = new VertexNormalsHelperCtor(mesh, 0.25, 0x00ffcc);
  normalHelpers.set(key, helper);
  engine.add(helper as any);
}

function ensureChunkMesh(cx:number, cz:number) {
  const key = `${cx},${cz}`;
  const c = store.getChunk(cx, cz);
  let mesh = sceneChunks.get(key);
  if (!mesh) {
    mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    mesh.position.set(cx*CHUNK_SIZE, 0, cz*CHUNK_SIZE);
    sceneChunks.set(key, mesh);
    engine.add(mesh);
    // If normals view is on, add helper for this chunk
    void ensureNormalsHelperFor(key, mesh);
  }
  // Re-mesh only if newly created or dirtied by edits/world updates
  const needsRemesh = !mesh.userData.built || (store as any).isDirty(cx, cz);
  if (needsRemesh) {
    const data = meshChunk(c.voxels);
    const geo = mesh.geometry as THREE.BufferGeometry;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(data.positions, 3));
    geo.setAttribute('normal',   new THREE.Float32BufferAttribute(data.normals, 3));
    geo.setAttribute('color',    new THREE.Float32BufferAttribute(data.colors, 3));
    geo.setIndex(data.indices);
    geo.computeBoundingSphere();
    mesh.userData.built = true;
    (store as any).clearDirty(cx, cz);
    // Update normals helper if present
    const helper = normalHelpers.get(key);
    if (helper) helper.update();
  }
}

function updateStreaming() {
  const cam = engine.camera.position;
  const cx = Math.floor(cam.x / CHUNK_SIZE);
  const cz = Math.floor(cam.z / CHUNK_SIZE);
  for (let dz=-RADIUS; dz<=RADIUS; dz++)
    for (let dx=-RADIUS; dx<=RADIUS; dx++)
      ensureChunkMesh(cx+dx, cz+dz);
}

// Pick/place (LMB remove, RMB place Grass)
window.addEventListener('mousedown', (e) => {
  const left = e.button === 0; const right = e.button === 2;
  if (!left && !right) return;
  if (right) e.preventDefault();
  const cam = engine.camera;
  const dir = new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion).normalize();
  const hit = raycastVoxel((x:number,y:number,z:number)=> store.getVoxel(x,y,z), cam.position.x, cam.position.y, cam.position.z, dir.x, dir.y, dir.z, 8);
  if (!hit) return;
  const { wx, wy, wz, nx, ny, nz } = hit;
  if (left) {
    store.setVoxel(wx, wy, wz, 0);
  } else {
    store.setVoxel(wx+nx, wy+ny, wz+nz, BlockId.Grass);
  }
  updateStreaming();
});

// prevent browser context menu
window.addEventListener('contextmenu', (e) => e.preventDefault());

// Toggle vertex normals visualization with 'N'
window.addEventListener('keydown', async (e) => {
  if (e.code !== 'KeyN') return;
  showNormals = !showNormals;
  if (showNormals) {
    if (!VertexNormalsHelperCtor) {
      const mod: any = await import('three/examples/jsm/helpers/VertexNormalsHelper.js');
      VertexNormalsHelperCtor = mod.VertexNormalsHelper;
    }
    for (const [key, mesh] of sceneChunks) {
      if (!normalHelpers.has(key)) {
        const helper = new VertexNormalsHelperCtor(mesh, 0.25, 0x00ffcc);
        normalHelpers.set(key, helper);
        engine.add(helper as any);
      }
    }
  } else {
    for (const [, helper] of normalHelpers) engine.remove(helper as any);
    normalHelpers.clear();
  }
});

function frame() {
  player.update();
  updateStreaming();
  // Keep helpers in sync
  if (showNormals) {
    for (const [, helper] of normalHelpers) helper.update();
  }
  engine.render();
  requestAnimationFrame(frame);
}
frame();
