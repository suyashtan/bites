import { describe, it, expect } from 'vitest';
import { parseDeck, syncDeck } from '../src/lib/curated.js';
import { downloadImages } from '../src/lib/images.js';

const card = (over = {}) => ({
  id: 'a', topic: 'Space', title: 'Venus', hook: 'A hook.', more: 'More text.', evidence: ['A sentence.'],
  image: 'https://upload.wikimedia.org/a.jpg', url: 'https://en.wikipedia.org/wiki/Venus', ...over,
});
const cards = (n) => Array.from({ length: n }, (_, i) => card({ id: `c${i}`, image: `https://img.test/${i}.jpg` }));
const raw = (over = {}) => ({ id: 'week-1', topics: ['Space'], cards: cards(2), ...over });

const deps = (over = {}) => ({ fetchDeck: async () => raw(), save: async () => {}, ...over });

function imageStore(initial = [], over = {}) {
  const saved = new Set(initial);
  return {
    saved,
    deps: {
      listImages: async () => [...saved],
      saveImage: async (url) => { saved.add(url); },
      removeImage: async (url) => { saved.delete(url); },
      fetchImage: async () => new Blob(['img']),
      sleep: async () => {},
      ...over,
    },
  };
}

describe('parseDeck', () => {
  it('accepts a good deck', () => {
    expect(parseDeck(raw()).cards).toHaveLength(2);
  });
  it('rejects a hook over 140 characters', () => {
    expect(() => parseDeck(raw({ cards: [card({ hook: 'x'.repeat(141) })] }))).toThrow(/hook/);
  });
  it('rejects a non-https url', () => {
    expect(() => parseDeck(raw({ cards: [card({ url: 'javascript:alert(1)' })] }))).toThrow(/url/);
    expect(() => parseDeck(raw({ cards: [card({ image: 'http://x/a.jpg' })] }))).toThrow(/image/);
  });
  it('rejects an empty card list', () => {
    expect(() => parseDeck(raw({ cards: [] }))).toThrow(/cards/);
  });
  it('rejects duplicate card ids', () => {
    expect(() => parseDeck(raw({ cards: [card(), card()] }))).toThrow(/duplicate/);
  });
  it('rejects non-objects', () => {
    expect(() => parseDeck(null)).toThrow();
  });
});

describe('syncDeck', () => {
  const savedDeck = async () => (await syncDeck(null, deps())).deck;

  it('saves and returns a new deck without waiting for images', async () => {
    const stored = [];
    const { deck, error } = await syncDeck(null, deps({ save: async (d) => { stored.push(d); } }));
    expect(error).toBeNull();
    expect(deck.id).toBe('week-1');
    expect(stored).toEqual([deck]);
  });
  it('keeps the saved deck when the fetch throws', async () => {
    const saved = await savedDeck();
    const result = await syncDeck(saved, deps({ fetchDeck: async () => { throw new Error('offline'); } }));
    expect(result.deck).toBe(saved);
    expect(result.error).toBe('offline');
  });
  it('keeps the saved deck when the response is not JSON', async () => {
    const saved = await savedDeck();
    const result = await syncDeck(saved, deps({ fetchDeck: async () => JSON.parse('<html>') }));
    expect(result.deck).toBe(saved);
  });
  it('returns the same object when nothing changed', async () => {
    const saved = await savedDeck();
    expect((await syncDeck(saved, deps())).deck).toBe(saved);
  });
  it('picks up cards added under the same id', async () => {
    const saved = await savedDeck();
    const { deck } = await syncDeck(saved, deps({ fetchDeck: async () => raw({ cards: cards(4) }) }));
    expect(deck.id).toBe(saved.id);
    expect(deck.cards).toHaveLength(4);
  });
  it('still returns the new deck when saving fails', async () => {
    const { deck } = await syncDeck(null, deps({ save: async () => { throw new Error('quota'); } }));
    expect(deck.id).toBe('week-1');
  });
});

describe('downloadImages', () => {
  const deck = raw({ cards: cards(20) });

  it('saves every image and reports progress', async () => {
    const store = imageStore();
    const progress = [];
    const result = await downloadImages(deck, store.deps, (p) => progress.push(p.saved));
    expect(result).toEqual({ saved: 20, total: 20 });
    expect(progress.at(-1)).toBe(20);
  });
  it('only fetches what is missing, so an interrupted download resumes', async () => {
    let fetched = 0;
    const store = imageStore(deck.cards.slice(0, 15).map((c) => c.image), { fetchImage: async () => { fetched += 1; return new Blob(['x']); } });
    await downloadImages(deck, store.deps);
    expect(fetched).toBe(5);
  });
  it('removes images that are not in the deck any more', async () => {
    const store = imageStore(['https://img.test/last-week.jpg']);
    await downloadImages(deck, store.deps);
    expect(store.saved.has('https://img.test/last-week.jpg')).toBe(false);
  });
  it('retries a throttled image', async () => {
    const tries = new Map();
    const fetchImage = async (url) => { tries.set(url, (tries.get(url) ?? 0) + 1); if (tries.get(url) === 1) throw new Error('429'); return new Blob(['x']); };
    expect(await downloadImages(deck, imageStore([], { fetchImage }).deps)).toEqual({ saved: 20, total: 20 });
  });
  it('gives up early when everything fails, as when offline', async () => {
    let calls = 0;
    const fetchImage = async () => { calls += 1; throw new Error('offline'); };
    const result = await downloadImages(raw({ cards: cards(500) }), imageStore([], { fetchImage }).deps);
    expect(result.saved).toBe(0);
    expect(calls).toBeLessThan(60);
  });
  it('stops when a newer deck has replaced this one', async () => {
    let calls = 0;
    const store = imageStore([], { isCancelled: () => calls >= 6, fetchImage: async () => { calls += 1; return new Blob(['x']); } });
    await downloadImages(raw({ cards: cards(500) }), store.deps);
    expect(calls).toBeLessThan(12);
  });
  it('stops when storage is full and keeps what was saved', async () => {
    const store = imageStore();
    let writes = 0;
    store.deps.saveImage = async (url) => { writes += 1; if (writes > 6) throw new Error('quota'); store.saved.add(url); };
    const result = await downloadImages(deck, store.deps);
    expect(result.saved).toBe(6);
    expect(writes).toBeLessThan(12);
  });
});
