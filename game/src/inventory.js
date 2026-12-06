// The inventory strip: the two objects Mara carries — brass key and oil lamp.
// Click an object to select it, then click a hotspot to use it there.
import { PALETTE } from './config.js';
import { drawBrassKeyIcon, drawOilLampIcon } from './hotspots.js';

/** INVENTORY_POS — top right, clear of the logbook hotspot and the dialogue box. */
export const INVENTORY_POS = { x: 940, y: 76 };

/** INVENTORY_ITEMS — the two objects, both used in the puzzle chain. */
export const INVENTORY_ITEMS = [
  { id: 'brassKey', name: 'Brass key', detail: 'Cold. It still turns.' },
  { id: 'oilLamp', name: 'Oil lamp', detail: 'Mara’s own lamp.' },
];

/** inventoryHas — true when the item is in Mara's possession right now. */
export function inventoryHas(state, id) {
  if (id === 'oilLamp') return true; // Mara carries her lamp from the first frame.
  if (id === 'brassKey') return state.hasKey;
  return false;
}

/** selectItem — pick up an inventory object; clicking it again puts it down. */
export function selectItem(state, id) {
  if (!inventoryHas(state, id)) return state.selectedItem;
  return state.selectedItem === id ? null : id;
}

/** useSelectedOn — use the selected object on a hotspot; returns a note or null. */
export function useSelectedOn(state, hotspotId) {
  if (state.selectedItem === 'brassKey' && hotspotId === 'oilLamp') return 'unlock';
  if (state.selectedItem === 'oilLamp' && hotspotId === 'oilLamp') return 'light';
  return null;
}

/** drawInventoryStrip — the two slots with icons AND text labels, bottom right. */
export function drawInventoryStrip(ctx, state, x, y) {
  const slotW = 150;
  const slotH = 64;
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x - 12, y - 30, slotW * 2 + 34, slotH + 42, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.dimInk;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('INVENTORY', x, y - 12);
  INVENTORY_ITEMS.forEach((item, i) => {
    const sx = x + i * (slotW + 10);
    const owned = inventoryHas(state, item.id);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(232, 163, 92, 0.28)' : 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(sx, y, slotW, slotH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(232, 163, 92, 0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.2;
    ctx.stroke();
    ctx.globalAlpha = owned ? 1 : 0.3;
    if (item.id === 'brassKey') drawBrassKeyIcon(ctx, sx + 30, y + 32, 0.9);
    else drawOilLampIcon(ctx, sx + 30, y + 32, 0.9, state.lampLit);
    ctx.globalAlpha = 1;
    ctx.fillStyle = owned ? PALETTE.ink : PALETTE.dimInk;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(item.name, sx + 56, y + 28);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.dimInk;
    ctx.fillText(owned ? item.detail : 'Not yet found', sx + 56, y + 48);
  });
  ctx.restore();
}

/** inventorySlotAt — which inventory slot a point falls in, or null. */
export function inventorySlotAt(state, px, py, x, y) {
  const slotW = 150;
  const slotH = 64;
  for (let i = 0; i < INVENTORY_ITEMS.length; i += 1) {
    const sx = x + i * (slotW + 10);
    if (px >= sx && px <= sx + slotW && py >= y && py <= y + slotH) return INVENTORY_ITEMS[i].id;
  }
  return null;
}
