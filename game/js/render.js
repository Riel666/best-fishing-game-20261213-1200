// Painting the dusk: sky, pier, lantern light on water, the shoal below,
// the angler and rod above, and every panel the ledger needs.
"use strict";

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return "rgb(" + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",") + ")";
}

function drawSky(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, 400);
  grad.addColorStop(0, mix("#3a5a8c", "#0d1633", g.dusk));
  grad.addColorStop(0.55, mix("#e8906a", "#3a3568", g.dusk));
  grad.addColorStop(1, mix("#ffc98a", "#8a5a7a", g.dusk));
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 400);
  if (g.dusk > 0.35) {
    ctx.fillStyle = "rgba(255,255,240," + ((g.dusk - 0.35) * 1.4) + ")";
    for (const s of g.stars) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill(); }
  }
  // low sun becoming moon
  const sx = 1050, sy = lerp(300, 120, g.dusk);
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
  glow.addColorStop(0, mix("#fff2c8", "#e8ecff", g.dusk));
  glow.addColorStop(0.25, "rgba(255,190,110," + (0.55 - g.dusk * 0.3) + ")");
  glow.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = glow; ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.fillStyle = mix("#ffe9b0", "#f2f4ff", g.dusk);
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 6.29); ctx.fill();
  // far hills and pine shore
  ctx.fillStyle = mix("#4a5a78", "#1a2440", g.dusk);
  ctx.beginPath(); ctx.moveTo(0, 372);
  ctx.lineTo(180, 300); ctx.lineTo(360, 352); ctx.lineTo(560, 292); ctx.lineTo(780, 356);
  ctx.lineTo(980, 306); ctx.lineTo(1280, 360); ctx.lineTo(1280, 372); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix("#2e4a3e", "#12241e", g.dusk);
  for (let i = 0; i < 26; i++) {
    const x = 20 + i * 50 + (i % 3) * 9, h = 34 + (i % 5) * 9;
    ctx.beginPath(); ctx.moveTo(x, 374); ctx.lineTo(x + 11, 374 - h); ctx.lineTo(x + 22, 374); ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, WATER.y0, 0, 800);
  grad.addColorStop(0, mix("#3d7ea6", "#1d3a63", g.dusk));
  grad.addColorStop(0.4, mix("#2a5f86", "#162e52", g.dusk));
  grad.addColorStop(1, mix("#173f5e", "#0a1e38", g.dusk));
  ctx.fillStyle = grad; ctx.fillRect(0, WATER.y0, 1280, 800 - WATER.y0);
  // sun / moon glitter path
  ctx.fillStyle = "rgba(255,214,140," + (0.35 - g.dusk * 0.15) + ")";
  for (let i = 0; i < 46; i++) {
    const y = WATER.y0 + 8 + i * 9, w = 26 + (i * 37 % 90), x = 1050 - w / 2 + Math.sin(g.t * 1.4 + i * 2.1) * 16;
    ctx.fillRect(x, y, w, 2.4);
  }
  // light rays under the surface
  ctx.fillStyle = "rgba(180,225,255,0.07)";
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 190 + Math.sin(g.t * 0.4 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x, WATER.y0); ctx.lineTo(x + 52, WATER.y0);
    ctx.lineTo(x + 130, 800); ctx.lineTo(x + 30, 800); ctx.closePath(); ctx.fill();
  }
  // depth bands the angler reads
  ctx.font = "13px Georgia"; ctx.fillStyle = "rgba(220,240,255,0.5)";
  ctx.fillText("shallows · minnow, perch", 364, 452);
  ctx.fillText("mid-water · dace, pike, koi", 364, 600);
  ctx.fillText("the deep · eel, sturgeon", 364, 752);
  ctx.strokeStyle = "rgba(220,240,255,0.14)"; ctx.setLineDash([6, 8]);
  for (const y of [510, 668]) { ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(1272, y); ctx.stroke(); }
  ctx.setLineDash([]);
  // bubbles and ripples
  ctx.strokeStyle = "rgba(210,240,255,0.55)"; ctx.lineWidth = 1.2;
  for (const b of g.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
  for (const r of g.ripples) {
    ctx.strokeStyle = "rgba(255,255,255," + Math.max(0, 0.6 - r.age * 0.5) + ")";
    ctx.beginPath(); ctx.ellipse(r.x, WATER.y0 + 6, 12 + r.age * 46, 3 + r.age * 9, 0, 0, 6.29); ctx.stroke();
  }
  // weed beds
  ctx.strokeStyle = mix("#2e7a5a", "#1c4a3a", g.dusk); ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const x = 340 + i * 60 + (i % 4) * 13, h = 52 + (i % 5) * 17;
    ctx.beginPath(); ctx.moveTo(x, 798);
    ctx.quadraticCurveTo(x + Math.sin(g.t + i) * 9, 798 - h * 0.6, x + Math.sin(g.t * 0.8 + i * 2) * 14, 798 - h);
    ctx.stroke();
  }
}

