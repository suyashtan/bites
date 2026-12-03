import { get, set } from 'idb-keyval';

const DECK_KEY = 'bites.deck.v2';

export async function loadDeck() {
  try { return (await get(DECK_KEY)) ?? null; }
  catch (err) { console.warn('Bites: could not read the saved deck', err); return null; }
}

export async function saveDeck(deck) {
  try { await set(DECK_KEY, deck); }
  catch (err) { throw new Error(`Couldn't save the deck on this device (${err.name}). Try fewer cards per topic.`); }
}

// Asks the browser not to evict the deck under storage pressure. Can be refused; the deck still works.
export async function requestPersistence() {
  return (await navigator.storage?.persist?.()) ?? false;
}

export const deckKey = (deck) => `${deck.weekId}|${deck.createdAt}`;
