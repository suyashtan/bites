// Small state in localStorage; the deck (with images) lives in IndexedDB, see storage.js.
const KEY = 'bites.v3';

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; }
  catch (err) { console.warn('Bites: could not read saved state, starting fresh', err); return {}; }
}

// Which card was on screen. Tied to the deck id so a new deck starts at 0.
export function loadDeckPos(deckId) {
  const saved = read().deckPos;
  return saved?.deckId === deckId ? saved.pos : 0;
}

export function saveDeckPos(deckId, pos) {
  try { localStorage.setItem(KEY, JSON.stringify({ deckPos: { deckId, pos } })); }
  catch (err) { console.warn('Bites: could not save your place', err); }
}
