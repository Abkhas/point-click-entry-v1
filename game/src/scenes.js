// Toko Kelontong Ajaib — The Little Magic Shop — scenes.
// One job: paint the two scenes, Nia and Kiko. All art is code: no images,
// no network. The firefly jars are the brightest region of every frame —
// warm amber and green glow against deep teal dusk — so the cover never
// compresses to black and the shopkeeper reads by silhouette at 300 px.
import { PALETTE, CONFIG } from './config.js';

// Deterministic flicker: seeded, so the same state paints the same frame twice.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plate(ctx, x, y, text, font, fg, bg) {
  ctx.font = font;
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y, w, 26, 4);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 14);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// Nia, the shopkeeper: bun, shawl, apron. She reads by silhouette — the bun
// on top, the shawl's triangle, the apron's pale panel are the tells.
export function drawNia(ctx, x, y, facing, t) {
  const bob = Math.sin(t * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Long skirt / dress under the counter line.
  ctx.fillStyle = '#5e3a5a';
  rr(ctx, -30, -96, 60, 96, 12);
  ctx.fill();
  // Apron: pale panel over the dress.
  ctx.fillStyle = PALETTE.apron;
  ctx.beginPath();
  ctx.moveTo(-20, -92); ctx.lineTo(20, -92); ctx.lineTo(14, -30); ctx.lineTo(-14, -30);
  ctx.closePath(); ctx.fill();
  // Shawl: deep red triangle over the shoulders.
  ctx.fillStyle = PALETTE.shawl;
  ctx.beginPath();
  ctx.moveTo(-30, -96); ctx.lineTo(30, -96); ctx.lineTo(0, -58);
  ctx.closePath(); ctx.fill();
  // Arms: one resting on the counter, one toward the scale.
  ctx.strokeStyle = '#5e3a5a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -88); ctx.lineTo(-40, -48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -88); ctx.lineTo(52, -58); ctx.lineTo(72, -56); ctx.stroke();
  ctx.fillStyle = '#e8b48f';
  ctx.beginPath(); ctx.arc(-42, -46, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(74, -56, 7, 0, Math.PI * 2); ctx.fill();
  // Head + bun.
  ctx.fillStyle = '#e8b48f';
  ctx.beginPath(); ctx.arc(0, -118, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(0, -124, 19, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -140, 9, 0, Math.PI * 2); ctx.fill();
  // One warm eye, looking at the customer.
  ctx.fillStyle = '#241812';
  ctx.beginPath(); ctx.arc(8, -118, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Kiko, the orange cat: curled on the counter, tail flicking, always watching.
export function drawKiko(ctx, x, y, t, purring) {
  const tail = Math.sin(t * 2.2) * 6;
  ctx.save();
  ctx.translate(x, y);
  // Tail, curled around the body.
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 6);
  ctx.quadraticCurveTo(-52, 14 + tail, -40, -12 + tail);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Cream belly patch.
  ctx.fillStyle = PALETTE.catCream;
  ctx.beginPath(); ctx.ellipse(4, 6, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Head, ears, stripes.
  ctx.beginPath(); ctx.arc(30, -16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath(); ctx.moveTo(20, -28); ctx.lineTo(24, -40); ctx.lineTo(30, -28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(34, -30); ctx.lineTo(40, -40); ctx.lineTo(44, -28); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b06a28';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(2, -6); ctx.stroke();
  // Eye: open and watching, half-closed when purring.
  ctx.fillStyle = '#241812';
  if (purring) {
    ctx.beginPath(); ctx.moveTo(34, -16); ctx.lineTo(42, -16); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(38, -16, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Purr marks when he approves.
  if (purring) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText('♪', 52, -34);
  }
  ctx.restore();
}

function drawFireflyJar(ctx, x, y, r, t, seed, bright) {
  // The brightest region of the frame: green-gold glow, then glass, then flies.
  const glow = ctx.createRadialGradient(x, y, 4, x, y, r + 46);
  glow.addColorStop(0, bright ? 'rgba(200, 255, 122, 0.75)' : 'rgba(200, 255, 122, 0.45)');
  glow.addColorStop(0.6, 'rgba(200, 255, 122, 0.16)');
  glow.addColorStop(1, 'rgba(200, 255, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r - 50, y - r - 50, r * 2 + 100, r * 2 + 100);
  ctx.fillStyle = 'rgba(244, 255, 208, 0.28)';
  rr(ctx, x - r * 0.62, y - r * 0.8, r * 1.24, r * 1.6, r * 0.4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - r * 0.5, y - r * 0.95, r, 8);
  const rnd = mulberry32(seed);
  for (let i = 0; i < 5; i++) {
    const fx = x + (rnd() - 0.5) * r * 1.1;
    const fy = y + (rnd() - 0.5) * r * 1.2;
    const blink = 0.55 + 0.45 * Math.sin(t * 3 + i * 2.1);
    ctx.fillStyle = `rgba(244, 255, 208, ${blink})`;
    ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(200, 255, 122, ${blink * 0.5})`;
    ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWindow(ctx, t) {
  // Dusk window: teal sky, pink band, the lighthouse across the bay —
  // the keeper the remedy is for, its beam sweeping.
  const sky = ctx.createLinearGradient(0, 92, 0, 412);
  sky.addColorStop(0, '#1d3a4a');
  sky.addColorStop(0.55, '#4a5a6b');
  sky.addColorStop(1, '#e08a6b');
  ctx.fillStyle = sky;
  ctx.fillRect(64, 92, 216, 320);
  // The lighthouse, small and far, its beam sweeping with t.
  ctx.fillStyle = '#e8e0c0';
  ctx.fillRect(196, 300, 18, 78);
  ctx.fillStyle = '#c65a3c';
  ctx.fillRect(196, 322, 18, 10);
  ctx.fillRect(196, 350, 18, 10);
  const beam = 0.10 + 0.06 * Math.sin(t * 0.7);
  ctx.fillStyle = `rgba(255, 243, 196, ${beam})`;
  ctx.beginPath();
  ctx.moveTo(196, 306); ctx.lineTo(64, 280); ctx.lineTo(64, 330); ctx.closePath();
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#16303e';
  ctx.fillRect(64, 378, 216, 34);
  ctx.strokeStyle = '#0a0e16';
  ctx.lineWidth = 8;
  ctx.strokeRect(64, 92, 216, 320);
  ctx.beginPath(); ctx.moveTo(172, 92); ctx.lineTo(172, 412); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 252); ctx.lineTo(280, 252); ctx.stroke();
  // Plate sits INSIDE the window, over the sea — never under the counter.
  plate(ctx, 172, 380, 'THE LIGHTHOUSE', '700 15px Georgia, serif', '#f2e8d0', 'rgba(20,16,10,0.85)');
}

function drawShelves(ctx, t) {
  // Three shelves of jars and bottles on the left wall.
  ctx.fillStyle = PALETTE.shelf;
  ctx.fillRect(96, 140, 240, 12);
  ctx.fillRect(96, 260, 240, 12);
  ctx.fillRect(96, 380, 240, 12);
  const rnd = mulberry32(42);
  const colours = ['#c8ff7a', '#ffd98a', '#e08a6b', '#9db98a', '#d9a441'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 140 - 52 + shelf * 120;
    for (let i = 0; i < 4; i++) {
      const x = 112 + i * 58 + rnd() * 8;
      const c = colours[Math.floor(rnd() * colours.length)];
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.75;
      rr(ctx, x, y, 34, 52, 8);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#2a1e14';
      ctx.fillRect(x + 4, y - 4, 26, 6);
    }
  }
}

function drawLamp(ctx, t) {
  // The hanging lamp over the counter: warm amber pool, second-brightest region.
  const glow = ctx.createRadialGradient(620, 400, 10, 620, 400, 260);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.5)');
  glow.addColorStop(0.5, 'rgba(255, 190, 90, 0.16)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(360, 120, 520, 440);
  ctx.strokeStyle = '#2a1e14';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(620, 124); ctx.lineTo(620, 200); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(588, 236); ctx.lineTo(652, 236); ctx.lineTo(636, 200); ctx.lineTo(604, 200);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath(); ctx.arc(620, 240, 9 + Math.sin(t * 2) * 1.5, 0, Math.PI * 2); ctx.fill();
}

function drawCounter(ctx) {
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(240, 420, 820, 126);
  ctx.fillStyle = PALETTE.counterEdge;
  ctx.fillRect(240, 420, 820, 10);
  ctx.fillStyle = '#2e1f12';
  ctx.fillRect(240, 520, 820, 26);
  ctx.strokeStyle = '#7a5c22';
  ctx.lineWidth = 2;
  for (let x = 320; x < 1020; x += 140) {
    ctx.strokeRect(x, 448, 96, 58);
  }
}

function drawRecipeBook(ctx, t) {
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(340, 445);
  ctx.rotate(-0.08);
  ctx.fillRect(-52, -26, 104, 52);
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(-52, -26, 8, 52);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('REMEDY:', -40, -8);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('3 flies · 1 petal', -40, 8);
  ctx.fillText('1 coin · stir slow', -40, 22);
  ctx.restore();
}

function drawScale(ctx, t, weighed) {
  // Brass scale: pillar, beam, two pans. When weighed, the beam is level
  // and the pans hold fireflies (left) and the moonpetal (right).
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(614, 400, 12, 52);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(590, 448, 60, 8);
  const tilt = weighed ? 0 : 0.10;
  ctx.save();
  ctx.translate(620, 400);
  ctx.rotate(tilt);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-70, -4, 140, 6);
  ctx.beginPath(); ctx.arc(-70, 0, 26, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.arc(70, 0, 26, 0, Math.PI); ctx.fill();
  ctx.restore();
  if (weighed) {
    ctx.fillStyle = PALETTE.fireflyCore;
    ctx.beginPath(); ctx.arc(550, 402, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(562, 408, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(542, 408, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9f2';
    ctx.beginPath(); ctx.ellipse(690, 404, 12, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTill(ctx, t, paid) {
  ctx.fillStyle = '#4a3220';
  rr(ctx, 836, 408, 88, 44, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(880, 430, 7, 0, Math.PI * 2); ctx.fill();
  // Coin pouch beside the till.
  ctx.fillStyle = paid ? '#6b4a2f' : '#a34d5e';
  ctx.beginPath();
  ctx.moveTo(920, 452); ctx.quadraticCurveTo(920, 420, 940, 418);
  ctx.quadraticCurveTo(960, 420, 960, 452); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(924, 424); ctx.lineTo(956, 424); ctx.stroke();
  if (!paid) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(940, 408, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText('1', 937, 412);
  }
}

function drawHotspotRing(ctx, h, t, active) {
  const pulse = 1 + Math.sin(t * 2.4) * 0.12;
  ctx.save();
  ctx.strokeStyle = active ? '#fff3c4' : PALETTE.hotspotRing;
  ctx.lineWidth = active ? 4 : 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.9)';
  ctx.beginPath(); ctx.arc(h.x, h.y, 4, 0, Math.PI * 2); ctx.fill();
  plate(ctx, h.x, h.y - h.r - 34, h.name, '700 16px Georgia, serif', '#1c1710', '#ffd98a');
  plate(ctx, h.x, h.y + h.r + 10, h.verb, '16px Georgia, serif', '#f2e8d0', 'rgba(20,16,10,0.85)');
  ctx.restore();
}

export function drawShop(ctx, state, t) {
  const { stepsDone, weighed, paid, brewed, purring } = state;
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 500, 1280, 60);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 540, 1280, 20);
  // Shop sign above the counter.
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ TOKO KELONTONG AJAIB ✦', 880, 92);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  ctx.fillText('THE LITTLE MAGIC SHOP — REMEDIES · CURIOSITIES · FIREFLIES', 880, 116);
  ctx.textAlign = 'left';
  drawWindow(ctx, t);
  drawShelves(ctx, t);
  drawLamp(ctx, t);
  // The hero jar, glowing on the left shelves — the frame's brightest region.
  drawFireflyJar(ctx, 210, 210, 46, t, 7, true);
  drawCounter(ctx);
  drawRecipeBook(ctx, t);
  drawScale(ctx, t, weighed);
  drawTill(ctx, t, paid);
  // Nia behind the counter, walking to serve; Kiko on the counter.
  drawNia(ctx, state.niaX, 380, state.niaFacing, t);
  drawKiko(ctx, 1040, 395, t, purring);
  // The brewed remedy glows on the counter once brewed.
  if (brewed) {
    const glow = ctx.createRadialGradient(700, 400, 4, 700, 400, 60);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.7)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(640, 340, 120, 120);
    ctx.fillStyle = '#e8a34d';
    rr(ctx, 690, 380, 20, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(700, 392, 5, 0, Math.PI * 2); ctx.fill();
    // No plate here: the vial's glow speaks, and a plate would sit on the
    // scale's hotspot ring.
  }
  // Doorway to the back room — navigation, never a glowing hotspot.
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('BACK ROOM ▶', 1150, 296);
  ctx.strokeStyle = '#f2e8d0';
  ctx.lineWidth = 2;
  ctx.strokeRect(1172, 306, 56, 44);
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath();
  ctx.moveTo(1186, 340); ctx.lineTo(1214, 340); ctx.lineTo(1200, 322);
  ctx.closePath(); ctx.fill();
  // Hotspot rings last, so nothing covers them.
  const active = state.currentHotspot;
  for (const h of state.hotspots) {
    if (h.scene !== 'shop') continue;
    drawHotspotRing(ctx, h, t, h.id === active);
  }
}

export function drawBackRoom(ctx, state, t) {
  const { stepsDone } = state;
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#1d140d';
  ctx.fillRect(0, 500, 1280, 60);
  // Hanging dried herbs.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  const rnd = mulberry32(99);
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 60;
    ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 110); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#7d9b76' : '#9db98a';
    ctx.beginPath(); ctx.ellipse(x, 128, 12, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Shelves of jars, dimmer than the shop — the moonpetal is the bright spot.
  ctx.fillStyle = PALETTE.shelf;
  ctx.fillRect(420, 200, 440, 12);
  ctx.fillRect(420, 340, 440, 12);
  ctx.fillRect(420, 470, 440, 12);
  const colours = ['#8a6a2a', '#5e3a5a', '#3f7d6b', '#a34d5e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 200 - 52 + shelf * 140;
    for (let i = 0; i < 6; i++) {
      const x = 436 + i * 68 + rnd() * 6;
      ctx.fillStyle = colours[Math.floor(rnd() * colours.length)];
      ctx.globalAlpha = 0.8;
      rr(ctx, x, y, 36, 52, 8);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // The remedy shelf: the moonpetal glows pale violet — or its empty spot.
  const petalTaken = stepsDone >= 7;
  if (!petalTaken) {
    const glow = ctx.createRadialGradient(640, 290, 4, 640, 290, 90);
    glow.addColorStop(0, 'rgba(232, 217, 242, 0.8)');
    glow.addColorStop(0.5, 'rgba(200, 160, 220, 0.25)');
    glow.addColorStop(1, 'rgba(200, 160, 220, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(550, 200, 180, 180);
    ctx.fillStyle = '#e8d9f2';
    ctx.beginPath(); ctx.ellipse(640, 290, 22, 12, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(640, 290, 12, 22, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(640, 290, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    // The petal is gone: a faint empty glass outline marks the spot, and the
    // shelf's own plate says so — no loose text for the ring to strike through.
    ctx.strokeStyle = 'rgba(232, 217, 242, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(640, 290, 22, 12, 0.4, 0, Math.PI * 2); ctx.stroke();
  }
  plate(ctx, 640, 388, petalTaken ? 'THE REMEDY SHELF — PETAL TAKEN' : 'THE REMEDY SHELF', '700 16px Georgia, serif', '#1c1710', '#ffd98a');
  // Crates and a small high window.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(120, 440, 120, 60);
  ctx.fillRect(260, 460, 100, 40);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 440, 120, 60);
  ctx.strokeRect(260, 460, 100, 40);
  const sky = ctx.createLinearGradient(0, 100, 0, 200);
  sky.addColorStop(0, '#1d3a4a');
  sky.addColorStop(1, '#e08a6b');
  ctx.fillStyle = sky;
  ctx.fillRect(1020, 100, 160, 100);
  ctx.strokeStyle = '#0a0e16';
  ctx.lineWidth = 6;
  ctx.strokeRect(1020, 100, 160, 100);
  plate(ctx, 1100, 216, 'DUSK, THROUGH THE HIGH WINDOW', '600 14px Georgia, serif', '#f2e8d0', 'rgba(20,16,10,0.85)');
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('THE BACK ROOM — DRIED HERBS & OLD RAIN', 420, 92);
  // Kiko followed the smell of moonlight — a small tail by the crates.
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(392, 480);
  ctx.quadraticCurveTo(420, 490 + Math.sin(t * 2.2) * 5, 408, 462);
  ctx.stroke();
  // Doorway back — navigation, never a glowing hotspot.
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('◀ SHOP', 76, 296);
  ctx.strokeStyle = '#f2e8d0';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 306, 56, 44);
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath();
  ctx.moveTo(86, 340); ctx.lineTo(114, 340); ctx.lineTo(100, 322);
  ctx.closePath(); ctx.fill();
  // Hotspot rings last.
  const active = state.currentHotspot;
  for (const h of state.hotspots) {
    if (h.scene !== 'back') continue;
    drawHotspotRing(ctx, h, t, h.id === active);
  }
}
