import { describe, it, expect } from 'vitest';
import { Noise } from './src/world/Noise';

describe('noise determinism', () => {
  it('height and moisture are seed-deterministic', () => {
    const n1 = new Noise(1234);
    const n2 = new Noise(1234);
    const m1 = new Noise(5678);
    for (let x=0; x<5; x++) {
      for (let z=0; z<5; z++) {
        expect(n1.height(x,z)).toBe(n2.height(x,z));
        expect(n1.moisture(x,z)).toBeCloseTo(n2.moisture(x,z), 10);
      }
    }
    // Different seed likely differs at some coord
    let different = false;
    for (let x=0; x<10; x++) {
      for (let z=0; z<10; z++) {
        if (n1.height(x,z) !== m1.height(x,z)) { different = true; break; }
      }
      if (different) break;
    }
    expect(different).toBe(true);
  });
});
