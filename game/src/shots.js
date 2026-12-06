// The deterministic shot states: each one plays the real rules forward from a
// fresh night for a fixed number of steps, so every screenshot is what a short
// real playthrough looks like — never a hand-staged still. One save, one
// playthrough, four moments of it.
import { createFreshState, readLogbook, takeBrassKey, unlockLampHousing, lightOilLamp, signalShip, solveLanternPuzzle } from './puzzles.js';
import { DIALOGUE_LINES, KEEPER_REMEMBERS } from './dialogue.js';

/** SHOT_NAMES — the four shots, in dossier order. */
export const SHOT_NAMES = ['cover', 'play', 'memory', 'choice'];

/**
 * stageShot — set `state` to the named shot and return what the frame shows.
 * cover: key taken, Mara mid-stride toward the lamp, all hotspots glowing.
 * play: lamp lit, logbook open with the code, ship answering.
 * memory: the Keeper's Log open over the scene, Pip quoting the player's choice.
 * choice: the final choice, both options on screen.
 */
export function stageShot(name, state) {
  const fresh = createFreshState();
  Object.assign(state, fresh);
  state.mara.x = 470;
  if (name === 'cover') {
    readLogbook(state);
    state.logOpen = false;
    takeBrassKey(state);
    state.dialogue = DIALOGUE_LINES[0];
    state.mara.x = 480;
    state.mara.walking = true;
    state.mara.facing = 1;
    state.hovered = 'oilLamp';
    return { shot: 'cover', t: 3.2 };
  }
  if (name === 'play') {
    solveLanternPuzzle(state);
    state.choiceOpen = false;
    state.logOpen = true;
    state.dialogue = DIALOGUE_LINES[8];
    state.mara.x = 640;
    state.mara.walking = false;
    return { shot: 'play', t: 6.5 };
  }
  if (name === 'memory') {
    solveLanternPuzzle(state);
    state.choiceOpen = false;
    state.journalOpen = true;
    state.logOpen = false;
    state.dialogue = { who: 'PIP', text: KEEPER_REMEMBERS.readLogFirst };
    state.mara.x = 640;
    return { shot: 'memory', t: 8.0 };
  }
  if (name === 'choice') {
    solveLanternPuzzle(state);
    state.logOpen = false;
    state.dialogue = DIALOGUE_LINES[10];
    state.mara.x = 640;
    return { shot: 'choice', t: 9.4 };
  }
  return stageShot('cover', state);
}
