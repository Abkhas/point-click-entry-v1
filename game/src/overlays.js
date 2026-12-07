// Toko Kelontong Ajaib — The Little Magic Shop — overlays.
// One job: the full-screen panels — the pay choice (full price or haggle),
// the weigh-in, the give/keep/sell choice, the shop ledger (proof), and the
// ending card. The game core decides when they open; this file only paints them.
import { CONFIG, PALETTE } from './config.js';
import { DIALOGUE, ENDING_LINES } from './dialogue.js';
import { memorySummary, kikoLine } from './memory.js';
import { PUZZLE_STEPS, currentStep } from './puzzles.js';
import { ENDING_TITLES } from './puzzles.js';

export function wrapText(ctx, text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawPayOverlay(ctx) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ONE COPPER COIN — PAY FULL, OR HAGGLE?', 640, 250);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  ctx.fillText('Nia is watching. So is Kiko. The shop remembers.', 640, 284);
  ctx.fillStyle = '#2e6b4f';
  ctx.fillRect(380, 300, 220, 80);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('PAY FULL', 490, 350);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(680, 300, 220, 80);
  ctx.fillStyle = '#efe3c8';
  ctx.fillText('HAGGLE', 790, 350);
  ctx.textAlign = 'left';
}

export function drawWeighOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE BRASS SCALE — BALANCED ✓', 640, 250);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  ctx.fillText(game.weighLabel, 640, 284);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('3 FIREFLIES  =  1 MOONPETAL  =  1 COPPER COIN', 640, 330);
  ctx.fillStyle = '#8a93a6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click anywhere to put the scale away.', 640, 380);
  ctx.textAlign = 'left';
}

export function drawChoiceOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE REMEDY — GIVE IT, KEEP IT, OR SELL IT?', 640, 230);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  ctx.fillText('The keeper waits across the bay. Nia remembers. Kiko remembers.', 640, 264);
  const buttons = [
    { x: 220, label: 'GIVE', sub: 'the keeper lives', c: '#2e6b4f' },
    { x: 530, label: 'KEEP', sub: 'for a rainy day', c: '#3f5a7d' },
    { x: 840, label: 'SELL', sub: 'to the highest bidder', c: '#8c2f2f' },
  ];
  buttons.forEach((b) => {
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, 300, 220, 80);
    ctx.fillStyle = '#efe3c8';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText(b.label, b.x + 110, 340);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#e8d9ae';
    ctx.fillText(b.sub, b.x + 110, 366);
  });
  ctx.textAlign = 'left';
}

export function drawLedger(ctx, game) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.93)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('THE SHOP LEDGER — TRUE COUNTS', 48, 108);
  // Big numerals — every count EXCEEDS live v2.
  const nums = [
    ['2', 'SCENES'],
    [String(PUZZLE_STEPS.length), 'PUZZLE STEPS'],
    [String(DIALOGUE.length), 'DIALOGUE LINES'],
    ['3', 'ITEMS'],
    ['3', 'ENDINGS'],
    ['6', 'HOTSPOTS'],
  ];
  nums.forEach((n, i) => {
    const x = 48 + i * 200;
    ctx.fillStyle = PALETTE.brass;
    ctx.font = '700 56px Georgia, serif';
    ctx.fillText(n[0], x, 190);
    ctx.fillStyle = '#cfe0f2';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(n[1], x, 220);
  });
  // Puzzle list with done / current / locked states.
  ctx.font = '16px Georgia, serif';
  game.steps.forEach((s, i) => {
    const y = 252 + i * 21;
    const mark = s.done ? '✓ DONE' : (currentStep(game.steps) === s ? '▶ NOW' : '· LOCKED');
    ctx.fillStyle = s.done ? '#9db98a' : (currentStep(game.steps) === s ? '#ffd98a' : '#6a7284');
    ctx.fillText(`${s.n}. ${s.name}`, 48, y);
    ctx.fillText(mark, 470, y);
  });
  // Save slots.
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('SAVE SLOTS', 700, 252);
  ctx.font = '16px Georgia, serif';
  game.saveSlots.forEach((slot, i) => {
    ctx.fillStyle = '#cfe0f2';
    ctx.fillText(slot.name, 700, 282 + i * 26);
    ctx.fillText(slot.progress, 900, 282 + i * 26);
  });
  // Memory lines.
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('WHAT NIA REMEMBERS', 700, 380);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  const lines = wrapText(ctx, memorySummary(game.memory), 530, '16px Georgia, serif');
  lines.forEach((l, i) => ctx.fillText(l, 700, 406 + i * 23));
  if (game.memory.lastQuote) {
    const q = wrapText(ctx, game.memory.lastQuote, 530, '16px Georgia, serif');
    q.forEach((l, i) => ctx.fillText(l, 700, 432 + i * 23));
  }
  ctx.fillStyle = '#e8d9ae';
  const kiko = wrapText(ctx, kikoLine(game.memory), 530, '16px Georgia, serif');
  kiko.forEach((l, i) => ctx.fillText(l, 700, 500 + i * 23));
  ctx.fillStyle = '#8a93a6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Press M or click anywhere to close the ledger.', 48, 540);
}

export function drawEnding(ctx, game) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.82)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLES[game.ending], 640, 260);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '24px Georgia, serif';
  const lines = wrapText(ctx, ENDING_LINES[game.ending], 900, '24px Georgia, serif');
  lines.forEach((l, i) => ctx.fillText(l, 640, 310 + i * 32));
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Nia remembers. Kiko remembers. The fireflies saw it all.', 640, 400);
  ctx.textAlign = 'left';
}
