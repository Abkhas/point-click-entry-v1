// The Last Telegram Office, 1947 — scenes.
// One job: paint the two scenes and Elias. All art is code: no images, no
// network. The office lamp pool is the brightest region of the frame — warm
// amber against cold blue rain — so the cover never compresses to black.
import { PALETTE, CONFIG } from './config.js';

// Deterministic rain: seeded, so the same state paints the same frame twice.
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

// Elias, the clerk: bow tie, green visor, white shirt, dark suit. He reads by
// silhouette — visor brim, bow tie, and the white shirt V are the tells.
export function drawElias(ctx, x, y, facing, t) {
  const bob = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Suit body.
  ctx.fillStyle = PALETTE.suit;
  rr(ctx, -34, -118, 68, 118, 14);
  ctx.fill();
  // White shirt V.
  ctx.fillStyle = PALETTE.shirt;
  ctx.beginPath();
  ctx.moveTo(-14, -116); ctx.lineTo(14, -116); ctx.lineTo(0, -78);
  ctx.closePath(); ctx.fill();
  // Bow tie.
  ctx.fillStyle = '#8c2f2f';
  ctx.beginPath();
  ctx.moveTo(-12, -108); ctx.lineTo(0, -100); ctx.lineTo(-12, -94);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -108); ctx.lineTo(0, -100); ctx.lineTo(12, -94);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -104, 4, 8);
  // Head + visor.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath(); ctx.arc(0, -138, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.visor;
  ctx.beginPath(); ctx.arc(0, -144, 20, Math.PI, 0); ctx.fill();
  ctx.fillRect(-22, -146, 44, 7);
  // One eye, looking at the key.
  ctx.fillStyle = '#14100c';
  ctx.beginPath(); ctx.arc(8, -136, 2.5, 0, Math.PI * 2); ctx.fill();
  // Arm reaching toward the key.
  ctx.strokeStyle = PALETTE.suit;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, -96); ctx.lineTo(52, -62); ctx.lineTo(74, -58); ctx.stroke();
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath(); ctx.arc(76, -58, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRain(ctx, x0, y0, w, h, t, seed) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.strokeStyle = 'rgba(150, 190, 230, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 42; i++) {
    const rx = x0 + rnd() * w;
    const ry = y0 + ((rnd() * h + t * 90) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, t) {
  // Cold blue window, rain outside, a lit window across the street.
  ctx.fillStyle = PALETTE.windowNight;
  ctx.fillRect(64, 92, 216, 320);
  ctx.fillStyle = '#f7c46a';
  ctx.fillRect(120, 210, 34, 44);
  ctx.fillRect(190, 280, 26, 34);
  ctx.fillStyle = 'rgba(20, 40, 70, 0.55)';
  ctx.fillRect(64, 92, 216, 320);
  drawRain(ctx, 64, 92, 216, 320, t, 1947);
  ctx.strokeStyle = '#0a0e16';
  ctx.lineWidth = 8;
  ctx.strokeRect(64, 92, 216, 320);
  ctx.beginPath(); ctx.moveTo(172, 92); ctx.lineTo(172, 412); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 252); ctx.lineTo(280, 252); ctx.stroke();
  plate(ctx, 172, 428, 'RAIN — 11:47 PM', '600 16px Georgia, serif', '#cfe0f2', 'rgba(10,14,22,0.85)');
}

