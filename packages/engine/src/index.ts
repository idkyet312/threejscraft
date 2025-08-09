import * as THREE from 'three';

export class Engine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  dom: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.dom = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.camera = new THREE.PerspectiveCamera(70, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    this.camera.position.set(8, 16, 32);
  this.scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(1, 1, 0.5);
    this.scene.add(light);
  }

  resize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  add(obj: THREE.Object3D) { this.scene.add(obj); }
  remove(obj: THREE.Object3D) { this.scene.remove(obj); }

  render() { this.renderer.render(this.scene, this.camera); }
}

export default Engine;

export class FirstPersonController {
  private engine: Engine;
  private vel = new THREE.Vector3();
  private dir = new THREE.Vector3();
  private yaw = 0;
  private pitch = 0;
  private keys: Record<string, boolean> = {};
  private last = performance.now();

  constructor(engine: Engine) {
    this.engine = engine;
    const dom = engine.renderer.domElement;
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
  }

  private onMouseMove = (e: MouseEvent) => {
    const sensitivity = 0.0025;
    this.yaw   -= e.movementX * sensitivity;
    this.pitch -= e.movementY * sensitivity;
    const maxPitch = Math.PI/2 - 0.01;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  };

  update() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    // movement basis from yaw
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right   = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0,1,0)).negate();
    const up      = new THREE.Vector3(0,1,0);

    const accel = 25; // m/s^2
    const damping = 8; // drag

    this.dir.set(0,0,0);
    if (this.keys['KeyW']) this.dir.add(forward);
    if (this.keys['KeyS']) this.dir.sub(forward);
    if (this.keys['KeyA']) this.dir.sub(right);
    if (this.keys['KeyD']) this.dir.add(right);
    if (this.keys['Space']) this.dir.add(up);
    if (this.keys['ShiftLeft']) this.dir.sub(up);
    if (this.dir.lengthSq() > 0) this.dir.normalize();

    // integrate velocity
    this.vel.addScaledVector(this.dir, accel * dt);
    this.vel.multiplyScalar(Math.max(0, 1 - damping * dt));

    // apply position
    this.engine.camera.position.addScaledVector(this.vel, dt);

    // apply rotation
    const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), this.yaw);
    const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), this.pitch);
    this.engine.camera.quaternion.copy(qYaw).multiply(qPitch);
  }
}
