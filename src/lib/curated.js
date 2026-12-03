// The weekly hand-written deck: validate it, download its images, keep the saved copy when anything goes wrong.
export const MAX_HOOK = 140;
const IMAGE_CONCURRENCY = 4;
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

// Fills card.blob where it is missing. A failed image leaves null; the card then uses the remote URL.
async function withImages(cards, fetchImage) {
  const out = cards.map((card) => ({ ...card, blob: card.blob ?? null }));
  const queue = out.filter((card) => !card.blob);
  async function worker() {
    for (let card = queue.shift(); card; card = queue.shift()) {
      try { card.blob = await fetchImage(card.image); }
      catch (err) { console.warn(`Bites: image not saved for ${card.title}`, err); }
    }
  }
  await Promise.all(Array.from({ length: IMAGE_CONCURRENCY }, worker));
  return out;
}

async function download(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  return res;
}

const defaultDeps = {
  fetchDeck: async () => (await download(`${import.meta.env.BASE_URL}decks/current.json`)).json(),
  fetchImage: async (url) => (await download(url)).blob(),
  save: async () => {},
};

// Returns `saved` itself when nothing changed, so callers can compare by identity.
export async function syncDeck(saved, deps = {}) {
  const d = { ...defaultDeps, ...deps };
  let next;
  try { next = parseDeck(await d.fetchDeck()); }
  catch (err) { return { deck: saved, error: err.message }; }

  const isSame = saved?.id === next.id;
  if (isSame && saved.cards.every((c) => c.blob)) return { deck: saved, error: null };

  const cards = await withImages(isSame ? saved.cards : next.cards, d.fetchImage);
  // Same deck and no image recovered: nothing to save or re-render.
  const missing = (list) => list.filter((c) => !c.blob).length;
  if (isSame && missing(cards) === missing(saved.cards)) return { deck: saved, error: null };

  const deck = { id: next.id, topics: next.topics ?? [], cards };
  try { await d.save(deck); }
  catch (err) { console.warn('Bites: showing the new deck but could not save it', err); }
  return { deck, error: null };
}
