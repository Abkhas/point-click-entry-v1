// Toko Kelontong Ajaib — The Little Magic Shop — game core.
// One job: state, the loop, input, and the HUD (dialogue box, inventory
// strip, choice overlays, ledger). The scenes do the painting; this file
// decides what happens when the player acts. Nia walks the counter to serve
// whatever you touch — walking and using answer at once, never waiting.
import { CONFIG, PALETTE } from './config.js';
import { DIALOGUE, OPENING_LINE, ENDING_LINES, memoryLineFor } from './dialogue.js';
import { HOTSPOTS, hotspotAt, DOORWAY, DOORWAY_BACK } from './hotspots.js';
import {
  NIA_MEMORY, recordChoice, memorySummary,
} from './memory.js';
import {
  PUZZLE_STEPS, currentStep, stepsDone, endingFor,
} from './puzzles.js';
import { drawShop, drawBackRoom } from './scenes.js';
import {
  wrapText, drawPayOverlay, drawWeighOverlay, drawChoiceOverlay, drawLedger, drawEnding,
} from './overlays.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export const game = {
  scene: 'shop',
  steps: PUZZLE_STEPS.map((s) => ({ ...s })),
  dialogue: OPENING_LINE,
  speaker: 'NIA',
  memory: JSON.parse(JSON.stringify(NIA_MEMORY)),
  inventory: ['coin'],
  weighed: false,
  weighLabel: '',
  weighOpen: false,
  payOpen: false,
  choiceOpen: 0, // 0 = none, else the final choice awaiting give/keep/sell
  ledgerOpen: false,
  ending: null,
  ended: false,
  paid: false,
  brewed: false,
  purring: false,
  niaX: 480,
  niaTarget: 480,
  niaFacing: 1,
  walking: false,
  pendingAction: null,
  hover: null,
  mouse: { x: 0, y: 0 },
  t: 0,
  fixedT: null, // set by shots: deterministic renders
  saveSlots: [
    { name: 'SLOT 1 — DUSK', progress: 'STEP 14 / 14 · REMEDY BREWED' },
    { name: 'SLOT 2', progress: 'EMPTY SLOT' },
    { name: 'SLOT 3', progress: 'EMPTY SLOT' },
  ],
};

export function stateForShots() {
  return {
    stepsDone: stepsDone(game.steps),
    weighed: game.weighed,
    paid: game.paid,
    brewed: game.brewed,
    purring: game.purring,
    niaX: game.niaX,
    niaFacing: game.niaFacing,
    hotspots: HOTSPOTS,
    currentHotspot: game.hover,
  };
}

function say(line, speaker = 'NIA') {
  game.dialogue = line;
  game.speaker = speaker;
  statusEl.textContent = `${speaker}: ${line}`;
}

function completeStep() {
  const step = currentStep(game.steps);
  if (step) step.done = true;
}

function payChoice() {
  const c = game.memory.choices.find((x) => x.step === 9);
  return c ? c.choice : null;
}

function nudge(hotspotId) {
  const step = currentStep(game.steps);
  if (!step) return;
  if (step.hotspot === 'choice') {
    say('Choose first — give it, keep it, or sell it. The fireflies are watching.', 'NIA');
    return;
  }
  const want = HOTSPOTS.find((h) => h.id === step.hotspot);
  if (step.hotspot === 'nia') { say('Talk to Nia first — she is waiting by the scale.', 'KIKO'); return; }
  if (step.hotspot === 'door') { say('Through the doorway, dear — the back room is waiting.', 'NIA'); return; }
  say(`Not yet. ${want ? want.name + ' first — ' + want.verb.toLowerCase() + '.' : ''}`, 'NIA');
}

function doHotspot(h) {
  const step = currentStep(game.steps);
  if (!step) return;
  if (step.hotspot !== h.id) { nudge(h.id); return; }
  switch (step.n) {
    case 1:
      say(DIALOGUE[3]);
      completeStep();
      break;
    case 2:
      if (!game.inventory.includes('jar')) game.inventory.push('jar');
      say(DIALOGUE[4]);
      completeStep();
      break;
    case 3:
      game.weighed = true;
      game.weighLabel = 'Three fireflies on the left pan — the beam sits level.';
      game.weighOpen = true;
      say(DIALOGUE[6]);
      completeStep();
      break;
    case 4:
      say(DIALOGUE[8], 'KIKO');
      completeStep();
      break;
    case 7:
      say(DIALOGUE[11]);
      completeStep();
      break;
    case 10:
      game.weighLabel = 'One moonpetal on the right pan — the beam sits level again.';
      game.weighOpen = true;
      say(DIALOGUE[17]);
      completeStep();
      break;
    case 11:
      game.brewed = true;
      if (!game.inventory.includes('remedy')) game.inventory.push('remedy');
      say(DIALOGUE[19]);
      completeStep();
      break;
    case 13:
      game.purring = true;
      say(DIALOGUE[23], 'KIKO');
      completeStep();
      break;
    default:
      break;
  }
}