function drawFishShape(ctx, f, t) {
  const L = 54 * f.size, H = 21 * f.size, wag = Math.sin(t * 6 + f.phase) * 0.16;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
  ctx.fillStyle = f.sp.color;
  ctx.beginPath(); // tail
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.72, -H * (0.85 + wag)); ctx.lineTo(-L * 0.66, 0); ctx.lineTo(-L * 0.72, H * (0.85 - wag));
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // body
  ctx.moveTo(-L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.1, -H, L * 0.34, -H * 0.62);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.34, H * 0.62);
  ctx.quadraticCurveTo(-L * 0.1, H, -L * 0.48, 0);
  ctx.fill();
  ctx.fillStyle = f.sp.belly;
  ctx.beginPath(); ctx.ellipse(L * 0.02, H * 0.34, L * 0.34, H * 0.42, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)"; // gill + stripes
  ctx.beginPath(); ctx.ellipse(L * 0.22, 0, 3.2 * f.size, H * 0.62, 0.25, 0, 6.29); ctx.fill();
  for (let i = 0; i < 3; i++) ctx.fillRect(-L * 0.28 + i * L * 0.17, -H * 0.72, 3.4 * f.size, H * 1.3);
  ctx.fillStyle = f.sp.color; // dorsal fin
  ctx.beginPath(); ctx.moveTo(-L * 0.16, -H * 0.8); ctx.lineTo(L * 0.04, -H * 1.35); ctx.lineTo(L * 0.16, -H * 0.72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#14202e";
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.18, 3.1 * f.size, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(L * 0.39, -H * 0.24, 1.1 * f.size, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawPier(ctx, g) {
  // posts into the water
  ctx.fillStyle = "#4a3421";
  for (const x of [70, 190, 300]) ctx.fillRect(x, 372, 17, 330);
  ctx.fillStyle = "#5d422a";
  for (let i = 0; i < 9; i++) ctx.fillRect(28 + i * 36, 344, 32, 15);
  ctx.fillStyle = "#6e4f30"; ctx.fillRect(18, 338, 330, 10);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(28 + i * 36, 344); ctx.lineTo(28 + i * 36, 359); ctx.stroke(); }
  // lantern posts with warm halos
  for (const x of [66, 322]) {
    ctx.fillStyle = "#3a2a18"; ctx.fillRect(x, 232, 8, 112);
    const halo = ctx.createRadialGradient(x + 4, 218, 3, x + 4, 218, 92);
    halo.addColorStop(0, "rgba(255,196,92,0.85)"); halo.addColorStop(1, "rgba(255,196,92,0)");
    ctx.fillStyle = halo; ctx.fillRect(x - 90, 124, 188, 188);
    ctx.fillStyle = "#2c2012"; ctx.fillRect(x - 8, 196, 24, 34);
    ctx.fillStyle = "#ffd97a"; ctx.fillRect(x - 4, 201, 16, 24);
    ctx.fillStyle = "#2c2012"; ctx.beginPath(); ctx.moveTo(x - 11, 196); ctx.lineTo(x + 4, 182); ctx.lineTo(x + 19, 196); ctx.closePath(); ctx.fill();
  }
  // crate, bucket, coiled rope: the day's tackle
  ctx.fillStyle = "#7a5a34"; ctx.fillRect(52, 300, 52, 40);
  ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3; ctx.strokeRect(52, 300, 52, 40);
  ctx.beginPath(); ctx.moveTo(52, 300); ctx.lineTo(104, 340); ctx.moveTo(104, 300); ctx.lineTo(52, 340); ctx.stroke();
  ctx.fillStyle = "#8a97a8"; ctx.beginPath(); ctx.moveTo(118, 306); ctx.lineTo(152, 306); ctx.lineTo(147, 340); ctx.lineTo(123, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b9c8e8"; ctx.beginPath(); ctx.ellipse(135, 307, 17, 4, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(232, 334, 24, 7, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(232, 330, 17, 5, 0, 0, 6.29); ctx.stroke();
}

function rodTip(g) {
  const bend = g.mode === "fight" ? g.tension * 46 : g.mode === "charging" ? g.power * 22 : 6;
  return { x: 372 - bend * 0.35, y: 196 + bend };
}

function drawAngler(ctx, g) {
  const bob = Math.sin(g.t * 1.6) * 1.6;
  ctx.save(); ctx.translate(196, 338 + bob);
  ctx.fillStyle = "#33415e"; ctx.fillRect(-13, -58, 11, 58); ctx.fillRect(4, -58, 11, 58); // legs
  ctx.fillStyle = "#22202a"; ctx.fillRect(-16, -4, 17, 6); ctx.fillRect(3, -4, 17, 6);   // boots
  ctx.fillStyle = "#b8523e"; // coat
  ctx.beginPath(); ctx.moveTo(-19, -56); ctx.lineTo(-15, -118); ctx.quadraticCurveTo(0, -128, 17, -116);
  ctx.lineTo(21, -56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c230"; ctx.fillRect(-16, -92, 34, 7); // scarf band
  ctx.fillStyle = "#e8b48c"; ctx.beginPath(); ctx.arc(2, -136, 15, 0, 6.29); ctx.fill(); // head
  ctx.fillStyle = "#5d422a"; ctx.beginPath(); ctx.ellipse(2, -147, 26, 6, 0, 0, 6.29); ctx.fill(); // hat brim
  ctx.fillRect(-13, -166, 30, 20);
  ctx.fillStyle = "#d9a441"; ctx.fillRect(-13, -152, 30, 5);
  ctx.strokeStyle = "#b8523e"; ctx.lineWidth = 11; ctx.lineCap = "round"; // arms to the rod
  ctx.beginPath(); ctx.moveTo(12, -108); ctx.lineTo(48, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -96); ctx.lineTo(38, -76); ctx.stroke();
  ctx.fillStyle = "#e8b48c"; ctx.beginPath(); ctx.arc(48, -88, 6, 0, 6.29); ctx.fill();
  ctx.restore();
  // rod, bent by the fight
  const tip = rodTip(g), hand = { x: 244, y: 250 + bob };
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hand.x - 26, hand.y + 16);
  ctx.quadraticCurveTo(320, 208 + (g.mode === "fight" ? g.tension * 30 : 4), tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = "#d9a441"; ctx.beginPath(); ctx.arc(hand.x + 4, hand.y + 8, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#8a97a8"; ctx.beginPath(); ctx.arc(hand.x + 4, hand.y + 8, 3.4, 0, 6.29); ctx.fill();
}

function drawLine(ctx, g) {
  const tip = rodTip(g);
  if (g.mode === "ready" || g.mode === "charging" || g.mode === "ledger") {
    const sway = Math.sin(g.t * 2.2) * 7;
    ctx.strokeStyle = "rgba(240,248,255,0.85)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 26, tip.y + 66, tip.x + 34 + sway, tip.y + 118); ctx.stroke();
    ctx.fillStyle = "#e84a3c"; ctx.beginPath(); ctx.arc(tip.x + 34 + sway, tip.y + 122, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(tip.x + 28 + sway, tip.y + 120, 12, 4);
    if (g.mode === "charging") { // aim arc preview
      ctx.strokeStyle = "rgba(255,217,122,0.75)"; ctx.setLineDash([5, 7]); ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, x = lerp(tip.x, g.aimX, u), y = lerp(tip.y, WATER.y0 + 14, u) - Math.sin(u * Math.PI) * (90 + g.power * 130);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "#ffd97a"; ctx.beginPath(); ctx.ellipse(g.aimX, WATER.y0 + 14, 26, 7, 0, 0, 6.29); ctx.stroke();
    }
    return;
  }
  if (!g.bobber) return;
  const target = g.mode === "fight" && g.hookFish ? { x: g.hookFish.x, y: g.hookFish.y - 6 } : g.bobber;
  ctx.strokeStyle = g.mode === "fight" && g.tension > 0.8 ? "#ff8a7a" : "rgba(240,248,255,0.9)";
  ctx.lineWidth = g.mode === "fight" ? 2.2 : 1.6;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = g.mode === "fight" ? 8 : 54;
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.min(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (g.mode !== "fight") {
    const sinkY = g.bobber.y + g.bobber.sink * 12;
    ctx.fillStyle = "#e84a3c"; ctx.beginPath(); ctx.arc(g.bobber.x, sinkY, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(g.bobber.x - 7, sinkY - 2, 14, 4);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(g.bobber.x, WATER.y0 + 12, 20 + Math.sin(g.t * 3) * 4, 5, 0, 0, 6.29); ctx.stroke();
    // hook + bait below the bobber, where the fish decide
    const hy = WATER.y0 + 58 + g.bobber.sink * 30;
    ctx.strokeStyle = "rgba(240,248,255,0.55)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(g.bobber.x, sinkY + 6); ctx.lineTo(g.bobber.x, hy); ctx.stroke();
    ctx.fillStyle = g.baitTier === 2 ? "#e8ecff" : g.baitTier === 1 ? "#b8ff9a" : "#f2e3c2";
    ctx.beginPath(); ctx.arc(g.bobber.x, hy + 4, 5.5, 0, 6.29); ctx.fill();
    if (g.baitTier > 0) {
      const halo = ctx.createRadialGradient(g.bobber.x, hy + 4, 2, g.bobber.x, hy + 4, 34);
      halo.addColorStop(0, "rgba(190,255,170,0.5)"); halo.addColorStop(1, "rgba(190,255,170,0)");
      ctx.fillStyle = halo; ctx.fillRect(g.bobber.x - 36, hy - 32, 72, 72);
    }
  }
  if (g.mode === "bite") {
    ctx.font = "bold 54px Georgia"; ctx.fillStyle = "#ffd97a";
    ctx.strokeStyle = "#7a2e1e"; ctx.lineWidth = 5;
    const bx = g.bobber.x - 8, by = WATER.y0 - 34 + Math.sin(g.t * 14) * 4;
    ctx.strokeText("!", bx, by); ctx.fillText("!", bx, by);
  }
}

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = "rgba(16,24,43," + (alpha || 0.82) + ")";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(217,164,65,0.85)"; ctx.lineWidth = 2; ctx.stroke();
}

function drawHud(ctx, g) {
  panel(ctx, 18, 16, 520, 86);
  ctx.fillStyle = "#ffd97a"; ctx.font = "bold 30px Georgia";
  ctx.fillText("Lantern Pier", 36, 52);
  ctx.font = "16px Georgia"; ctx.fillStyle = "#e8dcc0";
  ctx.fillText("one dusk · one line · a ledger of fish", 36, 78);
  ctx.font = "bold 19px Georgia"; ctx.fillStyle = "#fff3cf";
  ctx.fillText("🐟 " + g.caught + " caught", 330, 50);
  ctx.fillText("🪙 " + g.coins, 452, 50);
  ctx.font = "15px Georgia"; ctx.fillStyle = "#c9d4e8";
  ctx.fillText("best " + g.bestKg.toFixed(1) + " kg · escaped " + g.escaped, 330, 78);
  // dusk clock
  panel(ctx, 1036, 16, 226, 86);
  ctx.fillStyle = "#ffd97a"; ctx.font = "bold 17px Georgia";
  ctx.fillText(g.dusk < 0.45 ? "☀ late afternoon" : g.dusk < 0.8 ? "🌇 dusk" : "🌙 night fishing", 1054, 46);
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(1054, 58, 190, 12);
  const dg = ctx.createLinearGradient(1054, 0, 1244, 0);
  dg.addColorStop(0, "#ffc98a"); dg.addColorStop(0.6, "#e86a8a"); dg.addColorStop(1, "#3a4a8c");
  ctx.fillStyle = dg; ctx.fillRect(1054, 58, 190 * Math.min(1, g.dusk), 12);
  ctx.font = "14px Georgia"; ctx.fillStyle = "#e8dcc0";
  ctx.fillText("bait: " + BAITS[g.baitTier].name + "  (B)", 1054, 90);
  // message bar
  panel(ctx, 330, 108, 620, 40, 0.7);
  ctx.font = "17px Georgia"; ctx.fillStyle = "#fff3cf"; ctx.textAlign = "center";
  ctx.fillText(g.message, 640, 134); ctx.textAlign = "left";
  // mini ledger, always visible: what the day was worth so far
  panel(ctx, 1006, 470, 256, 196, 0.78);
  ctx.fillStyle = "#ffd97a"; ctx.font = "bold 17px Georgia";
  ctx.fillText("📒 Today's ledger", 1022, 498);
  ctx.font = "15px Georgia";
  if (!g.ledger.length) { ctx.fillStyle = "#c9d4e8"; ctx.fillText("no fish yet — cast!", 1022, 526); }
  g.ledger.slice(0, 5).forEach((e, i) => {
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(1030, 520 + i * 26, 5, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e8dcc0";
    ctx.fillText(e.name + " " + e.kg.toFixed(1) + "kg", 1044, 526 + i * 26);
    ctx.fillStyle = "#ffd97a"; ctx.fillText("+" + e.coins, 1216, 526 + i * 26);
  });
  ctx.fillStyle = "#c9d4e8"; ctx.font = "13px Georgia";
  ctx.fillText("L — full ledger & shop", 1022, 652);
}

function drawMeters(ctx, g) {
  if (g.mode === "charging") {
    panel(ctx, 440, 640, 400, 74);
    ctx.fillStyle = "#ffd97a"; ctx.font = "bold 17px Georgia";
    ctx.fillText("CAST POWER — release to throw", 462, 668);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(462, 680, 356, 18);
    const pg = ctx.createLinearGradient(462, 0, 818, 0);
    pg.addColorStop(0, "#7ac74f"); pg.addColorStop(0.65, "#ffd97a"); pg.addColorStop(1, "#e84a3c");
    ctx.fillStyle = pg; ctx.fillRect(462, 680, 356 * g.power, 18);
  }
  if (g.mode === "fight" && g.hookFish) {
    panel(ctx, 380, 612, 520, 118);
    ctx.fillStyle = "#ffd97a"; ctx.font = "bold 19px Georgia";
    ctx.fillText("🎣 " + g.hookFish.sp.name + " · " + g.hookFish.weight.toFixed(1) + " kg · " + g.hookFish.sp.rarity, 402, 642);
    ctx.font = "15px Georgia"; ctx.fillStyle = "#e8dcc0";
    ctx.fillText("line tension — hold to reel, ease off in the red", 402, 664);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(402, 674, 476, 17);
    ctx.fillStyle = g.tension > 0.8 ? "#e84a3c" : g.tension > 0.58 ? "#f2a03c" : "#7ac74f";
    ctx.fillRect(402, 674, 476 * Math.min(1, g.tension), 17);
    ctx.strokeStyle = "#e84a3c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(402 + 476 * 0.8, 672); ctx.lineTo(402 + 476 * 0.8, 693); ctx.stroke();
    ctx.fillStyle = "#c9d4e8"; ctx.font = "14px Georgia";
    ctx.fillText("reeled in " + Math.round(g.reelDist * 100) + "% · line strain " + Math.round(g.strain * 100) + "%", 402, 714);
  }
  if (g.banner) {
    panel(ctx, 390, 196, 500, 104, 0.9);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd97a"; ctx.font = "bold 30px Georgia";
    ctx.fillText(g.banner.title, 640, 240);
    ctx.font = "18px Georgia"; ctx.fillStyle = "#fff3cf";
    ctx.fillText(g.banner.sub, 640, 272);
    ctx.textAlign = "left";
  }
}

function drawLedger(ctx, g) {
  ctx.fillStyle = "rgba(8,12,24,0.55)"; ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 300, 92, 680, 616, 0.96);
  ctx.fillStyle = "#ffd97a"; ctx.font = "bold 32px Georgia";
  ctx.fillText("📒 The Pier Ledger & Shop", 340, 148);
  ctx.font = "17px Georgia"; ctx.fillStyle = "#e8dcc0";
  ctx.fillText(g.caught + " fish caught · " + g.escaped + " escaped · best " + g.bestKg.toFixed(1) + " kg · 🪙 " + g.coins + " coins", 340, 180);
  ctx.font = "bold 19px Georgia"; ctx.fillStyle = "#ffd97a";
  ctx.fillText("Today's catch — what the day was worth", 340, 222);
  ctx.font = "16px Georgia";
  if (!g.ledger.length) { ctx.fillStyle = "#c9d4e8"; ctx.fillText("Nothing yet. The fish are waiting.", 340, 252); }
  g.ledger.slice(0, 6).forEach((e, i) => {
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(350, 246 + i * 28, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e8dcc0";
    ctx.fillText(e.name + " — " + e.kg.toFixed(1) + " kg (" + e.rarity + ")", 368, 252 + i * 28);
    ctx.fillStyle = "#ffd97a"; ctx.fillText("+" + e.coins + " 🪙", 856, 252 + i * 28);
  });
  ctx.font = "bold 19px Georgia"; ctx.fillStyle = "#ffd97a";
  ctx.fillText("Shop — press 1-5 to buy", 340, 452);
  SHOP.forEach((item, i) => {
    const y = 486 + i * 40, owned = ownedLabel(g, item);
    ctx.fillStyle = owned ? "rgba(122,199,79,0.16)" : "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.roundRect(340, y - 24, 600, 34, 8); ctx.fill();
    ctx.font = "bold 16px Georgia"; ctx.fillStyle = owned ? "#a8e08a" : "#fff3cf";
    ctx.fillText((i + 1) + ". " + item.name, 356, y);
    ctx.font = "14px Georgia"; ctx.fillStyle = "#c9d4e8";
    ctx.fillText(item.note, 580, y);
    ctx.font = "bold 16px Georgia"; ctx.fillStyle = owned ? "#a8e08a" : "#ffd97a";
    ctx.fillText(owned ? "owned ✓" : item.cost + " 🪙", 856, y);
  });
  ctx.font = "15px Georgia"; ctx.fillStyle = "#e8dcc0";
  ctx.fillText("L or ESC — back to the pier", 340, 692);
}

function render(ctx, g) {
  drawSky(ctx, g);
  drawWater(ctx, g);
  for (const f of g.fish) if (!f.gone) drawFishShape(ctx, f, g.t);
  drawPier(ctx, g);
  drawAngler(ctx, g);
  drawLine(ctx, g);
  drawHud(ctx, g);
  drawMeters(ctx, g);
  if (g.mode === "ledger") drawLedger(ctx, g);
}
