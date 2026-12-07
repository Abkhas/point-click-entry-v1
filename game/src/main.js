// The Last Telegram Office, 1947 — game core.
// One job: state, the loop, input, and the HUD (dialogue box, inventory
// strip, choice overlay, ledger). The scenes do the painting; this file
// decides what happens when the player acts.
import { CONFIG, PALETTE } from './config.js';
import { DIALOGUE, OPENING_LINE, ENDING_LINES } from './dialogue.js';
import { HOTSPOTS, hotspotAt, LOFT_PIGEON, STAIRS_ARROW } from './hotspots.js';
import {
  SENDER_MEMORY, recordChoice, memorySummary, pigeonLine,
} from './memory.js';
import {
  PUZZLE_STEPS, currentStep, stepsDone, endingFor,
} from './puzzles.js';
import { drawOffice, drawLoft } from './scenes.js';
import {
  wrapText, drawChoiceOverlay, drawStampOverlay, drawLedger, drawEnding,
} from './overlays.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export const game = {
  scene: 'office',
  steps: PUZZLE_STEPS.map((s) => ({ ...s })),
  dialogue: OPENING_LINE,
  speaker: 'THE SENDER',
  memory: JSON.parse(JSON.stringify(SENDER_MEMORY)),
  inventory: ['telegram'],
  drawerOpen: false,
  cageOpen: false,
  stampChoiceOpen: false,
  choiceOpen: 0, // 0 = none, else telegram number awaiting deliver/burn
  ledgerOpen: false,
  ending: null,
  ended: false,
  eliasX: 760,
  eliasTarget: 760,
  walking: false,
  pendingAction: null,
  hover: null,
  mouse: { x: 0, y: 0 },
  t: 0,
  fixedT: null, // set by shots: deterministic renders
  saveSlots: [
    { name: 'SLOT 1 — MIDNIGHT', progress: 'STEP 6 / 10 · 1 DELIVERED' },
    { name: 'SLOT 2', progress: 'EMPTY SLOT' },
    { name: 'SLOT 3', progress: 'EMPTY SLOT' },
  ],
};

export function stateForShots() {
  return {
    stepsDone: stepsDone(game.steps),
    drawerOpen: game.drawerOpen,
    cageOpen: game.cageOpen,
    hotspots: HOTSPOTS,
    currentHotspot: game.hover,
  };
}

function say(line, speaker = 'THE SENDER') {
  game.dialogue = line;
  game.speaker = speaker;
  statusEl.textContent = `${speaker}: ${line}`;
}

function completeStep() {
  const step = currentStep(game.steps);
  if (step) step.done = true;
}

function nudge(hotspotId) {
  const step = currentStep(game.steps);
  if (!step) return;
  if (step.hotspot === 'choice') {
    say('Choose first — deliver it, or burn it. The wire is waiting.', 'ELIAS');
    return;
  }
  const want = HOTSPOTS.find((h) => h.id === step.hotspot);
  say(`Not yet. ${want ? want.name + ' first — ' + want.verb.toLowerCase() + '.' : ''}`, 'ELIAS');
}

function doHotspot(h) {
  const step = currentStep(game.steps);
  if (!step) return;
  if (step.hotspot !== h.id) { nudge(h.id); return; }
  switch (step.n) {
    case 1:
      say(DIALOGUE[0]);
      completeStep();
      break;
    case 2:
      say(DIALOGUE[4]);
      completeStep();
      break;
    case 3:
      game.drawerOpen = true;
      say(DIALOGUE[6], 'ELIAS');
      completeStep();
      break;
    case 4:
      game.stampChoiceOpen = true;
      say('Three stamps. Only one of them is real — pick it.', 'ELIAS');
      break;
    case 5:
      say(DIALOGUE[8], 'ELIAS');
      completeStep();
      break;
    case 7:
      say(
        game.memory.choices[0] && game.memory.choices[0].choice === 'burn'
          ? DIALOGUE[14]
          : DIALOGUE[13],
      );
      completeStep();
      break;
    case 9:
      game.cageOpen = true;
      say(DIALOGUE[18], 'ELIAS');
      completeStep();
      break;
    default:
      break;
  }
}

function openChoice(telegram) {
  game.choiceOpen = telegram;
  say(
    telegram === 1 ? DIALOGUE[9] : telegram === 2 ? DIALOGUE[17] : DIALOGUE[23],
  );
}

