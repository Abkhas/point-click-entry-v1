// Toko Kelontong Ajaib — The Little Magic Shop — dialogue.
// One job: every line the game can speak. The opening line is the cover line;
// the memory lines quote the player's earlier pay/haggle choice back at them.
export const OPENING_LINE =
  'The fireflies only glow for the honest. Are you honest, dear?';

// All 36 dialogue lines, in the order the story can reach them. The proof shot
// prints DIALOGUE.length, so this list IS the count — never pad it with dead lines.
export const DIALOGUE = [
  // 1–4: the welcome and the recipe.
  'The fireflies only glow for the honest. Are you honest, dear?',
  'Welcome to the Little Magic Shop. Mind the jars — they bite the rude.',
  'The lighthouse keeper is sick, and only a firefly remedy will do.',
  'The recipe is in the book. Three fireflies, one moonpetal, one copper coin.',
  // 5–8: the jar and the scale.
  'Take the jar, dear. The fireflies chose you — they never choose wrong.',
  'Three fireflies on the scale. Not two, not four — the recipe is fussy.',
  'Balanced! The scale sings when the weight is true.',
  'Kiko! That firefly was for the remedy, not for your dinner.',
  // 9–12: Kiko, and where the moonpetal grows.
  'Kiko drops the firefly, unbothered. Cats never apologise. They remember, though.',
  'The moonpetal? Back room, top shelf. Mind the cat — he follows the smell of moonlight.',
  'The back room smells of dried herbs and old rain.',
  'Moonpetal, dried under a full moon. It hums when you hold it.',
  // 13–16: the coin, and the choice Nia remembers.
  'Back to the counter, dear. The scale is waiting.',
  'One copper coin for the keeper\u2019s remedy. The shop must eat too.',
  'You haggled over one copper coin. I remember — Nia remembers everything.',
  'Full price, no fuss. The shop remembers kindness, dear.',
  // 17–20: weighing the petal and brewing.
  'The moonpetal on the scale. One petal, one coin, three fireflies — the recipe holds.',
  'Balanced again. The scale never lies, and neither do you.',
  'Now brew it. The jar, the petal, the coin\u2019s warmth — stir slow, think kind thoughts.',
  'The remedy glows amber. It smells of summer and lamplight.',
  // 21–24: the remedy is ready, and Nia quotes you back.
  'The keeper will drink this and the light will return. If you let it.',
  'You paid full price without a blink. The shop remembers kindness.',
  'You haggled over one copper coin — and still brewed it true. I keep the count.',
  'Kiko purrs at the remedy. The cat approves — and Kiko is never wrong.',
  // 25–28: the final choice and the endings.
  'The remedy is warm in your hands. The keeper waits across the bay.',
  'Give it, keep it, or sell it? The fireflies are watching.',
  'You give the remedy away. The keeper drinks, the light returns — and the whole bay glows a little warmer.',
  'You keep the remedy for a rainy day. The keeper waits; the jar stays warm in your pocket.',
  // 29–32: the sell ending, and what the shop remembers.
  'You sell the remedy to the highest bidder. The coin is heavy — and the lighthouse stays dark tonight.',
  'The fireflies dim when the choice is selfish. They brighten when it is kind.',
  'Kiko curls on the counter. Whatever you chose, the cat saw it.',
  'Nia writes it down in the ledger: every choice, every coin, every kindness.',
  // 33–36: the close.
  'The shop bell rings. Another customer, another story — but yours stays on the shelf.',
  'Three fireflies, one petal, one coin. That is the whole recipe. The rest is what you do with it.',
  'Come back tomorrow, dear. The shop remembers you now.',
  'The little magic shop closes at dusk. The fireflies keep glowing all night.',
];

// Ending lines by final choice: give, keep, or sell.
export const ENDING_LINES = {
  give: DIALOGUE[26],
  keep: DIALOGUE[27],
  sell: DIALOGUE[28],
};

// Memory line for step 12, chosen by what the player did with the coin at step 9.
export function memoryLineFor(payChoice) {
  return payChoice === 'haggle' ? DIALOGUE[22] : DIALOGUE[21];
}
