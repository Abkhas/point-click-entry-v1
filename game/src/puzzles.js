// Toko Kelontong Ajaib — The Little Magic Shop — puzzle steps.
// One job: the fourteen-step story chain and what each step does. No step
// combines everything with everything: each step is one clear action, and the
// chain is DISTINCT steps (read → take → weigh → coax → ask → travel → take
// → travel → pay → weigh → brew → listen → pet → choose), never one mechanic
// repeated three times the way v2 repeated deliver/burn.
export const PUZZLE_STEPS = [
  { n: 1, name: 'Read the recipe', hotspot: 'recipe', done: false },
  { n: 2, name: 'Take the firefly jar', hotspot: 'jar', done: false },
  { n: 3, name: 'Weigh 3 fireflies', hotspot: 'scale', done: false },
  { n: 4, name: 'Coax Kiko — he stole a firefly', hotspot: 'kiko', done: false },
  { n: 5, name: 'Ask Nia about the moonpetal', hotspot: 'nia', done: false },
  { n: 6, name: 'Go to the back room', hotspot: 'door', done: false },
  { n: 7, name: 'Take the moonpetal', hotspot: 'shelf', done: false },
  { n: 8, name: 'Return to the shop', hotspot: 'door', done: false },
  { n: 9, name: 'Pay the copper coin — full or haggle', hotspot: 'till', done: false },
  { n: 10, name: 'Weigh the moonpetal', hotspot: 'scale', done: false },
  { n: 11, name: 'Brew the remedy', hotspot: 'jar', done: false },
  { n: 12, name: 'Nia inspects — she remembers', hotspot: 'nia', done: false },
  { n: 13, name: 'Kiko approves the remedy', hotspot: 'kiko', done: false },
  { n: 14, name: 'Give it, keep it, or sell it', hotspot: 'choice', done: false },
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

// The ending from the final choice: give, keep, or sell the remedy.
export function endingFor(memory) {
  const final = memory.choices.find((c) => c.step === 14);
  return final ? final.choice : 'give';
}

export const ENDING_TITLES = {
  give: 'THE LIGHT RETURNS',
  keep: 'A REMEDY FOR A RAINY DAY',
  sell: 'SOLD TO THE HIGHEST BIDDER',
};
