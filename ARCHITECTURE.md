# Bites architecture

Vite + React (plain JS, plain CSS), installable PWA, static hosting on GitHub Pages. No backend, no secrets.

Run: `npm run dev` (http://localhost:5173/bites/), `npm test`, `npm run build`, `npm run preview`.

```
public/decks/current.json  this week's hand-written deck
scripts/            check-deck.mjs (pre-publish check) + evidence.mjs
src/lib/            plain JS, no React
  curated.js        parseDeck() validation, syncDeck(): fetch deck, download image Blobs, keep saved copy on failure
  storage.js        IndexedDB (idb-keyval): the deck + image Blobs; requests persistent storage
  store.js          localStorage: card on screen in the current deck
  topics.js         Aurora colour palettes per topic
src/hooks/          useDeck (saved deck first, then sync), useCardImage (Blob -> object URL while near screen)
src/components/     Feed, Card, CardDetails, Background
  reactbits/        Aurora + BlurText, copied from reactbits.dev (JS-CSS flavor). Vendor code: don't hand-edit.
vite.config.js      base '/bites/', vite-plugin-pwa (manifest + Workbox precache)
pwa-assets.config.js  generates icons from public/favicon.svg:  npx pwa-assets-generator
.github/workflows/deploy.yml   push to main -> npm ci, test, build, deploy to Pages
tests/              Vitest
```

## Data flow
- **Authoring:** topics -> Claude Code session writes the deck -> `npm run check-deck` -> push to `main` -> Pages.
- **App open / return to front:** `loadDeck` -> render -> `syncDeck` -> `decks/current.json` (no-store) -> new id: validate, download images, `saveDeck` -> feed remounts at card 1.
- **Offline:** the service worker precaches the app shell. The deck file is not precached; the saved deck in IndexedDB is the offline store.

## Failure handling
- Offline, non-200, non-JSON or invalid deck: keep the saved deck. With none, show a message and "Try again".
- A failed image: card uses the remote URL; retried on the next sync.
- Storage full: the new deck shows from memory only.

## Decisions
- Hooks are written by hand each week: no API key on the phone, no paid service. The in-app Wikipedia builder was removed (see git history).
- `evidence` proves the source sentence exists, not that the hook is fair to it. That is the author's judgment.
- React Bits components are copied source. Only `Aurora` (no deps) and `BlurText` (`motion`) are used.
- `base: '/bites/'` because GitHub Pages serves a project site from `/<repo>/`. If the repo is renamed, change `BASE` in `vite.config.js`.
- `registerType: 'autoUpdate'`: a new app build activates silently; on iOS it appears after closing and reopening the app (maybe twice).

## Limits
- The deck file is public, so chosen topics are visible. GitHub Pages can serve a new file a few minutes late.
- `npm audit` shows 4 moderate `minimatch` findings inside build-time Workbox tooling; not shipped to the browser.
- `useCardImage` has a deliberate setState-in-effect (object URL create/revoke lifecycle).
