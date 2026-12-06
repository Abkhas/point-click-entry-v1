// The five-step puzzle chain, solved from the story — never combine-everything.
// read the logbook -> take the brass key -> unlock the lamp housing -> light the
// oil lamp -> signal the ship with its code. Then the final choice: two endings.
import { SIGNAL_CODE, SIGNAL_CODE_TEXT } from './config.js';
import { DIALOGUE_LINES } from './dialogue.js';

/** PUZZLE_STEPS — the five steps, each with the line it unlocks. */
export const PUZZLE_STEPS = [
  { id: 'readLog', name: 'Read the logbook', hint: 'The captain’s signal code is written there.' },
  { id: 'takeKey', name: 'Take the brass key', hint: 'Cold brass, lying on the gallery stones.' },
  { id: 'unlock', name: 'Unlock the lamp housing', hint: 'The brass key fits the lamp-room lock.' },
  { id: 'lightLamp', name: 'Light the oil lamp', hint: 'Mara’s own lamp, lit for the last time.' },
  { id: 'signalShip', name: 'Signal the ship', hint: 'Flash the code: LONG — SHORT — LONG.' },
];

/** createFreshState — a new night: nothing solved, Mara at her post. */
export function createFreshState() {
  return {
    step: 0,
    logRead: false,
    hasKey: false,
    unlocked: false,
    lampLit: false,
    signalSent: false,
    shipAnswered: false,
    choiceOpen: false,
    ending: null,
    logOpen: false,
    journalOpen: false,
    selectedItem: null,
    hovered: null,
    dialogue: DIALOGUE_LINES[0],
    memory: [],
    mara: { x: 470, facing: 1, walking: false },
    pendingUse: null,
  };
}

/** readLogbook — step 1: the logbook gives up the ship's signal code. */
export function readLogbook(state) {
  if (state.logRead) return state.dialogue;
  state.logRead = true;
  state.logOpen = true;
  state.step = 1;
  state.memory.push('readLogFirst');
  state.dialogue = DIALOGUE_LINES[2];
  return state.dialogue;
}

/** takeBrassKey — step 2: the key joins the inventory. */
export function takeBrassKey(state) {
  if (state.hasKey) return state.dialogue;
  state.hasKey = true;
  state.step = 2;
  state.memory.push('tookKey');
  state.dialogue = DIALOGUE_LINES[4];
  return state.dialogue;
}

/** unlockLampHousing — step 3: the brass key opens the lamp room. */
export function unlockLampHousing(state) {
  if (!state.hasKey) {
    state.dialogue = { who: 'MARA', text: 'Locked. The lamp room needs its brass key.' };
    return state.dialogue;
  }
  if (state.unlocked) return state.dialogue;
  state.unlocked = true;
  state.step = 3;
  state.dialogue = DIALOGUE_LINES[5];
  return state.dialogue;
}

/** lightOilLamp — step 4: Mara's lamp burns; the lamp room becomes the brightest place. */
export function lightOilLamp(state) {
  if (!state.unlocked) {
    state.dialogue = { who: 'MARA', text: 'The housing is locked shut. The key first.' };
    return state.dialogue;
  }
  if (state.lampLit) return state.dialogue;
  state.lampLit = true;
  state.step = 4;
  state.memory.push('litLamp');
  state.dialogue = DIALOGUE_LINES[6];
  return state.dialogue;
}

/** signalShip — step 5: flash the code; the captain answers from the dark. */
export function signalShip(state) {
  if (!state.lampLit) {
    state.dialogue = { who: 'MARA', text: 'No light, no signal. The lamp first.' };
    return state.dialogue;
  }
  if (state.signalSent) return state.dialogue;
  state.signalSent = true;
  state.shipAnswered = true;
  state.step = 5;
  state.choiceOpen = true;
  state.dialogue = DIALOGUE_LINES[8];
  return state.dialogue;
}

/** solveLanternPuzzle — run the whole chain in order, as the autopilot does. */
export function solveLanternPuzzle(state) {
  readLogbook(state);
  takeBrassKey(state);
  unlockLampHousing(state);
  lightOilLamp(state);
  signalShip(state);
  return state;
}

/** chooseEnding — the final choice: guide the ship home, or let it go dark. */
export function chooseEnding(state, ending) {
  if (!state.choiceOpen || state.ending) return state.dialogue;
  state.ending = ending;
  state.choiceOpen = false;
  if (ending === 'home') {
    state.dialogue = DIALOGUE_LINES[11];
    state.step = 6;
  } else {
    state.lampLit = false;
    state.memory.push('dousedLight');
    state.dialogue = DIALOGUE_LINES[12];
    state.step = 6;
  }
  return state.dialogue;
}

/** signalCodeFlashes — the code as flashes, for the signal animation. */
export function signalCodeFlashes() {
  return SIGNAL_CODE.map((kind) => (kind === 'long' ? 0.9 : 0.3));
}

/** signalCodeText — the code as printed in the logbook. */
export function signalCodeText() {
  return SIGNAL_CODE_TEXT;
}
