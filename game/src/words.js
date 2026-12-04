// The target words Letterfall rains down, grouped by length. Ordinary
// everyday words only, no proper nouns. A wave picks a word of the length
// that wave calls for, so early waves spell short words and later waves
// spell longer ones. The list is the game's own vocabulary.

export const WORDS_BY_LENGTH = {
  3: ['cat', 'dog', 'sun', 'cup', 'bed', 'pen', 'box', 'hat', 'egg', 'pig',
      'ant', 'bee', 'owl', 'fox', 'ice', 'jam', 'key', 'map', 'net', 'oak'],
  4: ['book', 'door', 'milk', 'hand', 'tree', 'rain', 'fish', 'shoe',
      'star', 'moon', 'leaf', 'cake', 'bird', 'frog', 'king', 'ship',
      'snow', 'wind', 'ball', 'duck'],
  5: ['apple', 'bread', 'chair', 'clock', 'house', 'light', 'water',
      'table', 'grape', 'lemon', 'piano', 'river', 'stone', 'sugar',
      'tiger', 'witch', 'zebra', 'cloud', 'dream', 'flame'],
  6: ['bottle', 'garden', 'window', 'school', 'flower', 'pocket',
      'dinner', 'orange', 'bridge', 'castle', 'donkey', 'guitar',
      'island', 'jungle', 'kitten', 'lantern', 'monkey', 'puzzle',
      'rocket', 'temple'],
  7: ['kitchen', 'morning', 'blanket', 'picture', 'weather', 'sweater',
      'bedroom', 'ceiling', 'bicycle', 'chicken', 'dolphin', 'firefly',
      'giraffe', 'harbour', 'journey', 'musical', 'octopus', 'penguin',
      'rainbow', 'sailboat', 'thunder', 'village'],
};

// Words with exactly 7 letters. This list is the one the game actually
// draws 7-letter words from.
export const SEVEN_LETTER_WORDS = [
  'kitchen', 'morning', 'blanket', 'picture', 'weather', 'sweater',
  'bedroom', 'ceiling', 'bicycle', 'chicken', 'dolphin', 'firefly',
  'giraffe', 'harbour', 'journey', 'musical', 'octopus', 'penguin',
  'rainbow', 'sailboat', 'thunder', 'village',
];

/** The word length a wave asks for: 3, then 4, 5, 6, 7, then 7 again. */
export function lengthForWave(wave) {
  return Math.min(3 + wave - 1, 7);
}

/** A word of `length` letters, drawn with the given random source. */
export function wordForLength(random, length) {
  if (length >= 7) return SEVEN_LETTER_WORDS[Math.floor(random() * SEVEN_LETTER_WORDS.length)];
  const list = WORDS_BY_LENGTH[length] ?? WORDS_BY_LENGTH[3];
  return list[Math.floor(random() * list.length)];
}

/** A letter that is not `excluded`: a decoy to rain down beside the word. */
export function decoyLetter(random, excluded) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  let letter = alphabet[Math.floor(random() * alphabet.length)];
  while (letter === excluded) {
    letter = alphabet[Math.floor(random() * alphabet.length)];
  }
  return letter;
}
