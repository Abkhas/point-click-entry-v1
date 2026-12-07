// The Last Telegram Office, 1947 — overlays.
// One job: the full-screen panels — the stamp choice, the deliver/burn choice,
// the office ledger (proof), and the ending card. The game core decides when
// they open; this file only paints them.
import { CONFIG, PALETTE } from './config.js';
import { DIALOGUE, ENDING_LINES } from './dialogue.js';
import { memorySummary } from './memory.js';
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

export function drawChoiceOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(8, 10, 16, 0.72)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TELEGRAM ${game.choiceOpen} — DELIVER IT, OR BURN IT?`, 640, 250);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  ctx.fillText('The sender is listening. The pigeon remembers. The choice is yours.', 640, 284);
  // DELIVER button.
  ctx.fillStyle = '#2e6b4f';
  ctx.fillRect(380, 300, 220, 80);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('DELIVER', 490, 350);
  // BURN button.
  ctx.fillStyle = '#8c2f2f';
  ctx.fillRect(680, 300, 220, 80);
  ctx.fillStyle = '#efe3c8';
  ctx.fillText('BURN', 790, 350);
  ctx.textAlign = 'left';
}

export function drawStampOverlay(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 16, 0.72)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THREE STAMPS — ONLY ONE IS REAL', 640, 250);
  const stamps = [
    { x: 400, c: '#7d9b76', label: 'COMMON GREEN' },
    { x: 560, c: '#d9a441', label: '1947 — RARE' },
    { x: 720, c: '#b0523c', label: 'COMMON RED' },
  ];
  stamps.forEach((s) => {
    ctx.fillStyle = s.c;
    ctx.fillRect(s.x, 300, 120, 120);
    ctx.fillStyle = '#fff8';
    ctx.fillRect(s.x + 8, 308, 104, 10);
    ctx.fillStyle = '#efe3c8';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(s.label, s.x + 60, 448);
  });
  ctx.textAlign = 'left';
}

export function drawLedger(ctx, game) {
  ctx.fillStyle = 'rgba(8, 10, 16, 0.88)';
  ctx.fillRect(0, CONFIG.sceneTop, 1280, CONFIG.sceneBottom - CONFIG.sceneTop);
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('THE OFFICE LEDGER — TRUE COUNTS', 48, 108);
  // Big numerals.
  const nums = [
    ['2', 'SCENES'],
    [String(PUZZLE_STEPS.length), 'PUZZLE STEPS'],
    [String(DIALOGUE.length), 'DIALOGUE LINES'],
    ['2', 'ITEMS'],
    ['3', 'ENDINGS'],
  ];
  nums.forEach((n, i) => {
    const x = 48 + i * 200;
    ctx.fillStyle = PALETTE.brass;
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText(n[0], x, 190);
    ctx.fillStyle = '#cfe0f2';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(n[1], x, 220);
  });
  // Puzzle list with done / current / locked states.
  ctx.font = '17px Georgia, serif';
  game.steps.forEach((s, i) => {
    const y = 258 + i * 26;
    const mark = s.done ? '✓ DONE' : (currentStep(game.steps) === s ? '▶ NOW' : '· LOCKED');
    ctx.fillStyle = s.done ? '#9db98a' : (currentStep(game.steps) === s ? '#ffd98a' : '#6a7284');
    ctx.fillText(`${s.n}. ${s.name}`, 48, y);
    ctx.fillText(mark, 560, y);
  });
  // Save slots.
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('SAVE SLOTS', 760, 258);
  ctx.font = '17px Georgia, serif';
  game.saveSlots.forEach((slot, i) => {
    ctx.fillStyle = '#cfe0f2';
    ctx.fillText(slot.name, 760, 288 + i * 26);
    ctx.fillText(slot.progress, 980, 288 + i * 26);
  });
  // Memory lines.
  ctx.fillStyle = '#efe3c8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('WHAT THE SENDER REMEMBERS', 760, 396);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#cfe0f2';
  const lines = wrapText(ctx, memorySummary(game.memory), 470, '17px Georgia, serif');
  lines.forEach((l, i) => ctx.fillText(l, 760, 424 + i * 24));
  if (game.memory.lastQuote) {
    const q = wrapText(ctx, game.memory.lastQuote, 470, '17px Georgia, serif');
    q.forEach((l, i) => ctx.fillText(l, 760, 452 + i * 24));
  }
  ctx.fillStyle = '#8a93a6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click anywhere to close the ledger.', 48, 540);
}

export function drawEnding(ctx, game) {
  ctx.fillStyle = 'rgba(8, 10, 16, 0.82)';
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
  ctx.fillText(`${game.memory.delivered} delivered · ${game.memory.burned} burned · the pigeon carries what you delivered.`, 640, 400);
  ctx.textAlign = 'left';
}
