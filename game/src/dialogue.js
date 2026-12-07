// The Last Telegram Office, 1947 — dialogue.
// One job: every line the game can speak. The opening line is the cover line;
// the memory lines quote the player's earlier deliver/burn choices back at them.
export const OPENING_LINE =
  'STOP. The message was never meant for you. STOP.';

// All 28 dialogue lines, in the order the story can reach them. The proof shot
// prints DIALOGUE.length, so this list IS the count — never pad it with dead lines.
export const DIALOGUE = [
  // 1–4: the first telegram.
  'STOP. The message was never meant for you. STOP.',
  'Elias reads the tape twice. The address is wrong. The sender is not.',
  'Morse on the tape: three shorts, three longs, three shorts. Someone is calling for help in a code meant for no one.',
  'The key is warm. It has been tapping all night, and no one answered.',
  // 5–8: decoding and the drawer.
  'S O S, the chart says. But the rest of the tape spells a name: MARA.',
  'Mara. The keeper who never came home. The sender knows her.',
  'The drawer sticks. Three stamps inside, and only one of them is real.',
  'The 1947 coronation stamp — misprinted, one of a kind, worth a year of wages. The sender will know it by the mark.',
  // 9–12: stamping, the first choice, the sender answers.
  'The stamp comes down hard. The reply is real now. It cannot be unsent.',
  'Deliver it, and Mara is warned. Burn it, and the night stays quiet.',
  'The wire hums before Elias chooses. The sender is listening.',
  'Somewhere across the wire, a hand stops writing. Waiting.',
  // 13–18: the second telegram and the memory.
  'The second tape arrives before the first is cold.',
  '“You delivered the first one. I counted the knock.” The sender remembers.',
  '“You burned the first one. I counted the silence.” The sender remembers.',
  '“You delivered the first one, and burned the second? No — you chose. I keep the count.”',
  'The sender quotes Elias back to himself, word for word. No one forgets on this wire.',
  '“Two telegrams, two choices. The third will ask for everything.”',
  // 19–22: the pigeon, the loft, the roof.
  'The pigeon watches from its cage. It has carried a hundred secrets and told none of them.',
  'Up in the loft the rain sounds like static, and the city sleeps under it.',
  '“The pigeon remembers the burn. It will not take ash.”',
  '“The pigeon remembers the delivery. It will fly through anything for you.”',
  // 23–25: the third telegram.
  'The third tape is short. Three words, and the whole night in them.',
  '“Tell her. Or do not. The wire ends at midnight either way.”',
  'The midnight train whistles far below. The last choice is on the desk.',
  // 26–28: the endings.
  'Every word delivered. The pigeon rises, and Mara is warned before dawn.',
  'Ashes at midnight. The office keeps its secret, and the wire goes quiet.',
  'The split difference. Some words fly, some burn — and the sender keeps the count.',
];

// Ending lines by deliver-count (of the three choices): 3, 0, or mixed.
export const ENDING_LINES = {
  all: DIALOGUE[25],
  none: DIALOGUE[26],
  split: DIALOGUE[27],
};

// Memory line for telegram 2, chosen by what the player did with telegram 1.
export function memoryLineFor(firstChoice) {
  return firstChoice === 'burn' ? DIALOGUE[14] : DIALOGUE[13];
}
