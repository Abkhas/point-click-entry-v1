// Boot, input routing and the game loop. Clicking a hotspot makes Mara walk
// to it first, then use it — walking and using answer at once. Hovering shows
// a label and a cursor that says what will happen. Nothing ever makes the
// player wait: every click answers instantly.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { walkMaraToward } from './character.js';
import { HOTSPOTS, hotspotAt } from './hotspots.js';
import { inventorySlotAt, selectItem, useSelectedOn, INVENTORY_POS } from './inventory.js';
import { createFreshState, readLogbook, takeBrassKey, unlockLampHousing, lightOilLamp, signalShip, chooseEnding } from './puzzles.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';
import { playClick, playChime, playSignal } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const state = createFreshState();
// Test hook: the playtest harness reads the live state through this.
window.__lighthouse = { state };
let fixedTime = null;
let mouse = { x: -100, y: -100 };

if (shotName) {
  const staged = stageShot(shotName, state);
  fixedTime = staged.t;
  drawFrame(ctx, state, fixedTime, null);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    update(dt);
    drawFrame(ctx, state, t, mouse);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** update — walk Mara toward her pending hotspot, then use it on arrival. */
function update(dt) {
  if (state.pendingUse) {
    const arrived = walkMaraToward(state.mara, state.pendingUse.standX, dt);
    if (arrived) {
      const use = state.pendingUse;
      state.pendingUse = null;
      useHotspot(use.id);
    }
  }
}

/** useHotspot — what happens when Mara reaches a hotspot and uses it. */
function useHotspot(id) {
  if (id === 'logbook') {
    readLogbook(state);
    playChime();
  } else if (id === 'brassKey') {
    takeBrassKey(state);
    playChime();
  } else if (id === 'oilLamp') {
    if (state.selectedItem === 'brassKey' && !state.unlocked) {
      unlockLampHousing(state);
      state.selectedItem = null;
      playChime();
    } else if (!state.unlocked) {
      unlockLampHousing(state);
      playChime();
    } else if (!state.lampLit) {
      lightOilLamp(state);
      playChime();
    } else if (!state.signalSent) {
      signalShip(state);
      playSignal();
    } else {
      state.dialogue = { who: 'MARA', text: 'The lamp burns. The ship has answered. Now — choose.' };
    }
  }
}

/** canvasPoint — translate a pointer event into canvas coordinates. */
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((ev.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPoint(ev);
  mouse = p;
  const h = hotspotAt(p.x, p.y);
  state.hovered = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
  const slot = inventorySlotAt(state, p.x, p.y, INVENTORY_POS.x, INVENTORY_POS.y);
  if (slot) canvas.style.cursor = 'pointer';
});

canvas.addEventListener('click', (ev) => {
  if (shotName) return;
  playClick();
  const p = canvasPoint(ev);
  // Overlays first: a click dismisses the logbook or journal — unless it lands
  // on a hotspot, in which case Mara walks there too (no wasted click).
  if (state.logOpen) {
    state.logOpen = false;
    if (!hotspotAt(p.x, p.y)) return;
  }
  if (state.journalOpen) {
    state.journalOpen = false;
    if (!hotspotAt(p.x, p.y)) return;
  }
  if (state.choiceOpen) {
    const cx = (CANVAS_WIDTH - 760) / 2;
    const by = 150 + 140;
    if (p.x >= cx + 30 && p.x <= cx + 350 && p.y >= by && p.y <= by + 84) {
      chooseEnding(state, 'home');
      playChime();
    } else if (p.x >= cx + 760 - 350 && p.x <= cx + 730 && p.y >= by && p.y <= by + 84) {
      chooseEnding(state, 'dark');
      playChime();
    }
    return;
  }
  // Inventory slots.
  const slot = inventorySlotAt(state, p.x, p.y, INVENTORY_POS.x, INVENTORY_POS.y);
  if (slot) {
    state.selectedItem = selectItem(state, slot);
    return;
  }
  // Hotspots: Mara walks there, then uses it.
  const h = hotspotAt(p.x, p.y);
  if (h) {
    const use = useSelectedOn(state, h.id);
    if (use === 'unlock' && !state.unlocked) {
      state.pendingUse = { id: 'oilLamp', standX: 640 };
    } else {
      state.pendingUse = { id: h.id, standX: h.standX };
    }
    return;
  }
});

document.addEventListener('keydown', (ev) => {
  if (shotName) return;
  if (ev.key === 'j' || ev.key === 'J') {
    state.journalOpen = !state.journalOpen;
    state.logOpen = false;
  }
  if (ev.key === 'Escape') {
    state.journalOpen = false;
    state.logOpen = false;
  }
});
