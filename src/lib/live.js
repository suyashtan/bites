import { toCard, shuffle } from './cards.js';
import { searchPages, BATCH } from './wiki.js';

const MAX_START_OFFSET = 60; // random start so a topic doesn't always begin at result #1

// Endless live source for after the deck runs out. Each next() fetches one batch for a random topic.
export function createLiveSource({ topics, seen, search = searchPages }) {
  const cursors = new Map();
  const taken = new Set(seen);

  return {
    async next() {
      const topic = topics[Math.floor(Math.random() * topics.length)];
      const offset = cursors.get(topic) ?? Math.floor(Math.random() * (MAX_START_OFFSET / BATCH)) * BATCH;
      cursors.set(topic, offset + BATCH);
      const results = await search(topic, offset);
      const fresh = [];
      for (const result of shuffle(results)) {
        const card = toCard(result, taken);
        if (!card) continue;
        taken.add(card.id);
        fresh.push({ ...card, topic, blob: null });
      }
      return fresh;
    },
  };
}
