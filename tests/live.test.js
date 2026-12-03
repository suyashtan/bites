import { describe, it, expect } from 'vitest';
import { createLiveSource } from '../src/lib/live.js';

const page = (id) => ({ pageid: id, title: `Page ${id}`, extract: 'X'.repeat(200) + '.', thumbnail: { source: `i${id}.jpg` } });

describe('createLiveSource', () => {
  it('never returns ids it was told are already taken (e.g. the whole weekly deck)', async () => {
    const search = async () => [page(1), page(2), page(3)];
    const live = createLiveSource({ topics: ['A'], seen: new Set(['1', '2']), search });
    const cards = await live.next();
    expect(cards.map((c) => c.id)).toEqual(['3']);
  });

  it('does not repeat a card across batches', async () => {
    const search = async () => [page(1), page(2)];
    const live = createLiveSource({ topics: ['A'], seen: new Set(), search });
    const first = await live.next();
    const second = await live.next();
    expect(first).toHaveLength(2);
    expect(second).toHaveLength(0);
  });

  it('tags cards with the topic they came from', async () => {
    const live = createLiveSource({ topics: ['Only'], seen: new Set(), search: async () => [page(9)] });
    expect((await live.next())[0].topic).toBe('Only');
  });

  it('advances the offset for a topic so the next batch goes deeper', async () => {
    const offsets = [];
    const search = async (_q, offset) => { offsets.push(offset); return []; };
    const live = createLiveSource({ topics: ['A'], seen: new Set(), search });
    await live.next();
    await live.next();
    expect(offsets[1]).toBe(offsets[0] + 20);
  });
});
