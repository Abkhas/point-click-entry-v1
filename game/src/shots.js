// The Last Telegram Office, 1947 — screenshot states.
// One job: the four deterministic ?shot= states. Every shot shows the same
// run — one save, telegram + brass stamp in the inventory, telegrams 1 and 2
// delivered — at four different moments of that run.
import { game } from './main.js';
import { DIALOGUE, OPENING_LINE } from './dialogue.js';
import { recordChoice } from './memory.js';

function baseState() {
  game.scene = 'office';
  game.steps.forEach((s) => { s.done = false; });
  game.memory.choices = [];
  game.memory.delivered = 0;
  game.memory.burned = 0;
  game.memory.lastQuote = '';
  game.inventory = ['telegram', 'stamp'];
  game.drawerOpen = false;
  game.cageOpen = false;
  game.stampChoiceOpen = false;
  game.choiceOpen = 0;
  game.ledgerOpen = false;
  game.ending = null;
  game.ended = false;
  game.eliasX = 760;
  game.eliasTarget = 760;
  game.walking = false;
  game.pendingAction = null;
  game.hover = null;
  game.fixedT = 2.0;
}

export const SHOT_STATES = {
  // Cover: the office at its richest. The opening line is the telegram's own
  // text — the inventory telegram carries it — so the cover is truthful to
  // the save it shows.
  cover() {
    baseState();
    game.steps.forEach((s) => { if (s.n <= 5) s.done = true; });
    game.dialogue = OPENING_LINE;
    game.speaker = 'THE SENDER';
    game.hover = null;
  },
  // Mid-solve: telegram 2 arrives, and the sender quotes telegram 1 back.
  play() {
    baseState();
    game.steps.forEach((s) => { if (s.n <= 6) s.done = true; });
    recordChoice(game.memory, 1, 'deliver');
    game.dialogue = DIALOGUE[13];
    game.speaker = 'THE SENDER';
  },
  // Proof: the ledger — big numerals, the puzzle list, save slots, memory.
  proof() {
    baseState();
    game.steps.forEach((s) => { if (s.n <= 6) s.done = true; });
    recordChoice(game.memory, 1, 'deliver');
    game.dialogue = DIALOGUE[13];
    game.speaker = 'THE SENDER';
    game.ledgerOpen = true;
  },
  // Choice: telegram 3, deliver or burn, the pigeon freed and waiting.
  choice() {
    baseState();
    game.steps.forEach((s) => { if (s.n <= 9) s.done = true; });
    recordChoice(game.memory, 1, 'deliver');
    recordChoice(game.memory, 2, 'deliver');
    game.cageOpen = true;
    game.dialogue = DIALOGUE[23];
    game.speaker = 'THE SENDER';
    game.choiceOpen = 3;
  },
};

export function applyShot(name) {
  const fn = SHOT_STATES[name];
  if (fn) fn();
}
