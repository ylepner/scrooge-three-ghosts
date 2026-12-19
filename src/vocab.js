// DICKENS VOCABULARY: every entry was checked against the original text
// (Project Gutenberg #46, "A Christmas Carol in Prose"). `excerpt` is an exact
// quotation; run `npm run verify` to re-check them. Examples are written for the game,
// NOT taken from Dickens.
//
// choices: [correct short meaning, wrong 1, wrong 2] used by the multiple choice rounds.

export const DICKENS = [
  {
    word: 'greedy', group: 'greed', form: 'greedy', pos: 'adjective', level: 1, stave: 'II',
    def: 'Wanting much more money, food or things than you need.',
    excerpt: 'an eager, greedy, restless motion in the eye',
    example: 'The greedy king kept every coin and never gave any away.',
    choices: ['Wanting far more than you need', 'Always happy to give', 'Very quiet and shy'],
  },
  {
    word: 'generous', form: 'generous', pos: 'adjective', level: 1, stave: 'III',
    def: 'Happy to give money, time or help to other people.',
    excerpt: 'with a generous hand',
    example: 'It was generous of her to share her dinner with the whole street.',
    choices: ['Happy to give to others', 'Afraid of the dark', 'Not interested in money'],
  },
  {
    word: 'cheerful', form: 'cheerful', pos: 'adjective', level: 1, stave: 'I',
    def: 'Happy and full of good spirits.',
    excerpt: 'a cheerful voice',
    example: 'The baker was so cheerful that everyone smiled when they bought bread.',
    choices: ['Happy and bright', 'Cold and angry', 'Tired and slow'],
  },
  {
    word: 'solitary', form: 'solitary', pos: 'adjective', level: 2, stave: 'I',
    def: 'Alone, without other people around.',
    excerpt: 'solitary as an oyster',
    example: 'He took a solitary walk along the frozen river.',
    choices: ['Alone, with no company', 'Surrounded by friends', 'Very noisy'],
  },
  {
    word: 'wealthy', form: 'wealthy', pos: 'adjective', level: 1, stave: 'IV',
    def: 'Having a lot of money and property; rich.',
    excerpt: 'very wealthy, and of great importance',
    example: 'The wealthy merchant owned three shops and a big house.',
    choices: ['Having a lot of money', 'Having no home', 'Feeling very sleepy'],
  },
  {
    word: 'shrewd', form: 'shrewdly', pos: 'adjective', level: 2, stave: 'I',
    def: 'Clever at judging people and situations, especially in business.',
    excerpt: 'spoke out shrewdly',
    example: 'She made a shrewd decision and bought the shop before the price went up.',
    choices: ['Clever at judging things', 'Easily frightened', 'Rude and loud'],
  },
  {
    word: 'grasping', group: 'greed', form: 'grasping', pos: 'adjective', level: 2, stave: 'I',
    def: 'Always trying to get more money and never wanting to share.',
    excerpt: 'a squeezing, wrenching, grasping, scraping, clutching, covetous, old sinner',
    example: 'The grasping landlord raised the rent again and again.',
    choices: ['Always trying to get more', 'Gentle and kind', 'Worried and nervous'],
  },
  {
    word: 'covetous', group: 'greed', form: 'covetous', pos: 'adjective', level: 3, stave: 'I',
    def: 'Wanting very much what belongs to someone else, especially money.',
    excerpt: 'clutching, covetous, old sinner',
    example: 'He gave a covetous look at his neighbour’s gold watch.',
    choices: ['Wanting what others have', 'Giving things away', 'Hiding from people'],
  },
  {
    word: 'gloomy', form: 'gloomy', pos: 'adjective', level: 1, stave: 'I',
    def: 'Dark and sad, with little light or hope.',
    excerpt: 'They were a gloomy suite of rooms',
    example: 'The gloomy house had no lights and no visitors.',
    choices: ['Dark and sad', 'Bright and noisy', 'Warm and cosy'],
  },
  {
    word: 'thaw', form: 'thaw', pos: 'verb', level: 2, stave: 'I',
    def: 'To melt after being frozen. People can also thaw when they become friendlier.',
    clue: 'To melt after being frozen, like ice in the sun.',
    excerpt: 'didn’t thaw it one degree at Christmas',
    example: 'The ice began to thaw as the spring sun came out.',
    choices: ['To melt after being frozen', 'To freeze very hard', 'To fall from the sky'],
  },
  {
    word: 'haunt', form: 'haunted', pos: 'verb', level: 2, stave: 'I',
    def: 'When a ghost haunts a place or a person, it appears there again and again.',
    clue: 'What a ghost does when it keeps coming back to the same place or person.',
    excerpt: 'You will be haunted',
    example: 'People say a sad ghost haunts the old theatre at night.',
    choices: ['To appear again and again, like a ghost', 'To build a house', 'To sing very loudly'],
  },
  {
    word: 'regret', form: 'regret', pos: 'noun', level: 2, stave: 'II',
    def: 'A sad feeling about something you did, or did not do.',
    excerpt: 'repentance and regret would surely follow',
    example: 'He felt deep regret that he had never said thank you.',
    choices: ['A sad feeling about the past', 'A lucky surprise', 'A kind of present'],
  },
];

export const BY_WORD = Object.fromEntries(DICKENS.map((w) => [w.word, w]));
