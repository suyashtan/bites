import { toCard, shuffle } from './cards.js';
import { searchPages, BATCH } from './wiki.js';
import { weekId } from './week.js';

const MAX_PAGES_PER_TOPIC = 6; // 6 x 20 results; stops us hammering Wikipedia for a thin topic
const PAUSE_MS = 250;          // politeness gap between Wikipedia requests
const IMAGE_CONCURRENCY = 4;

async function fetchImage(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`image ${res.status}`);
  return res.blob();
}

const defaultDeps = {
  search: searchPages,
  fetchImage,
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  now: () => new Date(),
};

// Pulls up to `want` good cards for one topic. A failed request ends that topic but keeps what it got.
export async function collectTopic(topic, want, taken, deps) {
  const cards = [];
  let offset = 0;
  let error = null;
  for (let page = 0; cards.length < want && page < MAX_PAGES_PER_TOPIC; page++) {
    let results;
    try { results = await deps.search(topic, offset); }
    catch (err) { error = err.message; break; }
    if (!results.length) break;
    for (const result of results) {
      if (cards.length >= want) break;
      const card = toCard(result, taken);
      if (!card) continue;
      taken.add(card.id);
      cards.push({ ...card, topic });
    }
    offset += BATCH;
    await deps.sleep(PAUSE_MS);
  }
  return { cards, error };
}

// Downloads each card's image into card.blob. A failed image keeps the remote URL as fallback (online only).
async function attachImages(cards, deps, onProgress) {
  let next = 0;
  let done = 0;
  let failed = 0;
  async function worker() {
    while (next < cards.length) {
      const card = cards[next++];
      try { card.blob = await deps.fetchImage(card.image); }
      catch { card.blob = null; failed += 1; } // counted and reported to the user, card keeps its remote URL
      done += 1;
      onProgress({ phase: 'images', done, total: cards.length });
    }
  }
  await Promise.all(Array.from({ length: IMAGE_CONCURRENCY }, worker));
  return failed;
}

export async function buildDeck({ topics, perTopic, seen = new Set(), onProgress = () => {}, deps = {} }) {
  const d = { ...defaultDeps, ...deps };
  const taken = new Set(seen);
  const report = [];
  let cards = [];

  for (const [index, topic] of topics.entries()) {
    onProgress({ phase: 'topics', topic, index, total: topics.length });
    const result = await collectTopic(topic, perTopic, taken, d);
    report.push({ topic, wanted: perTopic, got: result.cards.length, error: result.error });
    cards = cards.concat(result.cards);
  }

  if (!cards.length) {
    throw new Error(report.find((r) => r.error)?.error ?? 'No usable cards found for those topics.');
  }

  const imageFailures = await attachImages(cards, d, onProgress);
  const now = d.now();
  return {
    weekId: weekId(now),
    createdAt: now.toISOString(),
    topics,
    perTopic,
    cards: shuffle(cards), // interleave topics so the week isn't five days of one subject
    report,
    imageFailures,
  };
}
