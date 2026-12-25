// Small deterministic PRNG. Persist the seed and explicit draw count for replay.
export function randomFromSeed(seed: number, tick: number): number {
  let x = (seed ^ Math.imul(tick + 1, 0x9e3779b1)) >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return (x >>> 0) / 0x1_0000_0000;
}