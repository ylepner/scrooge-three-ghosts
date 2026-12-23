# Scrooge: The Three Ghosts

A Christmas vocabulary arcade game for an English conversation club (Phaser 3 + Vite, mobile first).
Everything (art, sound, UI) is generated in code. Progress is saved in `localStorage`.

```
npm install
npm run dev      # play locally
npm run build    # static site in dist/
npm run verify   # re-checks every Dickens excerpt against the original text
```

## Status
- Done: main menu, Level 1 "Christmas Past" (chase), Level 2 "Christmas Present" (word rain), Level 3 "Yet to Come" (memory rush), Christmas Joy bonus, result screens.
- Done: story scenes "Christmas Eve" (after PLAY), "Christmas Morning" (before the bonus) and "Christmas Dinner" (after it).

## Vocabulary
`src/vocab.js` holds 12 Dickens words. Each excerpt is an exact quotation from the Project Gutenberg
text (ebook #46) and is checked by `npm run verify`. Examples were written for the game.
Rounds 1 and 2 introduce the words, round 3 checks exactly those words (`src/words.js`). The final screen shows
what was remembered and what is worth another look, with the meaning and the Dickens quotation of each word.
