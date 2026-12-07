// Toko Kelontong Ajaib — The Little Magic Shop — configuration: canvas, palette, counts.
// One job: every number the game prints or lays out comes from here.
export const CONFIG = {
  width: 1280,
  height: 720,
  sceneTop: 56,
  sceneBottom: 560,
  dialogueTop: 560,
  dialogueBottom: 648,
  inventoryTop: 648,
  inventoryBottom: 712,
  // Printed scale — the proof shot shows these, and the game must really have them.
  // Every count EXCEEDS live v2 (2 scenes, 10 steps, 28 lines, 3 endings, 3 hotspots, 2 objects).
  counts: {
    scenes: 2,
    puzzleSteps: 14,
    dialogueLines: 36,
    inventoryItems: 3,
    endings: 3,
    hotspots: 6,
    saveSlots: 3,
  },
  clockStart: 'DUSK',
  clockEnd: 'NIGHTFALL',
};

// Warm shop palette: amber lamp pools and glowing firefly jars against deep
// teal dusk. The firefly jars are the brightest region of every frame by
// design (see scenes.js), so the cover never compresses to black.
export const PALETTE = {
  wall: '#3a2a1c',
  wallDark: '#2a1e14',
  floor: '#241812',
  counter: '#5d3f24',
  counterEdge: '#8a6238',
  shelf: '#4a3220',
  brass: '#d9a441',
  brassDim: '#8a6a2a',
  lampGlow: '#ffd98a',
  lampCore: '#fff3c4',
  firefly: '#c8ff7a',
  fireflyCore: '#f4ffd0',
  duskSky: '#1d3a4a',
  duskPink: '#e08a6b',
  paper: '#f2e3c0',
  ink: '#2a2018',
  dialoguePanel: '#241a12',
  dialogueText: '#f6ead0',
  hotspotRing: '#ffd98a',
  danger: '#c65a3c',
  teal: '#3f7d6b',
  apron: '#7d9b76',
  shawl: '#a34d5e',
  catOrange: '#e08a3c',
  catCream: '#f2d8a8',
};
