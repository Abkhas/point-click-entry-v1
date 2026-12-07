// The Last Telegram Office, 1947 — memory.
// One job: what the sender and the pigeon remember about the player's choices.
// The sender quotes choices back; the pigeon refuses ash. Memory is a visible
// system: lines appear in shots 2–3, not just in code.
export const SENDER_MEMORY = {
  // Every deliver/burn choice, in order, with the telegram it was about.
  choices: [],
  // The count the sender keeps: delivered vs burned.
  delivered: 0,
  burned: 0,
  // What the sender said last, quoted back.
  lastQuote: '',
};

export function recordChoice(memory, telegram, choice) {
  memory.choices.push({ telegram, choice });
  if (choice === 'deliver') memory.delivered += 1;
  else memory.burned += 1;
  memory.lastQuote =
    choice === 'deliver'
      ? `“You delivered telegram ${telegram}. I counted the knock.”`
      : `“You burned telegram ${telegram}. I counted the silence.”`;
  return memory;
}

export function memorySummary(memory) {
  if (memory.choices.length === 0) return 'The sender has heard nothing yet.';
  const parts = memory.choices.map(
    (c) => `T${c.telegram}: ${c.choice === 'deliver' ? 'DELIVERED' : 'BURNED'}`,
  );
  return parts.join('  ·  ') + `  —  ${memory.delivered} delivered, ${memory.burned} burned.`;
}

// The pigeon will not carry ash: it only flies for a delivery.
export function pigeonWillFly(memory) {
  return memory.delivered > 0;
}

export function pigeonLine(memory) {
  if (memory.choices.length === 0) {
    return 'The pigeon watches from its cage. It has carried a hundred secrets and told none of them.';
  }
  return pigeonWillFly(memory)
    ? '“The pigeon remembers the delivery. It will fly through anything for you.”'
    : '“The pigeon remembers the burn. It will not take ash.”';
}