export function choose(choice) {
  const telegram = game.choiceOpen;
  if (!telegram) return;
  recordChoice(game.memory, telegram, choice);
  game.choiceOpen = 0;
  const step = currentStep(game.steps);
  if (step && step.hotspot === 'choice') completeStep();
  if (telegram === 3) {
    game.ending = endingFor(game.memory);
    game.ended = true;
    say(ENDING_LINES[game.ending], 'THE SENDER');
  } else if (choice === 'deliver') {
    say(DIALOGUE[11], 'THE SENDER');
  } else {
    say('The paper curls in the lamp flame. Somewhere, a hand stops writing.', 'ELIAS');
  }
}

function takeStamp() {
  if (!game.inventory.includes('stamp')) game.inventory.push('stamp');
  game.stampChoiceOpen = false;
  game.drawerOpen = false;
  say(DIALOGUE[7], 'ELIAS');
  completeStep();
}

function clickAt(px, py) {
  // Overlays eat clicks first.
  if (game.stampChoiceOpen) {
    // Rare stamp is the brass one, centre of the three.
    if (px >= 560 && px <= 720 && py >= 300 && py <= 420) { takeStamp(); return; }
    if (px >= 400 && px <= 880 && py >= 260 && py <= 460) return; // clicked a wrong stamp
    game.stampChoiceOpen = false;
    return;
  }
  if (game.choiceOpen) {
    if (py >= 300 && py <= 380) {
      if (px >= 380 && px <= 600) { choose('deliver'); return; }
      if (px >= 680 && px <= 900) { choose('burn'); return; }
    }
    return;
  }
  if (game.ledgerOpen) { game.ledgerOpen = false; return; }
  // The stairs arrow is navigation, never a choice — check it first.
  if (game.scene === 'office'
    && px >= STAIRS_ARROW.x - 10 && px <= STAIRS_ARROW.x + STAIRS_ARROW.w + 10
    && py >= 290 && py <= 360) {
    game.scene = 'loft';
    say(DIALOGUE[19], 'ELIAS');
    return;
  }
  // A choice step opens its overlay when the desk area is used.
  const step = currentStep(game.steps);
  if (step && step.hotspot === 'choice' && !game.choiceOpen) {
    if (game.scene === 'office' && py > CONFIG.sceneTop && py < CONFIG.sceneBottom) {
      openChoice(step.n === 6 ? 1 : step.n === 8 ? 2 : 3);
      return;
    }
  }
  if (game.scene === 'loft') {
    const dx = px - LOFT_PIGEON.x, dy = py - LOFT_PIGEON.y;
    if (dx * dx + dy * dy <= LOFT_PIGEON.r * LOFT_PIGEON.r) {
      say(pigeonLine(game.memory), 'THE PIGEON');
      return;
    }
    if (px >= 1040 && px <= 1140 && py >= 500 && py <= 560) {
      game.scene = 'office';
      say('Back at the desk. The tape is waiting.', 'ELIAS');
      return;
    }
    return;
  }
  const h = hotspotAt(px, py);
  if (h) {
    // Elias walks to the hotspot, then uses it — at once, no waiting.
    game.eliasTarget = h.x + 130;
    game.walking = true;
    game.pendingAction = () => doHotspot(h);
    return;
  }
}

function stepLogic(dt) {
  if (game.walking) {
    const dx = game.eliasTarget - game.eliasX;
    const step = 420 * dt;
    if (Math.abs(dx) <= step) {
      game.eliasX = game.eliasTarget;
      game.walking = false;
      const action = game.pendingAction;
      game.pendingAction = null;
      if (action) action();
    } else {
      game.eliasX += Math.sign(dx) * step;
    }
  }
}

