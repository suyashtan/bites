// The weekly hand-written deck: fetch and validate it, keep the saved copy when anything goes wrong.
import { download } from './download.js';

export const MAX_HOOK = 140;
const TEXT_FIELDS = ['id', 'topic', 'title', 'hook', 'more'];
const LINK_FIELDS = ['image', 'url'];

const isText = (value) => typeof value === 'string' && value.trim() !== '';

function checkCard(card, index) {
  const fail = (field) => { throw new Error(`Deck file: card ${index + 1} has a bad ${field}`); };
  for (const field of TEXT_FIELDS) if (!isText(card?.[field])) fail(field);
  if (card.hook.length > MAX_HOOK) fail(`hook (over ${MAX_HOOK} characters)`);
  // https only: these end up in href and src, where a javascript: URL would run.
  for (const field of LINK_FIELDS) if (!isText(card[field]) || !card[field].startsWith('https://')) fail(field);
  if (!Array.isArray(card.evidence) || !card.evidence.length || !card.evidence.every(isText)) fail('evidence');
}

export function parseDeck(data) {
  if (!isText(data?.id)) throw new Error('Deck file: missing id');
  if (!Array.isArray(data.cards) || !data.cards.length) throw new Error('Deck file: no cards');
  data.cards.forEach(checkCard);
  if (new Set(data.cards.map((c) => c.id)).size !== data.cards.length) throw new Error('Deck file: duplicate card id');
  return data;
}

const defaultDeps = {
  fetchDeck: async () => (await download(`${import.meta.env.BASE_URL}decks/current.json`)).json(),
  save: async () => {},
};

// Returns `saved` itself when nothing changed, so callers can compare by identity. Images are
// downloaded separately (images.js) so the cards can show straight away.
export async function syncDeck(saved, deps = {}) {
  const d = { ...defaultDeps, ...deps };
  let next;
  try { next = parseDeck(await d.fetchDeck()); }
  catch (err) { return { deck: saved, error: err.message }; }

  const deck = { id: next.id, topics: next.topics ?? [], cards: next.cards };
  // Compare content, not only the id: cards can be added to a week that is already on the phone.
  if (saved?.id === deck.id && JSON.stringify(saved.cards) === JSON.stringify(deck.cards)) return { deck: saved, error: null };

  try { await d.save(deck); }
  catch (err) { console.warn('Bites: showing the new deck but could not save it', err); }
  return { deck, error: null };
}
