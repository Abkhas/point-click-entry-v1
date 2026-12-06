// Mara the keeper and Pip the gull: near-black silhouettes with a lantern rim-light,
// readable at thumbnail size. Mara walks to a hotspot before she uses it.
import { FLOOR_Y, MARA_WALK_SPEED, PALETTE } from './config.js';

/** drawMara — oilskin coat, hood, lantern in hand; rim-light on the lamp side. */
export function drawMara(ctx, x, walking, facing, t) {
  const bob = walking ? Math.sin(t * 10) * 3 : Math.sin(t * 1.6) * 1.2;
  const legSwing = walking ? Math.sin(t * 10) * 12 : 0;
  ctx.save();
  ctx.translate(x, FLOOR_Y - bob);
  ctx.scale(facing, 1);
  // Legs: two striding shapes under the coat.
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-16 + legSwing, -34);
  ctx.lineTo(-4 + legSwing, -34);
  ctx.lineTo(-2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(4 - legSwing, -34);
  ctx.lineTo(16 - legSwing, -34);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  // Coat: long oilskin bell.
  ctx.beginPath();
  ctx.moveTo(-22, -30);
  ctx.quadraticCurveTo(-26, -78, -14, -92);
  ctx.lineTo(12, -92);
  ctx.quadraticCurveTo(24, -76, 22, -30);
  ctx.closePath();
  ctx.fill();
  // Hooded head.
  ctx.beginPath();
  ctx.arc(0, -104, 15, 0, 6.283);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-15, -104);
  ctx.quadraticCurveTo(-20, -122, -2, -120);
  ctx.lineTo(14, -112);
  ctx.lineTo(6, -104);
  ctx.closePath();
  ctx.fill();
  // Lantern arm, held forward; the lantern itself glows warm.
  ctx.strokeStyle = PALETTE.maraCoat;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -84);
  ctx.lineTo(34, -66);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlass;
  ctx.beginPath();
  ctx.arc(40, -58, 9, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath();
  ctx.arc(40, -58, 5, 0, 6.283);
  ctx.fill();
  // Rim-light: a warm edge on the lamp side of coat and hood.
  ctx.strokeStyle = PALETTE.maraRim;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(0, -104, 15, -1.2, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -92);
  ctx.quadraticCurveTo(24, -76, 22, -30);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** drawPip — the gull on the rail, head cocked, watching the player. */
export function drawPip(ctx, x, y, t) {
  const tilt = Math.sin(t * 0.8) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = PALETTE.gull;
  // Body and tail.
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, -0.15, 0, 6.283);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.lineTo(-34, -10);
  ctx.lineTo(-30, 4);
  ctx.closePath();
  ctx.fill();
  // Folded wing.
  ctx.fillStyle = '#b9b4a6';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 13, 7, -0.2, 0, 6.283);
  ctx.fill();
  // Head, beak, eye.
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.arc(16, -12, 8, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#e8a35c';
  ctx.beginPath();
  ctx.moveTo(23, -14);
  ctx.lineTo(33, -11);
  ctx.lineTo(23, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(18, -14, 1.8, 0, 6.283);
  ctx.fill();
  // Thin legs on the rail.
  ctx.strokeStyle = '#e8a35c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-4, 18);
  ctx.moveTo(6, 10);
  ctx.lineTo(6, 18);
  ctx.stroke();
  ctx.restore();
}

/** walkMaraToward — move Mara toward a target x; returns true when she arrives. */
export function walkMaraToward(mara, targetX, dt) {
  const dx = targetX - mara.x;
  const step = MARA_WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    mara.x = targetX;
    mara.walking = false;
    return true;
  }
  mara.x += Math.sign(dx) * step;
  mara.facing = dx > 0 ? 1 : -1;
  mara.walking = true;
  return false;
}
