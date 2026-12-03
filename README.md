# Bites

Short-form learning cards from Wikipedia, in a swipe-up feed. Every Friday evening you plan your week: pick
topics, and Bites downloads a deck of cards **with images** to your device so it works offline. When the deck runs
out, the feed keeps going live on the same topics.

Made for one person's iPhone. React + Vite, animations from [React Bits](https://reactbits.dev), installable as a PWA.

## Run it

```
npm install
npm run dev        # http://localhost:5173/bites/
npm test
npm run build && npm run preview   # production build + service worker at http://localhost:4173/bites/
```

## Install on iPhone

1. Open the site in **Safari**.
2. Share, then **Add to Home Screen**.
3. Open Bites **from the Home Screen icon**, then tap Plan and build your week's deck there.

On iOS the installed app has its own storage, separate from Safari. A deck built in a Safari tab will not show up in
the installed app, so always plan from the Home Screen icon. Deleting the icon deletes the saved deck.

## How it's built

See `ARCHITECTURE.md`. Content is Wikipedia text and thumbnails (CC BY-SA); every card links to its article.
