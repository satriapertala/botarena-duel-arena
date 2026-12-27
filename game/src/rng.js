// Deterministic seeded PRNG (mulberry32): the same 32-bit seed always yields
// the same number sequence, on every machine and every run. No Math.random anywhere.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(name, seed) {
  // Mixes a bot name into a duel seed so Zufall-fix rolls different dice per bot
  // while staying fully determined by (seed, bot names).
  let h = seed >>> 0;
  for (let i = 0; i < name.length; i++) {
    h = Math.imul(h ^ name.charCodeAt(i), 2654435761);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
