import { describe, it, expect } from 'vitest';
import { buildDeck, collectTopic } from '../src/lib/deck.js';
import { suggestTopics, ALL_TOPICS, categoryOf } from '../src/lib/topics.js';

const EXTRACT = 'X'.repeat(200) + '.';
let nextId = 1;
const makePage = () => ({ pageid: nextId++, title: `Page ${nextId}`, extract: EXTRACT, thumbnail: { source: `img${nextId}.jpg` } });
const pagesOf = (n) => Array.from({ length: n }, makePage);

const fakeDeps = (over = {}) => ({
  search: async () => pagesOf(20),
  fetchImage: async () => new Blob(['img']),
  sleep: async () => {},
  now: () => new Date(2026, 11, 5, 20, 0),
  ...over,
});

describe('collectTopic', () => {
  it('stops at the wanted count', async () => {
    const { cards } = await collectTopic('Rome', 7, new Set(), fakeDeps());
    expect(cards).toHaveLength(7);
    expect(cards.every((c) => c.topic === 'Rome')).toBe(true);
  });

  it('pages further when a batch has too few usable results', async () => {
    let calls = 0;
    const search = async () => { calls += 1; return pagesOf(5); };
    const { cards } = await collectTopic('Rome', 12, new Set(), fakeDeps({ search }));
    expect(cards).toHaveLength(12);
    expect(calls).toBe(3);
  });

  it('gives up on an exhausted topic instead of looping', async () => {
    const { cards } = await collectTopic('Thin', 10, new Set(), fakeDeps({ search: async () => [] }));
    expect(cards).toHaveLength(0);
  });

  it('keeps what it has when a request fails mid-way', async () => {
    let calls = 0;
    const search = async () => { calls += 1; if (calls === 2) throw new Error('boom'); return pagesOf(5); };
    const { cards, error } = await collectTopic('Rome', 20, new Set(), fakeDeps({ search }));
    expect(cards).toHaveLength(5);
    expect(error).toBe('boom');
  });

  it('skips already seen ids', async () => {
    const pages = pagesOf(3);
    const { cards } = await collectTopic('Rome', 10, new Set([String(pages[0].pageid)]), fakeDeps({ search: async (_q, off) => (off === 0 ? pages : []) }));
    expect(cards).toHaveLength(2);
  });
});

describe('buildDeck', () => {
  it('builds a week-stamped deck with images and a per-topic report', async () => {
    const deck = await buildDeck({ topics: ['A', 'B'], perTopic: 4, deps: fakeDeps() });
    expect(deck.cards).toHaveLength(8);
    expect(deck.weekId).toBe('2026-12-04');
    expect(deck.cards.every((c) => c.blob instanceof Blob)).toBe(true);
    expect(deck.report).toEqual([
      { topic: 'A', wanted: 4, got: 4, error: null },
      { topic: 'B', wanted: 4, got: 4, error: null },
    ]);
  });

  it('never repeats a card across topics', async () => {
    const shared = pagesOf(10);
    const deck = await buildDeck({ topics: ['A', 'B'], perTopic: 8, deps: fakeDeps({ search: async (_q, off) => (off === 0 ? shared : []) }) });
    expect(new Set(deck.cards.map((c) => c.id)).size).toBe(deck.cards.length);
    expect(deck.cards).toHaveLength(10);
  });

  it('keeps a card and counts the failure when its image will not download', async () => {
    let n = 0;
    const fetchImage = async () => { n += 1; if (n === 1) throw new Error('nope'); return new Blob(['x']); };
    const deck = await buildDeck({ topics: ['A'], perTopic: 3, deps: fakeDeps({ fetchImage }) });
    expect(deck.cards).toHaveLength(3);
    expect(deck.imageFailures).toBe(1);
    expect(deck.cards.filter((c) => c.blob === null)).toHaveLength(1);
  });

  it('keeps going when one topic fails entirely', async () => {
    const search = async (q) => { if (q === 'Bad') throw new Error('down'); return pagesOf(20); };
    const deck = await buildDeck({ topics: ['Bad', 'Good'], perTopic: 3, deps: fakeDeps({ search }) });
    expect(deck.cards).toHaveLength(3);
    expect(deck.report[0]).toMatchObject({ topic: 'Bad', got: 0, error: 'down' });
  });

  it('throws a useful error when nothing at all was found', async () => {
    await expect(buildDeck({ topics: ['A'], perTopic: 3, deps: fakeDeps({ search: async () => { throw new Error('offline'); } }) }))
      .rejects.toThrow('offline');
  });

  it('reports progress for topics and images', async () => {
    const phases = [];
    await buildDeck({ topics: ['A'], perTopic: 2, onProgress: (p) => phases.push(p.phase), deps: fakeDeps() });
    expect(phases).toContain('topics');
    expect(phases).toContain('images');
  });
});

describe('suggestTopics', () => {
  it('returns the requested number of distinct topics', () => {
    const out = suggestTopics(12);
    expect(out).toHaveLength(12);
    expect(new Set(out).size).toBe(12);
    expect(out.every((t) => ALL_TOPICS.includes(t))).toBe(true);
  });

  it('spreads across categories', () => {
    const cats = new Set(suggestTopics(10).map(categoryOf));
    expect(cats.size).toBe(10);
  });

  it('respects exclusions', () => {
    const out = suggestTopics(20, ['Black holes']);
    expect(out).not.toContain('Black holes');
  });

  it('never returns more than exist', () => {
    expect(suggestTopics(999)).toHaveLength(ALL_TOPICS.length);
  });
});
