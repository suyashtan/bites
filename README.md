# Bites

A weekly deck of fun-fact cards in a swipe-up feed. Each card shows a short hook; tap it for the explanation and the
source. The deck and its images are saved on your device, so it works offline.

Made for one person's iPhone. React + Vite, animations from [React Bits](https://reactbits.dev), installable as a PWA.

## Run it

```
npm install
npm run dev          # http://localhost:5173/bites/
npm test
npm run build && npm run preview   # production build + service worker at http://localhost:4173/bites/
```

## Make next week's deck

1. Open a Claude Code session in this folder and name your topics (default 500 cards).
2. Claude writes `public/decks/current.json` with a **new `id`** (the date). A new id starts you at card 1; cards
   added to the end under the same id keep your place.
3. `npm run check-deck` confirms every source sentence is in its Wikipedia article and every image loads
   (about 20 minutes for 500 cards).
4. Pushing to `main` publishes it. The app picks it up the next time you open it.

Card fields: `id, topic, title` (exact article title), `hook` (max 140 characters), `more`, `evidence` (sentences copied
from the article), `image`, `url`.

## Install on iPhone

1. Open the site in **Safari**.
2. Share, then **Add to Home Screen**.
3. Open Bites from the Home Screen icon on Wi-Fi and keep it on screen until the "Saving" counter disappears
   (roughly 130 MB for 500 cards, estimated).

## How it's built

See `ARCHITECTURE.md`. Facts and images come from Wikipedia (text CC BY-SA); every card links to its article.
