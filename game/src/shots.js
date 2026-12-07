// Toko Kelontong Ajaib — The Little Magic Shop — screenshot states.
// One job: the four deterministic ?shot= states. EVERY shot shows the SAME
// frozen save — steps 1–13 done, the remedy brewed, all three objects in the
// inventory, Nia's motto on the dialogue line, the coin paid in full and
// remembered. Same step number (14/14), same inventory, same dialogue state
// in every frame: v2's save drifted across its shots, this one does not.
import { game } from './main.js';
import { OPENING_LINE } from './dialogue.js';
import { recordChoice } from './memory.js';

function baseState() {
  game.scene = 'shop';
  game.steps.forEach((s) => { s.done = false; });
  game.memory.choices = [];
  game.memory.lastQuote = '';
  game.inventory = ['coin', 'jar', 'remedy'];
  game.weighed = true;
  game.weighLabel = '';
  game.weighOpen = false;
  game.payOpen = false;
  game.choiceOpen = 0;
  game.ledgerOpen = false;
  game.ending = null;
  game.ended = false;
  game.paid = true;
  game.brewed = true;
  game.purring = true;
  game.niaX = 480;
  game.niaTarget = 480;
  game.niaFacing = 1;
  game.walking = false;
  game.pendingAction = null;
  game.hover = null;
  game.fixedT = 2.0;
  // The frozen save: 13 of 14 steps done, the final choice waiting.
  game.steps.forEach((s) => { if (s.n <= 13) s.done = true; });
  // Nia remembers the coin was paid in full — the kind choice.
  recordChoice(game.memory, 9, 'full');
  // The dialogue line in every shot: Nia's motto, which she repeats whenever
  // you talk to her — a line this save really speaks.
  game.dialogue = OPENING_LINE;
  game.speaker = 'NIA';
}

export const SHOT_STATES = {
  // Cover: the shop at its richest. Nia + Kiko, all five shop hotspots
  // glowing and labelled, the firefly jars brightest, all three objects in
  // the inventory, Nia's motto in the dialogue box.
  cover() {
    baseState();
    // No hover label on the cover: the rings + name/verb plates already label
    // every hotspot, and a stray label at the mouse origin reads as a defect.
  },
  // Play/contrast: the back room at the same save — the remedy shelf where
  // the moonpetal was taken, Kiko's tail by the crates, same step, same
  // inventory, same dialogue line.
  play() {
    baseState();
    game.scene = 'back';
  },
  // Proof: the ledger — big numerals, the puzzle list, save slots, memory.
  // Same save underneath: 13/14 done, three objects, Nia remembers full price.
  proof() {
    baseState();
    game.ledgerOpen = true;
  },
  // Choice: give it, keep it, or sell it — the final choice at the same save.
  // The dialogue line stays Nia's motto, exactly as in the other three shots:
  // the overlay itself carries the choice moment.
  choice() {
    baseState();
    game.choiceOpen = 14;
  },
};

export function applyShot(name) {
  const fn = SHOT_STATES[name];
  if (fn) fn();
}
