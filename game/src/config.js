// The Lighthouse Keeper's Last Night — canvas, palette and tuning constants.
// One painted dusk scene, 1280x720, warm lamp against a cold storm sea.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 566;
export const SEED = 7;

// Dusk palette: cold blue-grey sea and sky, warm amber lamp light.
export const PALETTE = {
  skyTop: '#1c2a44',
  skyMid: '#3a4a63',
  skyLow: '#c96f3f',
  horizonGlow: '#e8a35c',
  seaDeep: '#16283e',
  seaMid: '#22405c',
  seaFoam: '#9fc3d8',
  rock: '#232a33',
  towerStone: '#8a7f70',
  towerDark: '#5d5348',
  galleryRail: '#2c2620',
  lampGlass: '#ffd98a',
  lampCore: '#fff3c4',
  beam: 'rgba(255, 214, 130, 0.28)',
  maraCoat: '#14100c',
  maraRim: '#ffb45e',
  panel: 'rgba(10, 14, 22, 0.92)',
  panelEdge: '#e8a35c',
  ink: '#f4ead6',
  dimInk: '#c9b896',
  gold: '#e8a35c',
  gull: '#e8e4da',
};

// The ship's signal code, learned from the logbook: long, short, long.
export const SIGNAL_CODE = ['long', 'short', 'long'];
export const SIGNAL_CODE_TEXT = 'LONG — SHORT — LONG';

// Where the three hotspots sit in the scene.
export const HOTSPOT_SPOTS = {
  logbook: { x: 1010, y: 512, r: 46 },
  brassKey: { x: 296, y: 548, r: 44 },
  oilLamp: { x: 640, y: 268, r: 58 },
};

// Mara's walk: gallery floor, speed in pixels per second.
export const MARA_START_X = 470;
export const MARA_WALK_SPEED = 150;
export const MARA_HOME_X = 470;

/** mulberry32 — the game's only randomness, seeded so every shot repeats. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clamp a number into a range. */
export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}
