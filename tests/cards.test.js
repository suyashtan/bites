import { describe, it, expect } from 'vitest';
import { toCard, trimText, shuffle, MIN_LEN, MAX_LEN } from '../src/lib/cards.js';

const longText = 'A'.repeat(MIN_LEN + 10) + '.';
const page = (over = {}) => ({ pageid: 1, title: 'Thing', extract: longText, thumbnail: { source: 'x.jpg' }, ...over });

describe('toCard', () => {
  it('turns a good page into a card', () => expect(toCard(page())).toMatchObject({ id: '1', title: 'Thing' }));
  it('drops pages without an image', () => expect(toCard(page({ thumbnail: undefined }))).toBeNull());
  it('drops stubs', () => expect(toCard(page({ extract: 'short' }))).toBeNull());
  it('drops disambiguation pages', () => expect(toCard(page({ pageprops: { disambiguation: '' } }))).toBeNull());
  it('drops list pages', () => expect(toCard(page({ title: 'List of rivers' }))).toBeNull());
  it('drops already-seen pages', () => expect(toCard(page(), new Set(['1']))).toBeNull());
});

describe('trimText', () => {
  it('respects max length and ends on a sentence', () => {
    const out = trimText('Sentence number one is here. '.repeat(30));
    expect(out.length).toBeLessThanOrEqual(MAX_LEN);
    expect(out.endsWith('.')).toBe(true);
  });
  it('adds an ellipsis when there is no sentence end', () => {
    expect(trimText('word '.repeat(200)).endsWith('…')).toBe(true);
  });
});

describe('shuffle', () => {
  it('keeps items and does not mutate the input', () => {
    const items = [1, 2, 3, 4, 5];
    expect([...shuffle(items)].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });
});
