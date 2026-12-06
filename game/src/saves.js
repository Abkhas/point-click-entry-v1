// Save slots and progress: one save carries the whole night across all four
// screenshots, so every shot is the same playthrough at a later moment.
import { PUZZLE_STEPS } from './puzzles.js';

/** SAVE_SLOTS — three slots; slot 1 holds the night the screenshots show. */
export const SAVE_SLOTS = [
  { id: 1, name: 'Slot 1 — This night', autosave: true },
  { id: 2, name: 'Slot 2 — Empty', autosave: false },
  { id: 3, name: 'Slot 3 — Empty', autosave: false },
];

/** progressOf — how far a state is through the five-step chain. */
export function progressOf(state) {
  const done = PUZZLE_STEPS.filter((s) => stepDone(state, s.id)).length;
  return { done, total: PUZZLE_STEPS.length, ending: state.ending };
}

/** stepDone — whether one puzzle step is solved in this state. */
export function stepDone(state, stepId) {
  if (stepId === 'readLog') return state.logRead;
  if (stepId === 'takeKey') return state.hasKey;
  if (stepId === 'unlock') return state.unlocked;
  if (stepId === 'lightLamp') return state.lampLit;
  if (stepId === 'signalShip') return state.signalSent;
  return false;
}

/** stepState — done, current or locked, for the journal's puzzle list. */
export function stepState(state, index) {
  const step = PUZZLE_STEPS[index];
  if (stepDone(state, step.id)) return 'done';
  const prev = index === 0 ? null : PUZZLE_STEPS[index - 1];
  if (!prev || stepDone(state, prev.id)) return 'current';
  return 'locked';
}

/** saveGame — snapshot this state into a slot (in-memory; the night is one session). */
export function saveGame(state, slotId) {
  const p = progressOf(state);
  return {
    slot: slotId,
    name: `Night 1 — ${p.done}/${p.total} steps`,
    done: p.done,
    total: p.total,
    ending: p.ending,
    dialogue: state.dialogue.text,
  };
}

/** loadGame — restore a snapshot into a fresh state. */
export function loadGame(snapshot) {
  return {
    slot: snapshot.slot,
    name: snapshot.name,
    done: snapshot.done,
    total: snapshot.total,
    ending: snapshot.ending,
  };
}