function drawTopBar() {
  ctx.fillStyle = '#0c0f16';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('THE LAST TELEGRAM OFFICE — 1947', 24, 36);
  const step = currentStep(game.steps);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${game.ended ? 'FINISHED' : `STEP ${stepsDone(game.steps) + 1} / 10`}   ·   ${CONFIG.clockStart}   ·   LEDGER [L]`,
    1256, 36,
  );
  ctx.textAlign = 'left';
}

function drawDialogueBox() {
  ctx.fillStyle = PALETTE.dialoguePanel;
  ctx.fillRect(0, CONFIG.dialogueTop, 1280, CONFIG.dialogueBottom - CONFIG.dialogueTop);
  ctx.fillStyle = PALETTE.brassDim;
  ctx.fillRect(0, CONFIG.dialogueTop, 1280, 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(game.speaker, 24, CONFIG.dialogueTop + 26);
  const lines = wrapText(ctx, game.dialogue, 1232, '26px Georgia, serif');
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = '26px Georgia, serif';
  lines.slice(0, 2).forEach((l, i) => {
    ctx.fillText(l, 24, CONFIG.dialogueTop + 58 + i * 30);
  });
}

function drawInventoryStrip() {
  ctx.fillStyle = '#10141d';
  ctx.fillRect(0, CONFIG.inventoryTop, 1280, CONFIG.inventoryBottom - CONFIG.inventoryTop);
  ctx.fillStyle = PALETTE.brassDim;
  ctx.fillRect(0, CONFIG.inventoryTop, 1280, 2);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('INVENTORY', 24, CONFIG.inventoryTop + 40);
  const items = [
    { id: 'telegram', label: 'TELEGRAM', has: game.inventory.includes('telegram') },
    { id: 'stamp', label: 'BRASS STAMP', has: game.inventory.includes('stamp') },
  ];
  items.forEach((item, i) => {
    const x = 170 + i * 210;
    ctx.fillStyle = item.has ? '#2a2118' : '#161a24';
    ctx.fillRect(x, CONFIG.inventoryTop + 12, 190, 44);
    ctx.strokeStyle = item.has ? PALETTE.brass : '#3a4152';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, CONFIG.inventoryTop + 12, 190, 44);
    ctx.fillStyle = item.has ? '#efe3c8' : '#5a6274';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(item.has ? `✉  ${item.label}` : `·  ${item.label} — NOT YET`, x + 12, CONFIG.inventoryTop + 40);
  });
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(memorySummary(game.memory), 1256, CONFIG.inventoryTop + 40);
  ctx.textAlign = 'left';
}





function drawHoverLabel() {
  if (!game.hover || game.scene !== 'office') return;
  const h = HOTSPOTS.find((x) => x.id === game.hover);
  if (!h) return;
  const x = Math.min(Math.max(game.mouse.x + 14, 8), 1000);
  const y = Math.min(Math.max(game.mouse.y - 12, 64), 520);
  ctx.fillStyle = 'rgba(10,14,22,0.92)';
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(`${h.name} — ${h.verb}`).width + 20;
  ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`${h.name} — ${h.verb}`, x + 10, y + 18);
}

function draw() {
  const t = game.fixedT !== null ? game.fixedT : game.t;
  if (game.scene === 'office') drawOffice(ctx, stateForShots(), t);
  else drawLoft(ctx, stateForShots(), t);
  drawTopBar();
  drawDialogueBox();
  drawInventoryStrip();
  if (game.stampChoiceOpen) drawStampOverlay(ctx);
  if (game.choiceOpen) drawChoiceOverlay(ctx, game);
  if (game.ledgerOpen) drawLedger(ctx, game);
  if (game.ended) drawEnding(ctx, game);
  drawHoverLabel();
}

let last = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
  last = now;
  if (game.fixedT === null) game.t += dt;
  stepLogic(dt);
  draw();
  requestAnimationFrame(frame);
}

function toCanvasCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * CONFIG.width,
    y: ((e.clientY - r.top) / r.height) * CONFIG.height,
  };
}

canvas.addEventListener('click', (e) => {
  const p = toCanvasCoords(e);
  clickAt(p.x, p.y);
});

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvasCoords(e);
  game.mouse = p;
  const h = game.scene === 'office' ? hotspotAt(p.x, p.y) : null;
  game.hover = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'l' || e.key === 'L') { game.ledgerOpen = !game.ledgerOpen; return; }
  if (e.key === 'Escape') {
    game.stampChoiceOpen = false;
    game.ledgerOpen = false;
    return;
  }
  const map = { 1: 'key', 2: 'drawer', 3: 'cage' };
  const id = map[e.key];
  if (id) {
    const h = HOTSPOTS.find((x) => x.id === id);
    game.eliasTarget = h.x + 130;
    game.walking = true;
    game.pendingAction = () => doHotspot(h);
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const step = currentStep(game.steps);
    if (step && step.hotspot === 'choice' && !game.choiceOpen) {
      openChoice(step.n === 6 ? 1 : step.n === 8 ? 2 : 3);
    }
  }
});

// Test hooks: the playtest driver and the screenshot driver use these.
window.__game = {
  game,
  clickAt,
  choose,
  say,
  stepsDone: () => stepsDone(game.steps),
  currentStep: () => currentStep(game.steps),
};
window.__shot = function () {
  draw();
  return canvas.toDataURL('image/jpeg', 0.85);
};

requestAnimationFrame(frame);
