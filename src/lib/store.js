// Small state in localStorage; the heavy deck (with images) lives in IndexedDB, see storage.js.
const KEY = 'bites.v2';
const MAX_SEEN = 3000; // oldest ids fall off first

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; }
  catch (err) { console.warn('Bites: could not read saved state, starting fresh', err); return {}; }
}

function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (err) { console.warn('Bites: could not save state', err); }
}

export function loadSeen() {
  return new Set(read().seen ?? []);
}

export function saveSeen(seen) {
  write({ ...read(), seen: [...seen].slice(-MAX_SEEN) });
}

// Where the user stopped in this week's deck. Tied to the deck so a rebuilt deck starts at 0.
export function loadDeckPos(deckKey) {
  const saved = read().deckPos;
  return saved?.deckKey === deckKey ? saved.pos : 0;
}

export function saveDeckPos(deckKey, pos) {
  write({ ...read(), deckPos: { deckKey, pos } });
}