function drawMorseChart(ctx) {
  ctx.fillStyle = '#241c12';
  rr(ctx, 896, 88, 288, 118, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e8d9ae';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('MORSE CHART', 912, 114);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('· · ·  —  —  —  · · ·', 912, 142);
  ctx.fillText('S O S — someone is calling', 912, 168);
  ctx.fillText('M A R A — the name on the tape', 912, 192);
}

function drawLamp(ctx, t) {
  // The lamp pool: the brightest region of the frame. Radial amber glow,
  // then the brass lamp itself, then its hard white core.
  const glow = ctx.createRadialGradient(430, 400, 10, 430, 400, 280);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
  glow.addColorStop(0.5, 'rgba(255, 190, 90, 0.18)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(120, 120, 640, 440);
  // Lamp stand + shade.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(424, 392, 12, 34);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(398, 392); ctx.lineTo(462, 392); ctx.lineTo(448, 352); ctx.lineTo(412, 352);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath(); ctx.arc(430, 396, 10 + Math.sin(t * 2) * 1.5, 0, Math.PI * 2); ctx.fill();
}

function drawDesk(ctx) {
  ctx.fillStyle = PALETTE.desk;
  ctx.fillRect(240, 420, 820, 126);
  ctx.fillStyle = PALETTE.deskEdge;
  ctx.fillRect(240, 420, 820, 10);
  ctx.fillStyle = '#2e1f12';
  ctx.fillRect(240, 520, 820, 26);
  // Desk front panels.
  ctx.strokeStyle = '#5d3f24';
  ctx.lineWidth = 2;
  for (let x = 320; x < 1020; x += 140) {
    ctx.strokeRect(x, 448, 96, 58);
  }
}

function drawKeyMachine(ctx, t, step) {
  // Telegraph key on a brass base, tape curling out of the machine.
  ctx.fillStyle = '#1c1a16';
  rr(ctx, 500, 396, 130, 52, 8); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(512, 388, 106, 8);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(565, 384, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5c22';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(565, 384); ctx.lineTo(565, 372); ctx.stroke();
  // Tape: the message, curling toward Elias.
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(640, 396);
  ctx.rotate(0.12);
  ctx.fillRect(0, -14, 120, 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('· · · — — — · · ·', 8, 5);
  ctx.restore();
  if (step >= 2) {
    // The decoded tape lies on the desk top, below Elias's body (his body
    // ends at y 430), so it is never clipped by him.
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(648, 452);
    ctx.rotate(-0.06);
    ctx.fillRect(0, -12, 150, 26);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('MARA — WARN HER', 8, 5);
    ctx.restore();
  }
}

function drawDrawer(ctx, open) {
  ctx.fillStyle = '#33241280';
  ctx.fillRect(252, 440, 96, 70);
  ctx.fillStyle = open ? '#6b4a2f' : '#4a3220';
  ctx.fillRect(256, 444, 88, 62);
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 2;
  ctx.strokeRect(256, 444, 88, 62);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(300, 475, 6, 0, Math.PI * 2); ctx.fill();
  if (open) {
    // Three stamps fanned in the open drawer.
    const stamps = ['#d9a441', '#7d9b76', '#b0523c'];
    stamps.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(262 + i * 28, 452, 24, 30);
      ctx.fillStyle = '#fff8';
      ctx.fillRect(264 + i * 28, 454, 20, 4);
    });
    ctx.fillStyle = '#efe3c8';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('1947 — RARE', 262, 500);
  }
}

function drawCage(ctx, t, open) {
  // Brass cage on a stand, the pigeon inside until it is freed.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(1036, 420, 28, 60);
  ctx.fillStyle = '#241c12';
  ctx.fillRect(1010, 476, 80, 10);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1050, 372, 46, 0, Math.PI * 2); ctx.stroke();
  // Vertical cage bars, clipped to the circle, plus one crossbar.
  ctx.save();
  ctx.beginPath(); ctx.arc(1050, 372, 44, 0, Math.PI * 2); ctx.clip();
  for (let x = 1018; x <= 1082; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 326);
    ctx.lineTo(x, 418);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(1004, 372); ctx.lineTo(1096, 372); ctx.stroke();
  ctx.restore();
  if (!open) {
    // The pigeon: grey body, green neck, watching.
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath(); ctx.ellipse(1050, 396, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5f7d6a';
    ctx.beginPath(); ctx.arc(1062, 384, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100c';
    ctx.beginPath(); ctx.arc(1065, 382, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    // Empty: the door hangs open, the bird is gone. No label needed — the
    // empty cage and the loft shot tell it.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1050, 372, 46, -0.5, 0.9);
    ctx.stroke();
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
  plate(ctx, h.x, h.y + h.r + 10, h.verb, '16px Georgia, serif', '#f2e8d0', 'rgba(10,14,22,0.85)');
  ctx.restore();
}

export function drawOffice(ctx, state, t) {
  const { stepsDone, drawerOpen, cageOpen } = state;
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 500, 1280, 60);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 540, 1280, 20);
  drawWindow(ctx, t);
  drawMorseChart(ctx);
  drawDesk(ctx);
  drawLamp(ctx, t);
  drawKeyMachine(ctx, t, stepsDone);
  drawDrawer(ctx, drawerOpen);
  drawCage(ctx, t, cageOpen);
  // Elias behind the desk, left of the key, reaching for it.
  drawElias(ctx, 760, 430, -1, t);
  // Stairs arrow to the loft — navigation, never a glowing hotspot.
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('▲  LOFT', 1176, 296);
  ctx.strokeStyle = '#cfe0f2';
  ctx.lineWidth = 2;
  ctx.strokeRect(1172, 306, 56, 44);
  ctx.fillStyle = '#cfe0f2';
  ctx.beginPath();
  ctx.moveTo(1186, 340); ctx.lineTo(1214, 340); ctx.lineTo(1200, 322);
  ctx.closePath(); ctx.fill();
  // Hotspot rings last, so nothing covers them.
  const active = state.currentHotspot;
  for (const h of state.hotspots) {
    drawHotspotRing(ctx, h, t, h.id === active);
  }
}

export function drawLoft(ctx, state, t) {
  ctx.fillStyle = '#0d1524';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  // City skyline under the rain.
  ctx.fillStyle = '#131c2e';
  const rnd = mulberry32(77);
  let x = 0;
  while (x < 1280) {
    const w = 60 + rnd() * 90;
    const h = 120 + rnd() * 160;
    ctx.fillRect(x, 560 - h, w, h);
    x += w + 8;
  }
  ctx.fillStyle = '#f7c46a';
  const rnd2 = mulberry32(78);
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(rnd2() * 1240 + 20, 300 + rnd2() * 200, 8, 10);
  }
  // Moon.
  ctx.fillStyle = '#e8e0c0';
  ctx.beginPath(); ctx.arc(1120, 130, 34, 0, Math.PI * 2); ctx.fill();
  drawRain(ctx, 0, 56, 1280, 504, t, 1948);
  // Roof floor + coop.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 500, 1280, 60);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(120, 420, 180, 80);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(120, 420, 180, 10);
  plate(ctx, 210, 396, 'PIGEON LOFT', '700 16px Georgia, serif', '#1c1710', '#ffd98a');
  // The pigeon, perched — freed, watching the wire.
  const px = 640, py = 300;
  const bob = Math.sin(t * 1.8) * 2;
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.ellipse(px, py + bob, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5f7d6a';
  ctx.beginPath(); ctx.arc(px + 26, py - 18 + bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.moveTo(px + 38, py - 16 + bob); ctx.lineTo(px + 50, py - 12 + bob); ctx.lineTo(px + 38, py - 10 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14100c';
  ctx.beginPath(); ctx.arc(px + 30, py - 20 + bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a5148';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(px - 20, py + 22); ctx.lineTo(px - 26, py + 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + 10, py + 22); ctx.lineTo(px + 16, py + 40); ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(px - 60, py + 40, 120, 10);
  plate(ctx, px, py - 62, 'THE PIGEON — WAITING', '700 16px Georgia, serif', '#1c1710', '#ffd98a');
  // Elias, small, at the stair head.
  drawElias(ctx, 1080, 500, -1, t);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('▼  OFFICE', 1064, 540);
}
