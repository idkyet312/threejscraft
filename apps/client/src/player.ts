import * as THREE from 'three';
import { ChunkStore, isSolid, CHUNK_SIZE } from '@voxel/world';

export class PlayerController {
  private engine: { camera: THREE.PerspectiveCamera };
  private store: ChunkStore;
  private keys: Record<string, boolean> = {};
  private yaw = 0;
  private pitch = 0;
  private vel = new THREE.Vector3();
  private last = performance.now();
  private debugEl: HTMLDivElement | null = null;
  private lastYBefore = 0;

  // capsule approximated as AABB
  readonly radius = 0.3; // x/z half-extent
  readonly height = 1.8; // total height
  readonly eyeHeight = 1.6;
  grounded = false;

  constructor(engine: { camera: THREE.PerspectiveCamera }, store: ChunkStore) {
    this.engine = engine;
    this.store = store;
    const dom = (engine as any).renderer?.domElement ?? document.body;
    dom.addEventListener('click', () => dom.requestPointerLock());
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === dom) {
        document.addEventListener('mousemove', this.onMouseMove);
      } else {
        document.removeEventListener('mousemove', this.onMouseMove);
      }
    });
    window.addEventListener('keydown', (e) => this.keys[e.code] = true);
    window.addEventListener('keyup',   (e) => this.keys[e.code] = false);

  // Debug HUD
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.left = '8px';
  el.style.bottom = '8px';
  el.style.padding = '6px 8px';
  el.style.background = 'rgba(0,0,0,0.55)';
  el.style.color = '#0ff';
  el.style.font = '12px monospace';
  el.style.zIndex = '1000';
  el.style.pointerEvents = 'none';
  el.textContent = '...';
  document.body.appendChild(el);
  this.debugEl = el;
  }

  setPosition(x:number, y:number, z:number) {
    this.engine.camera.position.set(x, y + this.eyeHeight, z);
  }

  private onMouseMove = (e: MouseEvent) => {
    const sensitivity = 0.0025;
    this.yaw   -= e.movementX * sensitivity;
    this.pitch -= e.movementY * sensitivity;
    const maxPitch = Math.PI/2 - 0.01;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  };

  private getPosition(): THREE.Vector3 {
    const p = this.engine.camera.position.clone();
    p.y -= this.eyeHeight;
    return p;
  }

  update() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    // Movement input (horizontal only)
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right   = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0,1,0)).negate();

    const wish = new THREE.Vector3(0,0,0);
    if (this.keys['KeyW']) wish.add(forward);
    if (this.keys['KeyS']) wish.sub(forward);
    if (this.keys['KeyA']) wish.add(right);
    if (this.keys['KeyD']) wish.sub(right);
    if (wish.lengthSq() > 0) wish.normalize();

    const sprint = this.keys['ShiftLeft'] ? 1.4 : 1.0;
    const accel = this.grounded ? 40 : 20;
    const maxSpeed = (this.grounded ? 6 : 6) * sprint;
    const gravity = 28; // units/s^2

    // Apply horizontal acceleration
    const horizVel = new THREE.Vector3(this.vel.x, 0, this.vel.z);
    const add = wish.multiplyScalar(accel * dt);
    horizVel.add(add);
    // Clamp horizontal speed
    const speed = horizVel.length();
    if (speed > maxSpeed) horizVel.multiplyScalar(maxSpeed / speed);
    this.vel.x = horizVel.x;
    this.vel.z = horizVel.z;

    // Gravity
    this.vel.y -= gravity * dt;

    // Jump
    if (this.grounded && (this.keys['Space'] || this.keys['KeyW'] && this.keys['Space'])) {
      this.vel.y = 9.5;
      this.grounded = false;
    }

    // Integrate with collisions (axis separated)
    const pos = this.getPosition();
    pos.x = this.moveAxis(pos, this.vel.x * dt, 'x');
    pos.z = this.moveAxis(pos, this.vel.z * dt, 'z');
    // Reset grounded before Y move; set true if we collide while moving down
    this.grounded = false;
  const yBefore = pos.y;
  this.lastYBefore = yBefore;
    pos.y = this.moveAxis(pos, this.vel.y * dt, 'y');
    if (pos.y === yBefore && this.vel.y < 0.1) {
      this.grounded = true;
      this.vel.y = 0;
    }

    // Place camera at eye height above feet
    this.engine.camera.position.set(pos.x, pos.y + this.eyeHeight, pos.z);

    // Apply rotation to camera
    const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), this.yaw);
    const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), this.pitch);
    this.engine.camera.quaternion.copy(qYaw).multiply(qPitch);

    // Update HUD
    if (this.debugEl) {
      this.debugEl.textContent = `grounded=${this.grounded}  vy=${this.vel.y.toFixed(3)}  pos.y=${pos.y.toFixed(3)}  yBefore=${this.lastYBefore.toFixed(3)}`;
    }
  }

  private moveAxis(pos: THREE.Vector3, delta: number, axis: 'x'|'y'|'z') {
    if (delta === 0) return (pos as any)[axis];
    const newPos = (pos as any)[axis] + delta;

    const aabb = this.getAABBWithAxis(pos, axis, newPos);
    if (this.collides(aabb)) {
      // resolve by moving to the voxel boundary
      const dir = Math.sign(delta);
      if (dir > 0) {
        // moving positive: clamp to next voxel boundary minus half-extent
        const max = aabb.max[axis];
        const wall = Math.floor(max);
        (pos as any)[axis] = wall - (axis === 'y' ? 0 : this.radius) - (axis === 'y' ? 0 : 0.0001);
      } else {
        const min = aabb.min[axis];
        const wall = Math.ceil(min);
        (pos as any)[axis] = wall + (axis === 'y' ? 0 : this.radius) + (axis === 'y' ? 0 : 0.0001);
      }
      // stop velocity on that axis
      (this.vel as any)[axis] = 0;
      return (pos as any)[axis];
    }
    (pos as any)[axis] = newPos;
    return newPos;
  }

  private getAABBWithAxis(pos: THREE.Vector3, axis: 'x'|'y'|'z', newAxisPos: number) {
    const feet = pos.clone();
    (feet as any)[axis] = newAxisPos;
    const min = new THREE.Vector3(feet.x - this.radius, feet.y, feet.z - this.radius);
    const max = new THREE.Vector3(feet.x + this.radius, feet.y + this.height, feet.z + this.radius);
    return { min, max };
  }

  private collides(aabb: {min: THREE.Vector3, max: THREE.Vector3}) {
    const minX = Math.floor(aabb.min.x);
    const maxX = Math.floor(aabb.max.x - 1e-6);
    const minY = Math.floor(aabb.min.y);
    const maxY = Math.floor(aabb.max.y - 1e-6);
    const minZ = Math.floor(aabb.min.z);
    const maxZ = Math.floor(aabb.max.z - 1e-6);
    for (let y = minY; y <= maxY; y++)
      for (let z = minZ; z <= maxZ; z++)
        for (let x = minX; x <= maxX; x++) {
          if (this.isSolidAt(x,y,z)) return true;
        }
    return false;
  }

  private isSolidAt(x:number,y:number,z:number) {
    const id = this.store.getVoxel(x,y,z);
    return isSolid(id);
  }
}

export default PlayerController;
