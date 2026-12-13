// Species table and the living shoal: who swims where, how hard they fight,
// and what the pier-side ledger pays for them at dusk.
"use strict";

const SPECIES = [
  { id: "minnow",  name: "Lantern Minnow", depth: [0.08, 0.30], wMin: 0.05, wMax: 0.3,  coins: 2,   fight: 0.25, color: "#ffd97a", belly: "#fff3cf", rarity: "common",   bait: 0 },
  { id: "perch",   name: "Copper Perch",   depth: [0.18, 0.45], wMin: 0.3,  wMax: 1.1,  coins: 6,   fight: 0.45, color: "#e08a4c", belly: "#f7d9b0", rarity: "common",   bait: 0 },
  { id: "dace",    name: "Moon Dace",      depth: [0.30, 0.55], wMin: 0.5,  wMax: 1.6,  coins: 11,  fight: 0.6,  color: "#b9c8e8", belly: "#eef2ff", rarity: "uncommon", bait: 0 },
  { id: "pike",    name: "Reed Pike",      depth: [0.40, 0.68], wMin: 1.2,  wMax: 3.4,  coins: 22,  fight: 0.95, color: "#6fae6a", belly: "#dcebc4", rarity: "uncommon", bait: 1 },
  { id: "koi",     name: "Ember Koi",      depth: [0.45, 0.72], wMin: 1.0,  wMax: 2.8,  coins: 38,  fight: 0.8,  color: "#f2704d", belly: "#ffe3cf", rarity: "rare",     bait: 1 },
  { id: "eel",     name: "Velvet Eel",     depth: [0.62, 0.88], wMin: 0.8,  wMax: 2.6,  coins: 46,  fight: 1.15, color: "#7a5fa8", belly: "#cdbde8", rarity: "rare",     bait: 2 },
  { id: "sturgeon",name: "Old Sturgeon",   depth: [0.70, 0.95], wMin: 4.0,  wMax: 11.0, coins: 95,  fight: 1.5,  color: "#5d7d99", belly: "#cfdde8", rarity: "legendary",bait: 2 },
  { id: "gilded",  name: "Gilded Carp",    depth: [0.25, 0.60], wMin: 1.5,  wMax: 4.2,  coins: 140, fight: 1.25, color: "#f2c230", belly: "#fff0b8", rarity: "legendary",bait: 2 }
];

const BAITS = [
  { name: "Bread Crumb", cost: 0,  lure: 1.0, note: "minnows and perch" },
  { name: "Glow Worm",   cost: 25, lure: 1.45, note: "pike and ember koi" },
  { name: "Moon Moth",   cost: 70, lure: 1.9, note: "eels, sturgeon, gilded carp" }
];

function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WATER = { x0: 300, x1: 1260, y0: 372, y1: 782 };

function spawnFish(rng, baitTier, lantern) {
  const pool = SPECIES.filter(s => s.bait <= baitTier);
  const weights = pool.map(s => s.rarity === "common" ? 34 : s.rarity === "uncommon" ? 18 : s.rarity === "rare" ? 8 : 2.5);
  let roll = rng() * weights.reduce((a, b) => a + b, 0), sp = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = pool[i]; break; } }
  const depth = sp.depth[0] + rng() * (sp.depth[1] - sp.depth[0]);
  const size = 0.7 + rng() * 0.7;
  return {
    sp, size,
    x: WATER.x0 + 60 + rng() * (WATER.x1 - WATER.x0 - 120),
    y: WATER.y0 + depth * (WATER.y1 - WATER.y0),
    dir: rng() < 0.5 ? -1 : 1,
    speed: (14 + rng() * 26) * (lantern ? 1.15 : 1),
    phase: rng() * Math.PI * 2,
    weight: sp.wMin + rng() * (sp.wMax - sp.wMin),
    curious: 0, hooked: false, gone: false
  };
}

function fishValue(f) {
  const mid = (f.sp.wMin + f.sp.wMax) / 2;
  return Math.max(1, Math.round(f.sp.coins * (0.55 + 0.45 * (f.weight / mid))));
}
