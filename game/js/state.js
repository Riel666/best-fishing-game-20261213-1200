// One dusk on the pier: clock, coins, bait, line strength, the catch ledger,
// and the deterministic scenes the screenshots are taken from.
"use strict";

const SHOP = [
  { id: "bait1", name: "Glow Worm bait",  cost: 25, note: "draws pike + ember koi" },
  { id: "bait2", name: "Moon Moth bait",  cost: 70, note: "draws eel, sturgeon, gilded carp" },
  { id: "line",  name: "Braided line",    cost: 40, note: "tension climbs 35% slower" },
  { id: "lantern", name: "Brass lantern", cost: 55, note: "fish gather, bites come sooner" },
  { id: "reel",  name: "Smooth reel",     cost: 45, note: "reels 30% faster" }
];

function newGame(seed) {
  const rng = mulberry(seed || 20261213);
  const g = {
    rng, t: 0, dusk: 0.12,               // 0 = late afternoon, 1 = full night
    mode: "ready",                        // ready|charging|casting|waiting|bite|fight|caught|ledger
    aimX: 880, power: 0, powerDir: 1,
    bobber: null, hookFish: null, biteTimer: 0, biteWindow: 0,
    tension: 0, strain: 0, reelDist: 0, fightT: 0,
    coins: 12, caught: 0, escaped: 0, bestKg: 0,
    baitTier: 0, baitOwned: [true, false, false],
    line: false, lantern: false, reel: false,
    ledger: [], banner: null, bannerT: 0, message: "Hold SPACE to charge your cast.",
    fish: [], bubbles: [], ripples: [], stars: []
  };
  for (let i = 0; i < 11; i++) g.fish.push(spawnFish(rng, 0, false));
  for (let i = 0; i < 90; i++) g.stars.push({ x: rng() * 1280, y: rng() * 300, r: 0.6 + rng() * 1.5, tw: rng() * 6.28 });
  for (let i = 0; i < 26; i++) g.bubbles.push({ x: WATER.x0 + rng() * (WATER.x1 - WATER.x0), y: WATER.y0 + rng() * (WATER.y1 - WATER.y0), r: 1 + rng() * 3, s: 8 + rng() * 18 });
  return g;
}

function logCatch(g, f) {
  const coins = fishValue(f);
  g.coins += coins; g.caught++;
  g.bestKg = Math.max(g.bestKg, f.weight);
  g.ledger.unshift({ name: f.sp.name, kg: f.weight, coins, rarity: f.sp.rarity, color: f.sp.color });
  if (g.ledger.length > 9) g.ledger.pop();
  return coins;
}

function buyItem(g, item) {
  if (g.coins < item.cost) { g.message = "Not enough coins for " + item.name + "."; return false; }
  if (item.id === "bait1" && g.baitOwned[1]) return false;
  if (item.id === "bait2" && g.baitOwned[2]) return false;
  if (item.id === "line" && g.line) return false;
  if (item.id === "lantern" && g.lantern) return false;
  if (item.id === "reel" && g.reel) return false;
  g.coins -= item.cost;
  if (item.id === "bait1") { g.baitOwned[1] = true; g.baitTier = 1; }
  if (item.id === "bait2") { g.baitOwned[2] = true; g.baitTier = 2; }
  if (item.id === "line") g.line = true;
  if (item.id === "lantern") g.lantern = true;
  if (item.id === "reel") g.reel = true;
  g.message = "Bought " + item.name + " for " + item.cost + " coins.";
  return true;
}

function ownedLabel(g, item) {
  if (item.id === "bait1") return g.baitOwned[1];
  if (item.id === "bait2") return g.baitOwned[2];
  if (item.id === "line") return g.line;
  if (item.id === "lantern") return g.lantern;
  if (item.id === "reel") return g.reel;
  return false;
}

// Deterministic scenes for the three screenshots: real game state, posed.
function shotScene(name) {
  const g = newGame(20261213);
  g.dusk = 0.55; g.coins = 86; g.caught = 7; g.escaped = 1; g.bestKg = 2.4;
  g.baitTier = 1; g.baitOwned = [true, true, false]; g.lantern = true;
  g.ledger = [
    { name: "Ember Koi", kg: 2.4, coins: 41, rarity: "rare", color: "#f2704d" },
    { name: "Reed Pike", kg: 2.1, coins: 24, rarity: "uncommon", color: "#6fae6a" },
    { name: "Moon Dace", kg: 1.2, coins: 12, rarity: "uncommon", color: "#b9c8e8" },
    { name: "Copper Perch", kg: 0.8, coins: 7, rarity: "common", color: "#e08a4c" },
    { name: "Lantern Minnow", kg: 0.2, coins: 2, rarity: "common", color: "#ffd97a" }
  ];
  const spots = [
    [0, 560, 430, 1, 1.0], [1, 760, 500, -1, 1.15], [2, 980, 560, 1, 1.0],
    [3, 640, 640, -1, 1.3], [4, 1080, 660, 1, 1.2], [0, 430, 520, 1, 0.85],
    [2, 860, 700, -1, 1.05], [1, 1180, 470, -1, 0.9], [4, 520, 720, 1, 1.1],
    [3, 1020, 740, -1, 1.35], [0, 700, 450, -1, 0.8]
  ];
  g.fish = spots.map(([si, x, y, dir, size], i) => ({
    sp: SPECIES[si], size, x, y, dir, speed: 20, phase: i * 1.7,
    weight: (SPECIES[si].wMin + SPECIES[si].wMax) / 2, curious: 0, hooked: false, gone: false
  }));
  if (name === "cover") {
    g.mode = "waiting";
    g.bobber = { x: 880, y: 386, sink: 0.25 };
    g.fish[1].x = 812; g.fish[1].y = 452; g.fish[1].curious = 1;
    g.message = "Something is circling the Glow Worm...";
  } else if (name === "fight") {
    g.mode = "fight"; g.dusk = 0.72;
    const f = g.fish[4]; f.sp = SPECIES[4]; f.x = 930; f.y = 590; f.size = 1.45; f.dir = -1; f.hooked = true; f.weight = 2.4;
    g.hookFish = f; g.bobber = { x: 930, y: 386, sink: 1 };
    g.tension = 0.62; g.strain = 0.3; g.reelDist = 0.45;
    g.message = "Ember Koi on the line — hold to reel, ease off in the red!";
  } else if (name === "ledger") {
    g.mode = "ledger"; g.dusk = 0.85; g.coins = 86;
    g.bobber = { x: 760, y: 386, sink: 0.2 };
    g.message = "The day's ledger: 7 fish, 86 coins, best 2.4 kg.";
  }
  return g;
}
