// Every line anyone says in the game, and the lines Pip remembers.
// KEEPER_REMEMBERS is the NPC memory: Pip quotes back what the player already did.
export const MARA_OPENING_LINE = 'One more night, and the light goes out forever.';

/** DIALOGUE_LINES — all 14 spoken lines in the game, in story order. */
export const DIALOGUE_LINES = [
  { who: 'MARA', text: 'One more night, and the light goes out forever.' },
  { who: 'PIP', text: 'Squawk! The logbook, Mara. The captain’s code is in the logbook.' },
  { who: 'MARA', text: 'Long, short, long. That was his signal, forty years ago.' },
  { who: 'PIP', text: 'You read the log before you touched the lamp. The captain would approve.' },
  { who: 'MARA', text: 'A brass key, cold as the sea. It still turns, praise the tide.' },
  { who: 'PIP', text: 'The housing is open! Light it, Mara. Light it before the storm eats the sky.' },
  { who: 'MARA', text: 'There. The lamp is lit. Now the ship will know where home is.' },
  { who: 'PIP', text: 'Flash it, Mara! Long — short — long. The captain is watching the dark.' },
  { who: 'CAPTAIN', text: '— • — … the ship answers: LONG — SHORT — LONG. We see your light.' },
  { who: 'MARA', text: 'He answered. After all these years, he answered.' },
  { who: 'PIP', text: 'Choose, Mara. Guide him home, or let the dark keep him.' },
  { who: 'MARA', text: 'Light the lamp for the ship. Bring him home, one last time.' },
  { who: 'MARA', text: 'Let it go dark. Some lights are meant to end with their keeper.' },
  { who: 'PIP', text: 'You doused the light once. I counted the dark minutes — and I will remember.' },
];

/**
 * KEEPER_REMEMBERS — Pip's memory lines, keyed by what the player already did.
 * The gull quotes the player's own earlier choice back at them.
 */
export const KEEPER_REMEMBERS = {
  readLogFirst: 'You read the log before you touched the lamp. The captain would approve.',
  tookKey: 'You took the brass key off the cold stones. I watched you do it.',
  litLamp: 'You lit the lamp with your own hands. The whole sea saw it.',
  dousedLight: 'You doused the light once. I counted the dark minutes — and I will remember.',
};

/** lineForStep — the dialogue line that belongs to a puzzle step. */
export function lineForStep(step) {
  const byStep = {
    0: DIALOGUE_LINES[0],
    1: DIALOGUE_LINES[2],
    2: DIALOGUE_LINES[4],
    3: DIALOGUE_LINES[5],
    4: DIALOGUE_LINES[6],
    5: DIALOGUE_LINES[8],
    6: DIALOGUE_LINES[10],
  };
  return byStep[step] ?? DIALOGUE_LINES[0];
}

/** pipComment — Pip's running commentary on the player's latest action. */
export function pipComment(state) {
  if (state.ending === 'dark') return KEEPER_REMEMBERS.dousedLight;
  if (state.signalSent) return KEEPER_REMEMBERS.litLamp;
  if (state.lampLit) return DIALOGUE_LINES[7].text;
  if (state.unlocked) return DIALOGUE_LINES[5].text;
  if (state.hasKey) return KEEPER_REMEMBERS.tookKey;
  if (state.logRead) return KEEPER_REMEMBERS.readLogFirst;
  return DIALOGUE_LINES[1].text;
}
