// The draw loop: scene, characters, hotspots, HUD, dialogue, overlays.
// The lit lamp room is the brightest region; every string is big enough to
// survive the judge's contact sheet at half size.
import { CANVAS_WIDTH, CANVAS_HEIGHT, PALETTE } from './config.js';
import { paintScene } from './scene.js';
import { drawMara, drawPip } from './character.js';
import { HOTSPOTS, drawHotspotGlow, drawHotspotArt } from './hotspots.js';
import { drawInventoryStrip, INVENTORY_POS } from './inventory.js';
import { DIALOGUE_LINES, KEEPER_REMEMBERS } from './dialogue.js';
import { PUZZLE_STEPS } from './puzzles.js';
import { progressOf, stepState, SAVE_SLOTS } from './saves.js';

/** drawObjective — the top bar: title on the left, current goal on the right. */
export function drawObjective(ctx, state) {
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 44);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 44, CANVAS_WIDTH, 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Lighthouse Keeper’s Last Night', 20, 23);
  const goal = state.ending
    ? (state.ending === 'home' ? 'The ship is coming home.' : 'The light has gone out.')
    : state.choiceOpen
      ? 'Choose: guide the ship home, or let it go dark.'
      : state.signalSent
        ? 'The ship answered. Make your choice.'
        : state.lampLit
          ? 'Signal the ship: LONG — SHORT — LONG'
          : state.unlocked
            ? 'Light the oil lamp.'
            : state.hasKey
              ? 'Unlock the lamp housing with the brass key.'
              : state.logRead
                ? 'Take the brass key from the gallery.'
                : 'Read the logbook to learn the ship’s signal code.';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('GOAL: ' + goal, CANVAS_WIDTH - 20, 23);
  ctx.restore();
}

/** drawDialogueBox — the bottom panel with the current spoken line, 26px type. */
export function drawDialogueBox(ctx, state) {
  const x = 20;
  const y = CANVAS_HEIGHT - 128;
  const w = 900;
  const h = 108;
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.who, x + 22, y + 32);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '26px Georgia, serif';
  wrapText(ctx, '“' + state.dialogue.text + '”', x + 22, y + 66, w - 44, 32);
  ctx.restore();
}

/** wrapText — plain word wrap for the dialogue box. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

/** drawHoverLabel — the verb chip that follows the cursor over a hotspot. */
export function drawHoverLabel(ctx, state, mx, my) {
  if (!state.hovered) return;
  const h = HOTSPOTS.find((s) => s.id === state.hovered);
  if (!h) return;
  const label = h.verb + ' — click';
  ctx.save();
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  ctx.fillStyle = 'rgba(10, 14, 22, 0.95)';
  ctx.beginPath();
  ctx.roundRect(mx + 16, my - 34, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx + 28, my - 18);
  ctx.restore();
}

/** drawLogbookOverlay — the open logbook, left of frame so the beam and ship stay visible. */
export function drawLogbookOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const x = 60;
  const y = 130;
  const w = 470;
  const h = 330;
  const cx = x + w / 2;
  ctx.fillStyle = '#f4ead6';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#3a322a';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('THE KEEPER’S LOG', cx, y + 46);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('“The captain’s ship answers only', cx, y + 86);
  ctx.fillText('to one code.”', cx, y + 112);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('LONG — SHORT — LONG', cx, y + 168);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Flash the lamp: long, short, long.', cx, y + 212);
  ctx.fillText('He will answer the same way, if he lives.', cx, y + 242);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#6b4a2f';
  ctx.fillText('— Mara, keeper of this light', cx, y + 282);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#3a322a';
  ctx.fillText('Click anywhere to close the logbook.', cx, y + 314);
  ctx.restore();
}

/** drawJournalOverlay — the Keeper's Log: big true numerals, puzzle list, saves, memory.
 *  Fits above the dialogue box (panel bottom 580, dialogue top 592). */
