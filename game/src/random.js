// Seeded randomness for Pip & the Last Lantern.
// The game never needs true randomness: a mulberry32 stream seeded from the
// URL (?seed=) or from the clock keeps fire flicker, rain and moths lively
// while every screenshot preset stays reproducible.

export function makeRng(seed) {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b9;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A tiny value-noise helper so painted textures (wood grain, stone, sea)
// vary per seed without any image asset.
export function grain(rng, x, y, strength) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + rng() * 6.28) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * strength;
}
