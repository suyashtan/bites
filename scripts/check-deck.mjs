// Run before publishing a deck: shape, evidence against the live article, image links.
import { readFile } from 'node:fs/promises';
import { parseDeck } from '../src/lib/curated.js';
import { sleep, withRetry } from '../src/lib/retry.js';
import { missingEvidence } from './evidence.mjs';

const DECK = new URL('../public/decks/current.json', import.meta.url);
const HEADERS = { 'User-Agent': 'bites-deck-check/1.0' };
const PAUSE_MS = 1000; // Wikimedia rate-limits quick bursts
const PROGRESS_EVERY = 25;

async function request(url) {
  await sleep(PAUSE_MS);
  return withRetry(async () => {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
    return res;
  });
}

const articles = new Map(); // several cards can share one article

async function articleText(title) {
  if (!articles.has(title)) {
    const params = new URLSearchParams({
      action: 'query', format: 'json', titles: title, redirects: '1', prop: 'extracts', explaintext: '1',
    });
    const res = await request(`https://en.wikipedia.org/w/api.php?${params}`);
    articles.set(title, Object.values((await res.json()).query.pages)[0].extract ?? '');
  }
  return articles.get(title);
}

async function problemsFor(card) {
  const problems = missingEvidence(card, await articleText(card.title)).map((e) => `evidence not found: ${e}`);
  const image = await request(card.image);
  await image.body?.cancel();
  return problems;
}

const deck = parseDeck(JSON.parse(await readFile(DECK, 'utf8')));
let failed = 0;
for (const [index, card] of deck.cards.entries()) {
  const problems = await problemsFor(card).catch((err) => [err.message]);
  failed += problems.length;
  for (const problem of problems) console.error(`${card.title}: ${problem}`);
  if ((index + 1) % PROGRESS_EVERY === 0) console.log(`checked ${index + 1}/${deck.cards.length}, ${failed} problems`);
}
if (failed) process.exitCode = 1;
else console.log(`${deck.cards.length} cards OK`);
