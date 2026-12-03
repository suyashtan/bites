import { get, set } from 'idb-keyval';

const DECK_KEY = 'bites.deck.v3';

export async function loadDeck() {
  try { return (await get(DECK_KEY)) ?? null; }
  catch (err) { console.warn('Bites: could not read the saved deck', err); return null; }
}

export async function saveDeck(deck) {
  // Asks the browser not to evict the deck under storage pressure. Can be refused; the deck still works.
  await navigator.storage?.persist?.();
  await set(DECK_KEY, deck);
}
