// Casting, waiting, the bite, and the fight: input, the update loop,
// WebAudio plinks, and the ?shot= scenes the screenshots come from.
"use strict";

const cv = document.getElementById("cv");
const ctx = cv.getContext("2d");
const shot = new URLSearchParams(location.search).get("shot");
let g = shot ? shotScene(shot) : newGame(20261213);
let holding = false, audio = null;

function tone(freq, dur, type, gain) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    gn.gain.setValueAtTime(gain || 0.06, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(gn); gn.connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* silent pier */ }
}
const sfx = {
  cast: () => tone(520, 0.18, "sine", 0.04),
  splash: () => { tone(180, 0.22, "triangle", 0.07); tone(320, 0.14, "sine", 0.04); },
  bite: () => { tone(880, 0.12, "square", 0.035); setTimeout(() => tone(1174, 0.16, "square", 0.035), 110); },
  catch: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.06), i * 95)),
  snap: () => tone(120, 0.3, "sawtooth", 0.05),
  coin: () => tone(1568, 0.12, "sine", 0.045)
};

function press() {
  if (g.mode === "ready") { g.mode = "charging"; g.power = 0; g.powerDir = 1; g.message = "Charging… release to cast toward the ring."; }
  else if (g.mode === "bite") hookFish();
  else if (g.mode === "waiting") { g.mode = "ready"; g.bobber = null; g.message = "Reeled in empty. Cast again."; }
}
function release() {
  if (g.mode !== "charging") return;
  const tip = rodTip(g);
  g.mode = "casting"; g.castT = 0;
  g.castFrom = { x: tip.x + 34, y: tip.y + 118 };
  g.castTo = { x: Math.max(380, Math.min(1240, g.aimX * (0.55 + g.power * 0.55))), y: WATER.y0 + 14 };
  g.message = "Cast away…";
  sfx.cast();
}
function hookFish() {
  const f = g.hookFish;
  if (!f) return;
  f.hooked = true; g.mode = "fight"; g.tension = 0.35; g.strain = 0; g.reelDist = 0; g.fightT = 0;
  g.message = f.sp.name + " on the line — hold to reel, ease off in the red!";
  tone(700, 0.15, "triangle", 0.06);
}
function landFish() {
  const f = g.hookFish, coins = logCatch(g, f);
  f.gone = true; g.hookFish = null; g.bobber = null; g.mode = "ready";
  g.banner = { title: "🎣 " + f.sp.name + " — " + f.weight.toFixed(1) + " kg!", sub: "+" + coins + " coins · " + g.caught + " caught today · L for the ledger" };
  g.bannerT = 3.2; g.message = "Landed it. Cast again, or press L for ledger & shop.";
  sfx.catch(); setTimeout(sfx.coin, 420);
  g.fish.push(spawnFish(g.rng, g.baitTier, g.lantern));
}
function loseFish(why) {
  const f = g.hookFish;
  if (f) { f.hooked = false; f.dir = f.x < 760 ? 1 : -1; f.speed = 90; }
  g.escaped++; g.hookFish = null; g.bobber = null; g.mode = "ready";
  g.banner = { title: why, sub: (f ? f.sp.name : "The fish") + " got away · " + g.escaped + " escaped today" };
  g.bannerT = 2.6; g.message = "Cast again — the dusk is not over.";
  sfx.snap();
}

