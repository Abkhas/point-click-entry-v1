// The three hotspots: brass key, oil lamp, logbook. Each glows so it looks usable,
// shows a label on hover, and changes the cursor to say what will happen.
import { HOTSPOT_SPOTS, PALETTE } from './config.js';

/** HOTSPOTS — the three usable things in the scene, in the order the story uses them. */
export const HOTSPOTS = [
  {
    id: 'logbook',
    name: 'Logbook',
    verb: 'Read the logbook',
    x: HOTSPOT_SPOTS.logbook.x,
    y: HOTSPOT_SPOTS.logbook.y,
    r: HOTSPOT_SPOTS.logbook.r,
    standX: 900,
  },
  {
    id: 'brassKey',
    name: 'Brass key',
    verb: 'Take the brass key',
    x: HOTSPOT_SPOTS.brassKey.x,
    y: HOTSPOT_SPOTS.brassKey.y,
    r: HOTSPOT_SPOTS.brassKey.r,
    standX: 360,
    labelAbove: true,
  },
  {
    id: 'oilLamp',
    name: 'Oil lamp',
    verb: 'Light the oil lamp',
    x: HOTSPOT_SPOTS.oilLamp.x,
    y: HOTSPOT_SPOTS.oilLamp.y,
    r: HOTSPOT_SPOTS.oilLamp.r,
    standX: 640,
  },
];

/** hotspotAt — the hotspot under a point, or null. */
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** drawHotspotGlow — soft pulsing ring + label chip under a hotspot. */
export function drawHotspotGlow(ctx, h, hovered, t, dimmed) {
  const pulse = 0.55 + Math.sin(t * 2.4 + h.x) * 0.18;
  ctx.save();
  ctx.globalAlpha = dimmed ? 0.25 : pulse;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r * (hovered ? 1.06 : 0.98), 0, 6.283);
  ctx.stroke();
  ctx.globalAlpha = (dimmed ? 0.1 : pulse * 0.35);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r, 0, 6.283);
  ctx.fill();
  ctx.restore();
  // Label chip: above the circle for the low floor hotspot (its box sits
  // below the dialogue line otherwise), below it for the other two.
  const label = h.name;
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  const lx = h.x - w / 2;
  const ly = h.labelAbove ? h.y - h.r - 36 : h.y + h.r + 10;
  ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(232, 163, 92, 0.45)';
  ctx.lineWidth = hovered ? 2 : 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, h.x, ly + 14);
}

/** drawBrassKeyIcon — the key, drawn the same way in the scene and in inventory. */
export function drawBrassKeyIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9a441';
  ctx.fillStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-14, 0, 10, 0, 6.283);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.fillRect(12, 0, 4, 10);
  ctx.fillRect(19, 0, 4, 7);
  ctx.restore();
}

/** drawOilLampIcon — the lamp, drawn the same way in the scene and in inventory. */
export function drawOilLampIcon(ctx, x, y, s, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lit) {
    ctx.fillStyle = 'rgba(255, 214, 130, 0.35)';
    ctx.beginPath();
    ctx.arc(0, -6, 22, 0, 6.283);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffd98a' : '#8a7a5c';
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 10, 0, 0, 6.283);
  ctx.fill();
  ctx.fillRect(-4, -18, 8, 12);
  ctx.fillStyle = lit ? '#fff3c4' : '#5d5348';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(6, -20, 0, -14);
  ctx.quadraticCurveTo(-6, -20, 0, -30);
  ctx.fill();
  ctx.restore();
}

/** drawLogbookIcon — the open logbook on its ledge. */
export function drawLogbookIcon(ctx, x, y, s, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(-22, -12, 44, 26);
  ctx.fillStyle = open ? '#f4ead6' : '#e8dcc0';
  ctx.fillRect(-19, -10, 19, 22);
  ctx.fillRect(1, -10, 18, 22);
  if (open) {
    ctx.strokeStyle = '#3a322a';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-16, -5 + i * 5);
      ctx.lineTo(-3, -5 + i * 5);
      ctx.moveTo(4, -5 + i * 5);
      ctx.lineTo(16, -5 + i * 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** drawHotspotArt — the object itself at its spot in the scene. */
export function drawHotspotArt(ctx, h, state, t) {
  if (h.id === 'brassKey') {
    // Once taken, the key is gone from the floor — Mara carries it.
    if (!state.hasKey) drawBrassKeyIcon(ctx, h.x, h.y + 4, 1.15);
  } else if (h.id === 'oilLamp') {
    drawOilLampIcon(ctx, h.x, h.y, 1.0, state.lampLit);
  } else if (h.id === 'logbook') {
    drawLogbookIcon(ctx, h.x, h.y, 1.15, state.logOpen);
  }
}