function doNia() {
  const step = currentStep(game.steps);
  if (!step) return;
  if (step.hotspot !== 'nia') {
    // Nia repeats her motto whenever you talk to her off-script — the line
    // the cover shows is one she really says at this save.
    say(DIALOGUE[0]);
    return;
  }
  if (step.n === 5) {
    say(DIALOGUE[9]);
    completeStep();
  } else if (step.n === 12) {
    say(memoryLineFor(payChoice()));
    completeStep();
  }
}

function goThroughDoor() {
  const step = currentStep(game.steps);
  if (game.scene === 'shop') {
    game.scene = 'back';
    if (step && step.n === 6) {
      say(DIALOGUE[10]);
      completeStep();
    } else {
      say(DIALOGUE[10]);
    }
    return;
  }
  game.scene = 'shop';
  if (step && step.n === 8) {
    say(DIALOGUE[12]);
    completeStep();
  } else {
    say('Back at the counter. The scale is waiting.', 'NIA');
  }
}

function openChoice() {
  say(DIALOGUE[25]);
}

export function choosePay(choice) {
  if (!game.payOpen) return;
  recordChoice(game.memory, 9, choice);
  game.paid = true;
  game.payOpen = false;
  say(choice === 'haggle' ? DIALOGUE[14] : DIALOGUE[15]);
  const step = currentStep(game.steps);
  if (step && step.hotspot === 'till') completeStep();
}

export function choose(choice) {
  if (!game.choiceOpen) return;
  recordChoice(game.memory, 14, choice);
  game.choiceOpen = 0;
  const step = currentStep(game.steps);
  if (step && step.hotspot === 'choice') completeStep();
  game.ending = endingFor(game.memory);
  game.ended = true;
  say(ENDING_LINES[game.ending], 'NIA');
}

function clickAt(px, py) {
  // Overlays eat clicks first.
  if (game.weighOpen) { game.weighOpen = false; return; }
  if (game.payOpen) {
    if (py >= 300 && py <= 380) {
      if (px >= 380 && px <= 600) { choosePay('full'); return; }
      if (px >= 680 && px <= 900) { choosePay('haggle'); return; }
    }
    return;
  }
  if (game.choiceOpen) {
    if (py >= 300 && py <= 380) {
      if (px >= 220 && px <= 440) { choose('give'); return; }
      if (px >= 530 && px <= 750) { choose('keep'); return; }
      if (px >= 840 && px <= 1060) { choose('sell'); return; }
    }
    return;
  }
  if (game.ledgerOpen) { game.ledgerOpen = false; return; }
  // Doorway navigation — check it before hotspots.
  if (game.scene === 'shop'
    && px >= DOORWAY.x - 10 && px <= DOORWAY.x + DOORWAY.w + 10
    && py >= 290 && py <= 360) {
    goThroughDoor();
    return;
  }
  if (game.scene === 'back'
    && px >= DOORWAY_BACK.x - 10 && px <= DOORWAY_BACK.x + DOORWAY_BACK.w + 10
    && py >= 290 && py <= 360) {
    goThroughDoor();
    return;
  }
  // The final choice opens its overlay when the counter area is used.
  const step = currentStep(game.steps);
  if (step && step.hotspot === 'choice' && !game.choiceOpen) {
    if (game.scene === 'shop' && py > CONFIG.sceneTop && py < CONFIG.sceneBottom) {
      game.choiceOpen = 14;
      openChoice();
      return;
    }
  }
  // The pay choice opens its overlay at the till.
  if (step && step.n === 9 && game.scene === 'shop') {
    const h = HOTSPOTS.find((x) => x.id === 'till');
    const dx = px - h.x, dy = py - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) {
      game.payOpen = true;
      say(DIALOGUE[13]);
      return;
    }
  }
  // Nia herself, in the shop — her click region follows where she has walked to.
  if (game.scene === 'shop'
    && px >= game.niaX - 60 && px <= game.niaX + 60
    && py >= 250 && py <= 395) {
    doNia();
    return;
  }
  const h = hotspotAt(px, py, game.scene);
  if (h) {
    // Nia walks the counter to the hotspot, then uses it — at once, no waiting.
    game.niaTarget = Math.max(330, Math.min(1010, h.x));
    game.niaFacing = game.niaTarget >= game.niaX ? 1 : -1;
    game.walking = true;
    game.pendingAction = () => doHotspot(h);
    return;
  }
}