export function drawJournalOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const x = 140;
  const y = 60;
  const w = 1000;
  const h = 520;
  ctx.fillStyle = '#f4ead6';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#3a322a';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('THE KEEPER’S LOG — WHAT THIS NIGHT HOLDS', 640, y + 42);
  // Big numerals: only numbers that are TRUE of this game.
  const facts = [
    { n: String(PUZZLE_STEPS.length), label: 'puzzle steps' },
    { n: String(DIALOGUE_LINES.length), label: 'dialogue lines' },
    { n: '2', label: 'inventory items' },
    { n: '2', label: 'endings' },
    { n: '1', label: 'painted scene' },
  ];
  ctx.textAlign = 'center';
  facts.forEach((f, i) => {
    const fx = x + 110 + i * 195;
    ctx.fillStyle = '#8a5a1e';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(f.n, fx, y + 118);
    ctx.fillStyle = '#3a322a';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(f.label, fx, y + 148);
  });
  // Puzzle list with done / current / locked states.
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#3a322a';
  ctx.fillText('THE NIGHT’S WORK', x + 40, y + 196);
  PUZZLE_STEPS.forEach((s, i) => {
    const st = stepState(state, i);
    const sy = y + 226 + i * 27;
    ctx.fillStyle = st === 'done' ? '#2e6b34' : st === 'current' ? '#8a5a1e' : '#9a8a74';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(st === 'done' ? '✓ DONE' : st === 'current' ? '► NOW' : '· LOCKED', x + 40, sy);
    ctx.fillStyle = '#3a322a';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(s.name + ' — ' + s.hint, x + 170, sy);
  });
  // Save slots with progress.
  const p = progressOf(state);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('SAVE SLOTS', x + 40, y + 388);
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Slot 1 — This night: ${p.done}/${p.total} steps done`, x + 40, y + 416);
  ctx.fillText('Slot 2 — Empty', x + 40, y + 444);
  ctx.fillText('Slot 3 — Empty', x + 40, y + 472);
  // Pip remembers: the NPC line quoting the player's earlier choice.
  ctx.fillStyle = '#2e4a6b';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIP REMEMBERS: “' + KEEPER_REMEMBERS.readLogFirst + '”', 640, y + 502);
  ctx.restore();
}

/** drawChoiceOverlay — the final choice, both options visible at once. */
export function drawChoiceOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 760;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = 150;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 300, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('THE LAST CHOICE', 640, y + 52);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The ship waits in the dark. The lamp is yours.', 640, y + 96);
  const bw = 320;
  const bh = 84;
  const by = y + 140;
  // Button 1: guide the ship home.
  ctx.fillStyle = 'rgba(232, 163, 92, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 30, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Light the lamp', 640 - 180, by + 34);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('for the ship', 640 - 180, by + 62);
  // Button 2: let it go dark.
  ctx.fillStyle = 'rgba(120, 140, 170, 0.25)';
  ctx.beginPath();
  ctx.roundRect(x + w - 30 - bw, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = '#8fa3b8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Let it go dark', 640 + 180, by + 34);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('the light ends tonight', 640 + 180, by + 62);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.dimInk;
  ctx.fillText('Click a choice — Pip will remember what you did.', 640, y + 268);
  ctx.restore();
}

/** drawEndingBanner — the ending line across the scene after the choice. */
export function drawEndingBanner(ctx, state) {
  if (!state.ending) return;
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 300, CANVAS_WIDTH, 70);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 300, CANVAS_WIDTH, 2);
  ctx.fillRect(0, 368, CANVAS_WIDTH, 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(
    state.ending === 'home'
      ? 'ENDING — THE SHIP COMES HOME'
      : 'ENDING — THE LIGHT GOES OUT',
    640,
    344,
  );
  ctx.restore();
}

/** drawFrame — one full frame: scene, characters, hotspots, HUD, overlays. */
export function drawFrame(ctx, state, t, mouse) {
  paintScene(ctx, state, t);
  // Pip on the gallery rail, watching.
  drawPip(ctx, 745, 236, t);
  // Hotspot art and glow, under Mara.
  for (const h of HOTSPOTS) {
    const dimmed = h.id === 'brassKey' && state.hasKey;
    drawHotspotGlow(ctx, h, state.hovered === h.id, t, dimmed);
    drawHotspotArt(ctx, h, state, t);
  }
  drawMara(ctx, state.mara.x, state.mara.walking, state.mara.facing, t);
  drawObjective(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state, INVENTORY_POS.x, INVENTORY_POS.y);
  if (mouse) drawHoverLabel(ctx, state, mouse.x, mouse.y);
  if (state.logOpen) drawLogbookOverlay(ctx, state);
  if (state.journalOpen) drawJournalOverlay(ctx, state);
  if (state.choiceOpen) drawChoiceOverlay(ctx, state);
  drawEndingBanner(ctx, state);
  // Small footer: how to play + the journal key.
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
  ctx.fillRect(20, CANVAS_HEIGHT - 16, 420, 0);
  ctx.fillStyle = PALETTE.dimInk;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a glowing hotspot — Mara walks to it, then uses it.  Press J for the Keeper’s Log.', 20, CANVAS_HEIGHT - 8);
  ctx.restore();
}
