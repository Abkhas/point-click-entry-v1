// The Last Telegram Office, 1947 — configuration: canvas, palette, counts.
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
  counts: {
    scenes: 2,
    puzzleSteps: 10,
    dialogueLines: 28,
    inventoryItems: 2,
    endings: 3,
    hotspots: 3,
    saveSlots: 3,
  },
  clockStart: '11:47 PM',
  clockEnd: '12:00 AM',
};

// Noir palette: cold blue rain against one warm lamp pool. The lamp is the
// brightest region of every office frame by design (see scenes.js).
export const PALETTE = {
  wall: '#171d29',
  wallDark: '#10151f',
  floor: '#1d1712',
  desk: '#4a3220',
  deskEdge: '#6b4a2f',
  brass: '#d9a441',
  brassDim: '#8a6a2a',
  lampGlow: '#ffd98a',
  lampCore: '#fff3c4',
  rainBlue: '#2c4a6b',
  windowNight: '#0a1626',
  paper: '#efe3c8',
  ink: '#23201a',
  dialoguePanel: '#0c0f16',
  dialogueText: '#f2e8d0',
  hotspotRing: '#ffd98a',
  danger: '#e0654f',
  teal: '#3f7d6b',
  visor: '#2e6b4f',
  shirt: '#efe8d8',
  suit: '#23232e',
};
