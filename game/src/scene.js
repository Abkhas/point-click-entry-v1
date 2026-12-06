// The painted background: dusk sky, storm sea, rocks, lighthouse tower and gallery.
// Everything is drawn in code — no images — with a seeded star field so the
// scene is identical on every render.
import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y, PALETTE, SEED, seededRandom } from './config.js';

const STARS = [];
{
  const rand = seededRandom(SEED);
  for (let i = 0; i < 90; i += 1) {
    STARS.push({ x: rand() * CANVAS_WIDTH, y: rand() * 260, r: 0.6 + rand() * 1.4, a: 0.35 + rand() * 0.6 });
  }
}

const WAVES = [];
{
  const rand = seededRandom(SEED + 11);
  for (let i = 0; i < 26; i += 1) {
    WAVES.push({ x: rand() * CANVAS_WIDTH, y: 470 + rand() * 200, len: 40 + rand() * 120, speed: 6 + rand() * 14, phase: rand() * 6.28 });
  }
}

/** paintSky — dusk gradient, stars, a low moon and the sunset band on the horizon. */
export function paintSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 470);
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#f4ead6';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low moon, half-hidden by dusk cloud.
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.arc(150, 120, 34, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyMid;
  ctx.beginPath();
  ctx.arc(162, 112, 30, 0, 6.283);
  ctx.fill();
}

/** paintSea — dark swell with foam lines that drift with the clock. */
export function paintSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 440, 0, CANVAS_HEIGHT);
  g.addColorStop(0, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, CANVAS_WIDTH, CANVAS_HEIGHT - 440);
  ctx.strokeStyle = PALETTE.seaFoam;
  for (const w of WAVES) {
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const x = ((w.x + t * w.speed) % (CANVAS_WIDTH + 140)) - 70;
    ctx.moveTo(x, w.y + Math.sin(t + w.phase) * 4);
    ctx.lineTo(x + w.len, w.y + Math.sin(t + w.phase + 1) * 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** paintRocks — the black rocks the lighthouse stands on, with white surf. */
export function paintRocks(ctx, t) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(380, CANVAS_HEIGHT);
  ctx.lineTo(430, 600);
  ctx.lineTo(520, 560);
  ctx.lineTo(640, 585);
  ctx.lineTo(760, 555);
  ctx.lineTo(860, 600);
  ctx.lineTo(900, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const x = 440 + i * 90;
    const y = 660 + Math.sin(t * 1.4 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 35, y - 14, x + 78, y);
    ctx.stroke();
  }
}

/** paintLighthouse — the tower, gallery rail and lamp room; the lamp room is the brightest region. */
export function paintLighthouse(ctx, lampLit, t) {
  // Tower: tapering stone, slightly darker on the sea side.
  ctx.fillStyle = PALETTE.towerStone;
  ctx.beginPath();
  ctx.moveTo(560, 600);
  ctx.lineTo(592, 300);
  ctx.lineTo(688, 300);
  ctx.lineTo(720, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerDark;
  ctx.beginPath();
  ctx.moveTo(560, 600);
  ctx.lineTo(592, 300);
  ctx.lineTo(622, 300);
  ctx.lineTo(600, 600);
  ctx.closePath();
  ctx.fill();
  // Stone courses.
  ctx.strokeStyle = 'rgba(40, 32, 24, 0.5)';
  ctx.lineWidth = 2;
  for (let y = 340; y < 600; y += 42) {
    ctx.beginPath();
    ctx.moveTo(576 + (y - 300) * 0.06, y);
    ctx.lineTo(704 - (y - 300) * 0.06, y);
    ctx.stroke();
  }
  // Gallery platform and rail.
  ctx.fillStyle = '#3a322a';
  ctx.fillRect(520, 292, 240, 16);
  ctx.strokeStyle = PALETTE.galleryRail;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(520, 296);
  ctx.lineTo(520, 252);
  ctx.lineTo(760, 252);
  ctx.lineTo(760, 296);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 545; x < 760; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 252);
    ctx.lineTo(x, 296);
    ctx.stroke();
  }
  // Lamp room: glass panes around the lamp.
  const flicker = lampLit ? 0.9 + Math.sin(t * 7) * 0.06 + Math.sin(t * 13) * 0.04 : 0.16;
  ctx.fillStyle = lampLit ? PALETTE.lampCore : '#2a3442';
  ctx.globalAlpha = flicker;
  ctx.fillRect(600, 196, 80, 58);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#1c1712';
  ctx.lineWidth = 6;
  ctx.strokeRect(600, 196, 80, 58);
  ctx.beginPath();
  ctx.moveTo(640, 196);
  ctx.lineTo(640, 254);
  ctx.moveTo(600, 225);
  ctx.lineTo(680, 225);
  ctx.stroke();
  // Lamp room roof.
  ctx.fillStyle = '#241d16';
  ctx.beginPath();
  ctx.moveTo(588, 196);
  ctx.lineTo(640, 158);
  ctx.lineTo(692, 196);
  ctx.closePath();
  ctx.fill();
  // The beam, only once the lamp is lit: the brightest sweep in the frame.
  if (lampLit) {
    ctx.save();
    ctx.translate(640, 225);
    ctx.rotate(-0.12 + Math.sin(t * 0.25) * 0.05);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(620, -52);
    ctx.lineTo(620, 52);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** paintDistantShip — the ship on the horizon; it answers with signal flashes. */
export function paintDistantShip(ctx, answering, t) {
  const x = 1080;
  const y = 452;
  ctx.fillStyle = '#0e1622';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x + 34, y);
  ctx.lineTo(x + 22, y + 12);
  ctx.lineTo(x - 22, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 4, y - 26, 3, 26);
  ctx.fillRect(x + 8, y - 18, 3, 18);
  if (answering) {
    const on = Math.sin(t * 6) > 0;
    ctx.fillStyle = on ? '#fff3c4' : '#5a4a28';
    ctx.beginPath();
    ctx.arc(x + 8, y - 22, on ? 7 : 4, 0, 6.283);
    ctx.fill();
  }
}

/** paintScene — the whole painted background in one call, back to front. */
export function paintScene(ctx, state, t) {
  paintSky(ctx);
  paintSea(ctx, t);
  paintDistantShip(ctx, state.shipAnswered, t);
  paintRocks(ctx, t);
  paintLighthouse(ctx, state.lampLit, t);
  // Gallery floor the keeper walks on.
  ctx.fillStyle = '#4a3f31';
  ctx.fillRect(180, FLOOR_Y, 920, 14);
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(180, FLOOR_Y + 14, 920, 4);
}
