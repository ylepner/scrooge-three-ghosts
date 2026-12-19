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
- Done: main menu, Level 1 "Christmas Past" (chase), Level 2 "Christmas Present" (word rain), Level 3 "Yet to Come" (memory rush), result screens, Word Book.
- Planned: Christmas Joy bonus, Christmas morning ending, final Word Book page.

## Vocabulary
`src/vocab.js` holds 12 Dickens words. Each excerpt is an exact quotation from the Project Gutenberg
text (ebook #46) and is checked by `npm run verify`. Examples were written for the game.
Status rules (`src/storage.js`): NEW, LEARNING, PRACTISING (a mistake and fewer than 2 correct since),
LEARNED (3 correct in a row, in at least 2 different round types).
