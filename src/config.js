// Tunables for level 1 (The Chase). Logical canvas is 360x640 (the camera zooms x2).
export const W = 360;
export const H = 640;
export const GROUND_Y = 470;
export const PLAYER_X = 112;
export const GAME_WORDS = 12;   // different Dickens words in one game

export const L1 = {
  RUN_SECONDS: 52,       // running time, question time not counted
  SCROLL: 150,           // px/s the world scrolls
  COINS_LOST: 3,         // coins Scrooge drops when the ghost catches him (no question)
  QUESTION_AT: [0.1, 0.28, 0.46, 0.64, 0.82], // share of the run when each scripted lunge starts (jump or throw a coin to escape)
  QMARK_AT: [0.17, 0.24, 0.35, 0.42, 0.53, 0.6, 0.72, 0.9], // question-mark blocks arrive between the lunges (jump to hit one)
  QMARK_Y: 82,                                // height above the ground (reachable only by jumping)
  SCORE_QMARK: 50, COINS_QMARK: 2,
  LUNGE_WINDUP: 0.5,     // seconds the ghost pulls back before a lunge (the warning)
  LUNGE_FROM: 110,       // it always starts at least this far away, so there is time to react
  LUNGE_RATE: 85,        // px/s the ghost closes in during a lunge
  LUNGE_CUE: 68,         // gap at which "JUMP!" appears (about half a second before contact)
  DODGE_HEIGHT: 18,      // Scrooge must be this high above the ground at contact
  AFTER_DODGE: 125,      // gap after the ghost missed
  GRUMBLE_FIRST: 2.5, GRUMBLE_EVERY: [6, 10],  // seconds between Scrooge's "Humbug!"
  START_COINS: 3,
  GAP_START: 115,
  GAP_MAX: 150,
  GAP_CLOSING: 5,        // px/s the ghost gains by itself
  GAP_HIT: 28,           // obstacle hit: ghost jumps this much closer
  GAP_COIN_THROW: 34,    // a thrown coin pushes the ghost back this much
  GHOST_STUN_S: 1.2,
  CAUGHT_GAP: 26,
  CAUGHT_RESET: 85,
  // scores in all rounds: a right answer is worth about 50, dexterity much less
  SCORE_COIN: 5, SCORE_THROW: -5, SCORE_DODGE: 10, SCORE_FINISH: 50,
  JUMP_V: 430, GRAVITY: 1350,
  THROW_RANGE: 118,      // coins can only hit a ghost closer than this
};

// Level 3: Memory Rush
export const L3 = {
  // one entry per question; the round asks every word met in rounds 1 and 2 (up to GAME_WORDS)
  OPTIONS: [3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4],            // answer choices
  TIME: [9, 9, 9, 8, 8, 7, 7, 6.5, 6, 5.5, 5, 5],           // seconds
  THREAT_START: 0.4,
  THREAT_RIGHT: -0.12, THREAT_WRONG: 0.2, THREAT_CREEP: 0.13, // creep: extra closing over a whole question
  CAUGHT_RESET: 0.5,
  PAUSE: 1.6, PAUSE_WRONG: 2.4,   // pause after each answer: the word is read out, the hint can be read
  VOICE_AT: 0.35, VOICE_AT_WRONG: 1.1,   // seconds after the answer; after a mistake the scream comes first
  SCORE_RIGHT: 50, SCORE_FAST: 10, SCORE_CAUGHT: -10, SCORE_FINISH: 50,
  DEMO_GOLD: 30,         // purse when round 3 is played on its own
};

// Level 2: Word Rain
export const L2 = {
  CHALLENGES: 8,
  FIRST_DELAY: 2.7,      // the ghost greets Scrooge first
  TOSS: 0.55,            // seconds a word flies from the ghost's torch to the top of the screen
  COINS_AFTER: 4,        // after this many words: a short shower of coins, no question
  COINS_S: 5, COIN_EVERY: 0.26, COIN_SPEED: 175,
  BETWEEN: 1.3,          // pause after each challenge (seconds)
  SPEED_START: 68,       // px/s fall speed of the first words
  SPEED_STEP: 7,         // faster every challenge
  SPEED_MAX: 125,
  WORDS_EARLY: 3,        // falling words per challenge (first half)
  WORDS_LATE: 4,
  READ_BASE: 2.5,        // seconds to read the meaning before words fall
  READ_PER_CHAR: 0.04,   // plus a little more for longer meanings
  STAGGER: 0.45,         // seconds between words of the same challenge
  MOVE: 210,             // px/s with keys / buttons
  DRAG: 460,             // px/s when following a finger
  SCORE_RIGHT: 50, SCORE_WRONG: -5, SCORE_FINISH: 50,
  GOLD_PER_RIGHT: 5,     // money earned for every correct word
};

// Bonus: Christmas Joy (gift delivery)
export const JOY = {
  DURATION: 34,                       // seconds of flying (picture reveals are not counted)
  WORDS: 10,                          // golden chimneys per game, one new word each
  GOLDEN_EVERY: 3,                    // every 3rd chimney is golden
  REVEAL_MIN: 0.6,                    // the picture card stays until a tap; a tap earlier than this does not count
  SLOW: 0.1, SLOW_S: 1.5,             // world speed while a picture is shown; after SLOW_S seconds it stops
  SPEED_START: 135, SPEED_END: 175,   // px/s the rooftops scroll
  SLEIGH_X: 98, SLEIGH_Y: 170,
  GRAVITY: 900,
  GIFT_DRIFT: -18,                    // gifts fall almost straight down relative to the screen
  HIT_R: 17,                          // forgiving chimney opening (px)
  COOLDOWN: 0.22,
  CHIMNEY_Y: 334,                     // every chimney opening sits at this height
  SCORE_STAR: 2,
};
