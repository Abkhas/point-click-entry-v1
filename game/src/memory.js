// Toko Kelontong Ajaib — The Little Magic Shop — memory.
// One job: what Nia and Kiko remember about the player's choices. Nia quotes
// the pay/haggle choice back at step 12 and the final choice in the endings;
// Kiko remembers too, and his purr is the shop's verdict. Memory is a visible
// system: lines appear in shots 2–3, not just in code.
export const NIA_REMEMBERS = {
  // Step 9, the coin: pay full price, or haggle over one copper coin.
  full: '“You paid full price without a blink. The shop remembers kindness.”',
  haggle: '“You haggled over one copper coin — and still brewed it true. I keep the count.”',
  // Step 14, the remedy: give it, keep it, or sell it.
  give: '“You gave it away. The bay glows warmer tonight because of you.”',
  keep: '“You kept it for a rainy day. The shop will not judge — but the fireflies saw.”',
  sell: '“You sold it to the highest bidder. The coin is heavy, and the light stays dark.”',
};

export const KIKO_REMEMBERS = {
  full: 'Kiko purrs. The cat approves of honest coin.',
  haggle: 'Kiko flicks his tail. The cat saw the haggle — and forgave it.',
  give: 'Kiko curls around the empty jar, purring like a small lamp.',
  keep: 'Kiko watches your pocket, where the remedy glows faintly.',
  sell: 'Kiko turns his back on the till. The cat does not approve.',
};

export const NIA_MEMORY = {
  // Every remembered choice, in order, with the step it was about.
  choices: [],
  // What Nia said last, quoted back.
  lastQuote: '',
};

export function recordChoice(memory, step, choice) {
  memory.choices.push({ step, choice });
  memory.lastQuote = NIA_REMEMBERS[choice] || '';
  return memory;
}

export function memorySummary(memory) {
  if (memory.choices.length === 0) return 'Nia has heard nothing yet.';
  const parts = memory.choices.map((c) => {
    const label = c.choice === 'full' ? 'PAID FULL'
      : c.choice === 'haggle' ? 'HAGGLED'
      : c.choice.toUpperCase();
    return `STEP ${c.step}: ${label}`;
  });
  return parts.join('  ·  ');
}

// Kiko's line for the ledger: he remembers the coin choice too.
export function kikoLine(memory) {
  const coin = memory.choices.find((c) => c.step === 9);
  if (!coin) return 'Kiko sleeps on the counter. The cat is watching everything.';
  return KIKO_REMEMBERS[coin.choice];
}
