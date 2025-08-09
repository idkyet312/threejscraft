import { createNoise2D, createNoise3D } from 'simplex-noise';

export class Noise {
  private noise2D: ReturnType<typeof createNoise2D>;
  private noise3D: ReturnType<typeof createNoise3D>;

  constructor(seed: number | string) {
    // Mix the seed into a string for deterministic creation
    const s = String(seed);
    this.noise2D = createNoise2D(() => xorshift32(s));
    this.noise3D = createNoise3D(() => xorshift32(s + '3'));
  }

  height(x: number, z: number): number {
    // Scaled octave noise in [0, 255]
    const n = this.octave2D(x * 0.01, z * 0.01, 4);
    return Math.round(127.5 * (n + 1));
  }

  moisture(x: number, z: number): number {
    const n = this.octave2D(x * 0.02, z * 0.02, 3);
    return n; // [-1,1]
  }

  private octave2D(x: number, y: number, octaves: number): number {
    let amp = 1, freq = 1, sum = 0, norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += this.noise2D(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.0;
    }
    return sum / norm; // [-1,1]
  }

  private octave3D(x: number, y: number, z: number, octaves: number): number {
    let amp = 1, freq = 1, sum = 0, norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += this.noise3D(x * freq, y * freq, z * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.0;
    }
    return sum / norm; // [-1,1]
  }
}

// Deterministic pseudo-random generator seeded by string
function xorshift32(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // xorshift
  h ^= h << 13; h >>>= 0;
  h ^= h >> 17; h >>>= 0;
  h ^= h << 5;  h >>>= 0;
  // Map to [0,1)
  return (h >>> 0) / 4294967296;
}
