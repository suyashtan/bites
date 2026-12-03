// Run before publishing a deck: shape, evidence against the live article, image links.
import { readFile } from 'node:fs/promises';
import { parseDeck } from '../src/lib/curated.js';
import { missingEvidence } from './evidence.mjs';

const DECK = new URL('../public/decks/current.json', import.meta.url);
const HEADERS = { 'User-Agent': 'bites-deck-check/1.0' };
const PAUSE_MS = 1000; // Wikimedia rate-limits quick bursts

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

async function articleText(title) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', titles: title, redirects: '1', prop: 'extracts', explaintext: '1',
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
  return Object.values((await res.json()).query.pages)[0].extract ?? '';
}

async function problemsFor(card) {
  const problems = missingEvidence(card, await articleText(card.title)).map((e) => `evidence not found: ${e}`);
  await pause();
  const image = await fetch(card.image, { headers: HEADERS });
  if (!image.ok) problems.push(`image returned ${image.status}`);
  await image.body?.cancel();
  await pause();
  return problems;
}

const deck = parseDeck(JSON.parse(await readFile(DECK, 'utf8')));
let failed = 0;
for (const card of deck.cards) {
  const problems = await problemsFor(card).catch((err) => [err.message]);
  failed += problems.length;
  for (const problem of problems) console.error(`${card.title}: ${problem}`);
}
if (failed) process.exitCode = 1;
else console.log(`${deck.cards.length} cards OK`);
