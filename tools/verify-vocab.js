// Checks that every Dickens excerpt really occurs in the original text, in the right stave.
// Usage: node tools/verify-vocab.js [path-to-pg46.txt]   (downloads it if no path given)
import fs from 'node:fs';
import { DICKENS } from '../src/vocab.js';

const URL = 'https://www.gutenberg.org/cache/epub/46/pg46.txt';
const path = process.argv[2];
const raw = path ? fs.readFileSync(path, 'utf8') : await (await fetch(URL)).text();
const norm = (s) => s.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').toLowerCase();
const text = raw.slice(raw.indexOf('STAVE I:')).replace(/\r/g, '');

const bounds = ['STAVE I:', 'STAVE II:', 'STAVE III:', 'STAVE IV:', 'STAVE V:'].map((s) => text.indexOf(s));
const staves = { I: [bounds[0], bounds[1]], II: [bounds[1], bounds[2]], III: [bounds[2], bounds[3]], IV: [bounds[3], bounds[4]], V: [bounds[4], text.length] };

let bad = 0;
for (const w of DICKENS) {
  const [a, b] = staves[w.stave];
  const body = norm(text.slice(a, b));
  const inStave = body.includes(norm(w.excerpt));
  const hasForm = norm(w.excerpt).includes(w.form);
  const ok = inStave && hasForm;
  if (!ok) bad++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${w.word.padEnd(10)} Stave ${w.stave.padEnd(3)} "${w.excerpt}"${inStave ? '' : '  <- excerpt not found in this stave'}${hasForm ? '' : '  <- form not in excerpt'}`);
}
console.log(bad ? `\n${bad} problem(s)` : `\nAll ${DICKENS.length} excerpts verified.`);
process.exit(bad ? 1 : 0);
