// DICKENS VOCABULARY: every entry was checked against the original text
// (Project Gutenberg #46, "A Christmas Carol in Prose"). `excerpt` is an exact
// quotation; run `npm run verify` to re-check them. Examples are written for the game,
// NOT taken from Dickens.
//
// round: 1 = the old Scrooge and his world, 2 = Scrooge is changing.
// group: words with a close meaning are never offered against each other.
// clue: used instead of `def` when the meaning must fit the game panel.
// choices: [correct short meaning, wrong 1, wrong 2] used by the multiple choice rounds.

export const DICKENS = [
  {
    word: 'stingy', group: 'greed', form: 'stingy', pos: 'adjective', level: 1, round: 1, stave: 'III',
    def: 'Unwilling to spend or give money, even when you have plenty.',
    excerpt: 'an odious, stingy, hard, unfeeling man',
    example: 'Don’t be so stingy! Leave the waiter a tip.',
    choices: ['Hating to spend or give money', 'Easily hurt by criticism', 'Always late for work'],
  },
  {
    word: 'covetous', group: 'greed', form: 'covetous', pos: 'adjective', level: 3, round: 1, stave: 'I',
    def: 'Wanting very much what belongs to someone else.',
    excerpt: 'clutching, covetous, old sinner',
    example: 'He cast a covetous look at his neighbour’s new car.',
    choices: ['Wanting what others have', 'Keeping secrets from friends', 'Taking care of the weak'],
  },
  {
    word: 'shrewd', form: 'shrewd', pos: 'adjective', level: 2, round: 1, stave: 'I',
    def: 'Clever at judging people and situations, especially in business.',
    excerpt: 'spoke out shrewdly',
    example: 'Buying the flat before prices went up was a shrewd move.',
    choices: ['Clever at judging situations', 'Rude to people you dislike', 'Too shy to speak in public'],
  },
  {
    word: 'solitary', form: 'solitary', pos: 'adjective', level: 1, round: 1, stave: 'I',
    def: 'Done or living alone, without other people.',
    excerpt: 'solitary as an oyster',
    example: 'She enjoys solitary walks along the beach in winter.',
    choices: ['Alone, without other people', 'Serious and hard to please', 'Strong enough to last for years'],
  },
  {
    word: 'dismal', form: 'dismal', pos: 'adjective', level: 2, round: 1, stave: 'I',
    def: 'Dark, sad and depressing. Also: of very poor quality.',
    clue: 'Dark, sad and depressing, like a week of grey rain.',
    excerpt: 'a dismal little cell',
    example: 'After a week of dismal weather we finally saw the sun.',
    choices: ['Dark and depressing', 'Tiny but comfortable', 'Far away from the city'],
  },
  {
    word: 'destitute', form: 'destitute', pos: 'adjective', level: 2, round: 1, stave: 'I',
    def: 'Having no money, no home and nothing to live on.',
    excerpt: 'the Poor and destitute',
    example: 'The war left thousands of families destitute.',
    choices: ['Without money, food or a home', 'Without any sense of humour', 'Without friends or relatives'],
  },
  {
    word: 'haunt', form: 'haunt', pos: 'verb', level: 1, round: 1, stave: 'I',
    def: 'To keep coming back to a place or to someone’s mind, as a ghost does.',
    excerpt: 'You will be haunted',
    example: 'That stupid mistake still haunts me.',
    choices: ['To keep coming back, like a ghost', 'To search for something lost', 'To frighten animals away'],
  },
  {
    word: 'relentless', form: 'relentless', pos: 'adjective', level: 2, round: 1, stave: 'II',
    def: 'Never stopping or becoming weaker; showing no mercy.',
    excerpt: 'the relentless Ghost',
    example: 'The relentless rain went on for nine days.',
    choices: ['Never stopping or giving up', 'Not interested in anything', 'Unable to make a decision'],
  },
  {
    word: 'thaw', form: 'thaw', pos: 'verb', level: 1, round: 2, stave: 'I',
    def: 'To melt after being frozen. People and relations can thaw too: they become friendlier.',
    clue: 'To melt after being frozen, or to become friendlier.',
    excerpt: 'didn’t thaw it one degree at Christmas',
    example: 'Relations between the two countries are beginning to thaw.',
    choices: ['To melt or become friendlier', 'To argue until someone gives up', 'To fall slowly to the ground'],
  },
  {
    word: 'remorse', form: 'remorse', pos: 'noun', level: 2, round: 2, stave: 'I',
    def: 'A deep, painful feeling of guilt for something wrong you did.',
    excerpt: 'Incessant torture of remorse',
    example: 'The thief showed no remorse in court.',
    choices: ['Deep guilt for what you did', 'Anger that lasts for years', 'Fear of losing your money'],
  },
  {
    word: 'benevolence', group: 'kind', form: 'benevolence', pos: 'noun', level: 3, round: 2, stave: 'I',
    def: 'Kindness and a wish to help other people.',
    excerpt: 'charity, mercy, forbearance, and benevolence',
    example: 'The hospital was built thanks to the benevolence of one rich family.',
    choices: ['Kindness and a wish to help', 'Pride in your own success', 'Good luck in business'],
  },
  {
    word: 'hearty', group: 'kind', form: 'hearty', pos: 'adjective', level: 1, round: 2, stave: 'III',
    def: 'Warm, loud and full of good feeling. A hearty meal is large and satisfying.',
    clue: 'Warm, loud and full of good feeling, like a big friendly laugh.',
    excerpt: 'his own kind, generous, hearty nature',
    example: 'His hearty laugh filled the whole room.',
    choices: ['Warm, loud and friendly', 'Weak after a long illness', 'Romantic and dreamy'],
  },
];

export const BY_WORD = Object.fromEntries(DICKENS.map((w) => [w.word, w]));
