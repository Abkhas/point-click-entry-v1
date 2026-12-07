// The Last Telegram Office, 1947 — puzzle steps.
// One job: the ten-step story chain and what each step does. No step combines
// everything with everything: each step is one clear action on one hotspot,
// and each telegram is a real choice the sender remembers.
export const PUZZLE_STEPS = [
  { n: 1, name: 'Read telegram 1', hotspot: 'key', done: false },
  { n: 2, name: 'Decode the Morse', hotspot: 'key', done: false },
  { n: 3, name: 'Open the stamp drawer', hotspot: 'drawer', done: false },
  { n: 4, name: 'Take the rare stamp', hotspot: 'drawer', done: false },
  { n: 5, name: 'Stamp the reply', hotspot: 'key', done: false },
  { n: 6, name: 'Telegram 1: deliver or burn', hotspot: 'choice', done: false },
  { n: 7, name: 'Read telegram 2 — the sender remembers', hotspot: 'key', done: false },
  { n: 8, name: 'Telegram 2: deliver or burn', hotspot: 'choice', done: false },
  { n: 9, name: 'Open the pigeon cage', hotspot: 'cage', done: false },
  { n: 10, name: 'Telegram 3: deliver or burn', hotspot: 'choice', done: false },
];

export function currentStep(steps) {
  return steps.find((s) => !s.done) || null;
}

export function stepsDone(steps) {
  return steps.filter((s) => s.done).length;
}

// Which hotspot the current step wants. The game never accepts a wrong
// hotspot for the current step — it answers with a nudge line instead.
export function stepWants(step) {
  return step ? step.hotspot : null;
}

// The ending from the three choices: all delivered, all burned, or split.
export function endingFor(memory) {
  if (memory.delivered === 3) return 'all';
  if (memory.burned === 3) return 'none';
  return 'split';
}

export const ENDING_TITLES = {
  all: 'EVERY WORD DELIVERED',
  none: 'ASHES AT MIDNIGHT',
  split: 'THE SPLIT DIFFERENCE',
};