function stepLogic(dt) {
  if (game.walking) {
    const dx = game.niaTarget - game.niaX;
    const step = 420 * dt;
    if (Math.abs(dx) <= step) {
      game.niaX = game.niaTarget;
      game.walking = false;
      const action = game.pendingAction;
      game.pendingAction = null;
      if (action) action();
    } else {
      game.niaX += Math.sign(dx) * step;
    }
  }
}

function drawTopBar() {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('TOKO KELONTONG AJAIB — THE LITTLE MAGIC SHOP', 24, 36);
  const step = currentStep(game.steps);
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${game.ended ? 'FINISHED' : `STEP ${stepsDone(game.steps) + 1} / 14`}   ·   ${CONFIG.clockStart}   ·   LEDGER [M]`,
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
  ctx.fillStyle = '#1d140d';
  ctx.fillRect(0, CONFIG.inventoryTop, 1280, CONFIG.inventoryBottom - CONFIG.inventoryTop);
  ctx.fillStyle = PALETTE.brassDim;
  ctx.fillRect(0, CONFIG.inventoryTop, 1280, 2);
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('INVENTORY', 24, CONFIG.inventoryTop + 40);
  const items = [
    { id: 'jar', label: 'FIREFLY JAR', has: game.inventory.includes('jar') },
    { id: 'coin', label: 'COPPER COIN', has: game.inventory.includes('coin') },
    { id: 'remedy', label: 'BREWED REMEDY', has: game.inventory.includes('remedy') },
  ];
  items.forEach((item, i) => {
    const x = 170 + i * 210;
    ctx.fillStyle = item.has ? '#3a2a1c' : '#161a24';
    ctx.fillRect(x, CONFIG.inventoryTop + 12, 200, 44);
    ctx.strokeStyle = item.has ? PALETTE.brass : '#3a4152';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, CONFIG.inventoryTop + 12, 200, 44);
    ctx.fillStyle = item.has ? '#f2e8d0' : '#5a6274';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(item.has ? `✦  ${item.label}` : `·  ${item.label} — NOT YET`, x + 12, CONFIG.inventoryTop + 40);
  });
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(memorySummary(game.memory), 1256, CONFIG.inventoryTop + 40);
  ctx.textAlign = 'left';
}

function drawHoverLabel() {
  if (!game.hover || game.scene !== 'shop' && game.scene !== 'back') return;
  const h = HOTSPOTS.find((x) => x.id === game.hover);
  if (!h) return;
  const x = Math.min(Math.max(game.mouse.x + 14, 8), 1000);
  const y = Math.min(Math.max(game.mouse.y - 12, 64), 520);
  ctx.fillStyle = 'rgba(20,16,10,0.92)';
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(`${h.name} — ${h.verb}`).width + 20;
  ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`${h.name} — ${h.verb}`, x + 10, y + 18);
}

function draw() {
  const t = game.fixedT !== null ? game.fixedT : game.t;
  if (game.scene === 'shop') drawShop(ctx, stateForShots(), t);
  else drawBackRoom(ctx, stateForShots(), t);
  drawTopBar();
  drawDialogueBox();
  drawInventoryStrip();
  if (game.weighOpen) drawWeighOverlay(ctx, game);
  if (game.payOpen) drawPayOverlay(ctx);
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
  const h = game.scene === 'shop' || game.scene === 'back' ? hotspotAt(p.x, p.y, game.scene) : null;
  game.hover = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { game.ledgerOpen = !game.ledgerOpen; return; }
  if (e.key === 'Escape') {
    game.weighOpen = false;
    game.payOpen = false;
    game.ledgerOpen = false;
    return;
  }
  const map = { 1: 'jar', 2: 'recipe', 3: 'scale', 4: 'till', 5: 'kiko', 6: 'shelf' };
  const id = map[e.key];
  if (id) {
    const h = HOTSPOTS.find((x) => x.id === id);
    if (h && h.scene === game.scene) {
      game.niaTarget = Math.max(330, Math.min(1010, h.x));
      game.niaFacing = game.niaTarget >= game.niaX ? 1 : -1;
      game.walking = true;
      game.pendingAction = () => doHotspot(h);
    }
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const step = currentStep(game.steps);
    if (step && step.hotspot === 'choice' && !game.choiceOpen) {
      game.choiceOpen = 14;
      openChoice();
    }
  }
});

// Test hooks: the playtest driver and the screenshot driver use these.
window.__game = {
  game,
  clickAt,
  choose,
  choosePay,
  say,
  stepsDone: () => stepsDone(game.steps),
  currentStep: () => currentStep(game.steps),
};
window.__shot = function () {
  draw();
  return canvas.toDataURL('image/jpeg', 0.85);
};

requestAnimationFrame(frame);
