# Bites architecture

Vite + React (plain JS, plain CSS), installable PWA, static hosting on GitHub Pages. No backend, no secrets.

Run: `npm run dev` (http://localhost:5173/bites/), `npm test`, `npm run build`, `npm run preview` (production build + service worker).

```
src/lib/            plain JS, no React, unit-tested
  wiki.js           Wikipedia search -> pages (20 per call, the extracts API cap)
  cards.js          page -> card or null (filters stubs/no-image/disambiguation), trim, shuffle
  topics.js         ~80 curated topic seeds in 10 categories, suggestTopics(), per-category Aurora colors
  week.js           weekId() (week = Fri 18:00 -> next Fri 18:00, DST-safe), shouldPromptPlan()
  deck.js           buildDeck(): fetch cards per topic, dedupe, download images as Blobs, report per topic
  live.js           endless live source used after the deck runs out (seeded with every deck id)
  storage.js        IndexedDB (idb-keyval): the deck + image Blobs; requests persistent storage
  store.js          localStorage: seen ids (capped 3000), position in the current deck
  pwa.js            isIos / isInstalled / shouldWarnInstall
src/hooks/          useFeed (deck first, then live), useCardImage (Blob -> object URL while near screen)
src/components/     App shell, Feed, Card, Planner, FridayBanner, Background
  reactbits/        Aurora + BlurText, copied from reactbits.dev (JS-CSS flavor). Vendor code: don't hand-edit.
vite.config.js      base '/bites/', vite-plugin-pwa (manifest + Workbox precache)
pwa-assets.config.js  generates icons from public/favicon.svg:  npx pwa-assets-generator
.github/workflows/deploy.yml   push to main -> npm ci, test, build, deploy to Pages
tests/              Vitest
```

## Data flow
- **Friday:** Planner -> `suggestTopics` -> pick + cards/topic -> `buildDeck` (Wikipedia -> cards -> image Blobs) -> `saveDeck` (IndexedDB) -> feed remounts on the new deck.
- **Scrolling:** Feed plays `deck.cards` from the saved position, then `useFeed.loadMore` pulls live cards on the deck's topics. One scroll handler derives the active index; only cards within 2 of it mount content/images.
- **Offline:** the service worker precaches the app shell (JS/CSS/HTML/fonts/icons). Deck cards render from IndexedDB Blobs. Wikipedia responses are deliberately not cached by the service worker; the deck is the offline store. Live cards need a connection.

## Decisions
- Search by topic, not category membership (category pages are mostly subcategories, ~25% usable).
- React Bits components are copied source. Only `Aurora` (no deps) and `BlurText` (`motion`) are used; `AnimatedContent` needs GSAP so it is not used.
- `base: '/bites/'` because GitHub Pages serves a project site from `/<repo>/`. If the repo is renamed, change `BASE` in `vite.config.js`.
- `registerType: 'autoUpdate'`: a new deploy activates silently; on iOS it appears after closing and reopening the app (maybe twice).
- iOS gives the installed Home Screen app its own storage, separate from Safari. Plan from the installed app; the Planner warns in a Safari tab.
- Failure handling: a topic that errors keeps what it got; all-fail throws; failed image downloads are counted and the card falls back to its remote URL; quota errors surface as a message.

## Limits
- Live cards can drift off topic ("Film noir" also returns "Cat Noir").
- `npm audit` shows 4 moderate `minimatch` findings inside build-time Workbox tooling; not shipped to the browser. The suggested fix is a breaking downgrade, so left alone.
- `useCardImage` has a deliberate setState-in-effect (object URL create/revoke lifecycle).
