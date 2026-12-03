// IndexedDB: the deck under one key, each image under its own so saving one never rewrites the rest.
import { del, get, keys, set } from 'idb-keyval';

const DECK_KEY = 'bites.deck.v4';
const OLD_DECK_KEY = 'bites.deck.v3'; // held the images inside the deck record
const IMAGE_PREFIX = 'bites.img.';

export async function loadDeck() {
  try { return (await get(DECK_KEY)) ?? (await get(OLD_DECK_KEY)) ?? null; }
  catch (err) { console.warn('Bites: could not read the saved deck', err); return null; }
}

export async function saveDeck(deck) {
  // Asks the browser not to evict the deck under storage pressure. Can be refused; the deck still works.
  await navigator.storage?.persist?.();
  await set(DECK_KEY, deck);
  await del(OLD_DECK_KEY);
}

export async function loadImage(url) {
  try { return (await get(IMAGE_PREFIX + url)) ?? null; }
  catch (err) { console.warn('Bites: could not read a saved image', err); return null; }
}

export const saveImage = (url, blob) => set(IMAGE_PREFIX + url, blob);

export const removeImage = (url) => del(IMAGE_PREFIX + url);

export async function listImages() {
  return (await keys())
    .filter((key) => typeof key === 'string' && key.startsWith(IMAGE_PREFIX))
    .map((key) => key.slice(IMAGE_PREFIX.length));
}
