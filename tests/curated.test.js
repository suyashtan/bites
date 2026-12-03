import { describe, it, expect } from 'vitest';
import { parseDeck, syncDeck } from '../src/lib/curated.js';

const card = (over = {}) => ({
  id: 'a', topic: 'Space', title: 'Venus', hook: 'A hook.', more: 'More text.', evidence: ['A sentence.'],
  image: 'https://upload.wikimedia.org/a.jpg', url: 'https://en.wikipedia.org/wiki/Venus', ...over,
});
const raw = (over = {}) => ({ id: 'week-1', topics: ['Space'], cards: [card(), card({ id: 'b' })], ...over });

const deps = (over = {}) => ({
  fetchDeck: async () => raw(),
  fetchImage: async () => new Blob(['img']),
  save: async () => {},
  ...over,
});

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

  it('replaces the deck and downloads images for a new id', async () => {
    const saved = await savedDeck();
    const { deck, error } = await syncDeck(saved, deps({ fetchDeck: async () => raw({ id: 'week-2' }) }));
    expect(error).toBeNull();
    expect(deck.id).toBe('week-2');
    expect(deck.cards.every((c) => c.blob instanceof Blob)).toBe(true);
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
    expect(result.error).toBeTruthy();
  });
  it('returns the same object when the id is unchanged and all images are saved', async () => {
    const saved = await savedDeck();
    let saves = 0;
    const result = await syncDeck(saved, deps({ save: async () => { saves += 1; } }));
    expect(result.deck).toBe(saved);
    expect(saves).toBe(0);
  });
  it('keeps a card whose image fails', async () => {
    const { deck } = await syncDeck(null, deps({ fetchImage: async () => { throw new Error('nope'); } }));
    expect(deck.cards).toHaveLength(2);
    expect(deck.cards[0].blob).toBeNull();
  });
  it('retries missing images when the id is unchanged', async () => {
    const { deck: partial } = await syncDeck(null, deps({ fetchImage: async () => { throw new Error('nope'); } }));
    const { deck } = await syncDeck(partial, deps());
    expect(deck).not.toBe(partial);
    expect(deck.cards.every((c) => c.blob instanceof Blob)).toBe(true);
  });
  it('still returns the new deck when saving fails', async () => {
    const { deck } = await syncDeck(null, deps({ save: async () => { throw new Error('quota'); } }));
    expect(deck.id).toBe('week-1');
  });
});