function update(dt) {
  g.t += dt;
  if (!shot) g.dusk = Math.min(1, g.dusk + dt / 420);
  if (g.bannerT > 0) { g.bannerT -= dt; if (g.bannerT <= 0) g.banner = null; }
  for (const b of g.bubbles) { b.y -= b.s * dt; if (b.y < WATER.y0 + 16) { b.y = 790; b.x = WATER.x0 + g.rng() * (WATER.x1 - WATER.x0); } }
  for (const r of g.ripples) r.age += dt;
  g.ripples = g.ripples.filter(r => r.age < 1.4);

  // the shoal drifts, turns at the edges, and gathers under lantern light
  for (const f of g.fish) {
    if (f.gone || f.hooked) continue;
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(g.t * 1.3 + f.phase) * 7 * dt;
    if (f.x < WATER.x0 + 46) f.dir = 1;
    if (f.x > WATER.x1 - 46) f.dir = -1;
    if (g.lantern && f.x > 900) f.dir = -1;
    f.speed = Math.max(14, f.speed - 30 * dt);
  }

  if (g.mode === "charging") {
    g.power += g.powerDir * dt * 0.85;
    if (g.power > 1) { g.power = 1; g.powerDir = -1; }
    if (g.power < 0) { g.power = 0; g.powerDir = 1; }
  }
  if (g.mode === "casting") {
    g.castT += dt * 1.5;
    const u = Math.min(1, g.castT);
    g.bobber = {
      x: lerp(g.castFrom.x, g.castTo.x, u),
      y: lerp(g.castFrom.y, g.castTo.y, u) - Math.sin(u * Math.PI) * 150,
      sink: 0
    };
    if (u >= 1) {
      g.mode = "waiting"; g.biteTimer = 1.6 + g.rng() * 3.4 / BAITS[g.baitTier].lure;
      g.ripples.push({ x: g.bobber.x, age: 0 });
      g.message = "Waiting… watch the bobber. Press SPACE to reel in empty.";
      sfx.splash();
    }
  }
  if (g.mode === "waiting" && g.bobber) {
    g.bobber.sink = Math.max(0, g.bobber.sink - dt * 2);
    // nearest eligible fish turns curious and circles the bait
    let near = null, nd = 1e9;
    for (const f of g.fish) {
      if (f.gone || f.sp.bait > g.baitTier) continue;
      const d = Math.hypot(f.x - g.bobber.x, (f.y - (WATER.y0 + 62)) * 0.7);
      if (d < nd) { nd = d; near = f; }
    }
    if (near && nd < 330) {
      near.curious = 1;
      const tx = g.bobber.x + Math.sin(g.t * 1.8) * 54, ty = WATER.y0 + 78 + Math.cos(g.t * 1.8) * 16;
      near.x += (tx - near.x) * dt * 0.55;
      near.y += (ty - near.y) * dt * 0.55;
      near.dir = tx >= near.x ? 1 : -1;
      if (nd < 150) g.message = "Something is circling the " + BAITS[g.baitTier].name + "…";
    }
    g.biteTimer -= dt * (nd < 170 ? 1.5 : 0.55);
    if (g.biteTimer <= 0 && near) {
      g.mode = "bite"; g.hookFish = near; g.biteWindow = 0.85; g.bobber.sink = 1;
      g.ripples.push({ x: g.bobber.x, age: 0 });
      g.message = "BITE! Press SPACE / click NOW to hook it!";
      sfx.bite();
    } else if (g.biteTimer <= -6) {
      g.mode = "ready"; g.bobber = null; g.message = "No takers there. Try deeper water or better bait (B).";
    }
  }
  if (g.mode === "bite") {
    g.biteWindow -= dt;
    if (g.bobber) g.bobber.sink = 1;
    if (g.biteWindow <= 0) {
      g.hookFish = null; g.mode = "waiting"; g.biteTimer = 2 + g.rng() * 3;
      g.message = "Too slow — it spat the hook. Wait for the next bite…";
    }
  }
  if (g.mode === "fight" && g.hookFish) {
    const f = g.hookFish;
    g.fightT += dt;
    const run = Math.max(0, Math.sin(g.fightT * (1.1 + f.sp.fight)) + Math.sin(g.fightT * 2.7) * 0.5);
    if (holding) {
      g.tension += dt * (0.34 + f.sp.fight * 0.3 + run * 0.34) * (g.line ? 0.65 : 1);
      g.reelDist += dt * 0.085 * (g.reel ? 1.3 : 1) * (1.25 - f.sp.fight * 0.35);
    } else {
      g.tension -= dt * 0.55;
      g.reelDist -= dt * 0.02 * run;
    }
    g.tension = Math.max(0.05, Math.min(1.15, g.tension));
    g.reelDist = Math.max(0, Math.min(1, g.reelDist));
    if (g.tension > 0.86) g.strain += dt * (g.tension - 0.8) * 2.4;
    else g.strain = Math.max(0, g.strain - dt * 0.25);
    // fish thrashes toward deep water, drawn in as you reel
    const tx = lerp(980, 430, g.reelDist) + Math.sin(g.fightT * 3.1) * 66 * run;
    const ty = lerp(640, WATER.y0 + 66, g.reelDist) + Math.cos(g.fightT * 2.3) * 26;
    f.x += (tx - f.x) * dt * 2.2; f.y += (ty - f.y) * dt * 2.2;
    f.dir = Math.sin(g.fightT * 3.1) > 0 ? 1 : -1;
    if (g.rng() < dt * 2.2) g.ripples.push({ x: f.x, age: 0 });
    if (g.strain >= 1) loseFish("💥 The line snapped!");
    else if (g.reelDist >= 1) landFish();
    else if (g.fightT > 46) loseFish("🌙 It shook free in the dark…");
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else { g.t += dt; }
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

cv.addEventListener("mousemove", e => {
  const r = cv.getBoundingClientRect();
  g.aimX = Math.max(400, Math.min(1240, (e.clientX - r.left) * 1280 / r.width));
});
cv.addEventListener("mousedown", () => { holding = true; press(); });
window.addEventListener("mouseup", () => { holding = false; release(); });
window.addEventListener("keydown", e => {
  if (e.repeat) return;
  if (e.code === "Space") { e.preventDefault(); holding = true; press(); }
  if (e.code === "ArrowLeft") g.aimX = Math.max(400, g.aimX - 36);
  if (e.code === "ArrowRight") g.aimX = Math.min(1240, g.aimX + 36);
  if (e.code === "KeyB") {
    for (let i = 1; i <= 3; i++) { const n = (g.baitTier + i) % 3; if (g.baitOwned[n]) { g.baitTier = n; break; } }
    g.message = "Bait: " + BAITS[g.baitTier].name + " — " + BAITS[g.baitTier].note + ".";
  }
  if (e.code === "KeyL" || e.code === "Escape") {
    g.mode = g.mode === "ledger" ? "ready" : "ledger";
    if (g.mode === "ready") g.message = "Back on the pier. Hold SPACE to cast.";
  }
  if (g.mode === "ledger" && /^Digit[1-5]$/.test(e.code)) {
    if (buyItem(g, SHOP[Number(e.code.slice(5)) - 1])) sfx.coin();
  }
  if (e.code === "KeyR") { g = newGame(20261213 + Math.floor(Math.random() * 9999)); holding = false; }
});
window.addEventListener("keyup", e => {
  if (e.code === "Space") { holding = false; release(); }
});
