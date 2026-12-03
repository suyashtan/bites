# Curated Hook Decks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace in-app Wikipedia summaries with weekly hand-written hook cards that open on tap and work offline.

**Architecture:** A static `public/decks/current.json` ships with the GitHub Pages deploy. The app shows the saved deck at once, then fetches the file; a new `id` is validated, images downloaded, and saved to IndexedDB.

**Tech Stack:** Existing Vite + React (plain JS/CSS), idb-keyval, Vitest. Node (already installed) for the check script. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-03-curated-hook-decks-design.md`

**Done looks like:** at phone width the app shows a hook per card, tap opens the explanation and link, the last card says "That's this week", a reload with the network off still works, and publishing a new deck file replaces the old one on next open.

## Global Constraints
- Deck shape: `{ id, topics, cards: [{ id, topic, title, hook, more, evidence: string[], image, url }] }`.
- `hook` at most 140 characters. Credit line: "Facts from Wikipedia, CC BY-SA" with a link on every card.
- No API key, backend or new dependency.
- No commit, merge or push without the user's yes. Work stays on `feat/curated-hook-decks`.
- All tasks: main session (small, tightly coupled; no subagents).

## Data flow and failures
Open or return to app -> `loadDeck()` -> render -> `syncDeck(saved)` -> `fetch(decks/current.json, no-store)` -> `parseDeck` -> images -> `saveDeck` -> render.

| Failure | Behaviour |
|---|---|
| Offline / non-200 / bad JSON / invalid deck | Keep saved deck. With none: message + "Try again" |
| Some images fail | Save anyway, card uses remote URL; missing ones retried on next sync |
| Storage full | Show the new deck from memory, `console.warn` |

Limits: deck is one small JSON; about 40 images per week from Wikimedia, 4 at a time. GitHub Pages may serve a new file a few minutes late.

## Review Focus
1. App resumed from the iOS background (no reload): must re-check for a new deck (verified in Task 3).
2. Captive-portal or HTML response instead of JSON: saved deck stays (Task 1 test).
3. Card with a non-https `url`/`image` (e.g. `javascript:`): deck rejected (Task 1 test).
4. Saved position beyond a shorter deck: clamps to the end card (Task 3 browser check).
5. Long `more` text on a small phone: panel scrolls, link stays reachable (Task 3 browser check at 320x568).

## Tradeoff considered
Deck as static JSON (chosen: updates without rebuilding app logic, works with the existing deploy) vs bundling cards into the JS (simpler, but updates arrive through the lazy iOS service worker). No prototype needed beyond the approved samples.

### Task 1: Deck loading
**Files:** Create `src/lib/curated.js`, `tests/curated.test.js`; modify `src/lib/storage.js` (key `bites.deck.v3`, `deckKey = deck.id`).

**Interfaces:**
- `parseDeck(data: unknown): Deck`, throws `Error` naming the first bad field.
- `syncDeck(saved: Deck|null, deps?): Promise<{ deck: Deck|null, error: string|null }>`; deps `{ fetchDeck, fetchImage, save }`. Returns `saved` itself (same object) when nothing changed. Each card gains `blob: Blob|null`.

- [ ] Write failing tests:
  - `rejects a hook over 140 characters`, `rejects a non-https url`, `rejects an empty card list`, `rejects duplicate card ids`
  - `keeps the saved deck when the fetch throws` (result `deck === saved`, `error` set)
  - `keeps the saved deck when the response is not JSON`
  - `returns the same object when the id is unchanged and all images are saved`
  - `replaces the deck and downloads images for a new id`
  - `keeps a card whose image fails` (`blob === null`)
  - `retries missing images when the id is unchanged`
  - `still returns the new deck when saving fails`
- [ ] `npm test` -> new tests FAIL (module missing)
- [ ] Implement; move the 4-worker image downloader from `deck.js` into `curated.js`
- [ ] `npm test` -> PASS

### Task 2: First deck and check script
**Files:** Create `public/decks/current.json` (id `2026-12-03`, the 8 approved samples; Voyager hook becomes "A machine launched in 1977 is now a full light-day away from us."), `scripts/check-deck.mjs`, `tests/check-deck.test.js`; modify `package.json` (`"check-deck": "node scripts/check-deck.mjs"`).

**Interfaces:** `missingEvidence(card, articleText: string): string[]` (whitespace-insensitive substring). The script runs `parseDeck`, then checks per card: evidence in the live article, image URL answers 200. Exit 1 on any problem. Images and URLs come from the Wikipedia `pageimages` API.

- [ ] Tests: `finds evidence across line breaks`, `reports a sentence that is not in the article`, `reports empty evidence`
- [ ] FAIL, implement, PASS
- [ ] `npm run check-deck` -> "8 cards OK"

### Task 3: New card UI, remove the old pipeline
**Files:** Modify `src/App.jsx`, `src/components/{Feed,Card}.jsx`, `src/App.css`, `src/lib/{topics,store}.js`, `vite.config.js` (description), `README.md`, `ARCHITECTURE.md`, `NOTES.md`.
**Delete (needs your yes):** `src/components/{Planner,FridayBanner}.jsx`, `src/hooks/useFeed.js`, `src/lib/{cards,deck,live,wiki,week,pwa}.js`, `tests/{cards,deck,live,week,pwa}.test.js`. All stay in git history.

**Interfaces:** `colorsFor(topic): string[]` (stable pick from a small palette list, any topic string). `loadDeckPos(id)` / `saveDeckPos(id, index)` now store the visible card index.

- Card: image, topic chip, title, hook as the large text. The card body is a button (`aria-expanded`) that toggles the panel with `more`, link and credit. The panel closes when the card leaves the screen area. Animate transform/opacity only; honour reduced motion.
- Feed: renders all cards, scrolls to the saved index on mount, ends with a "That's this week" card. HUD shows `3/40`.
- App: `syncDeck` on mount and on `visibilitychange` to visible, one at a time.

- [ ] Implement, delete, `npm test` and `npm run build` pass, `grep` finds no import of a deleted file
- [ ] Browser check on `npm run preview` at 375x812 and 320x568: console clean, tap opens/closes, end card, resume position, offline reload, changed deck id picked up on visibility change, no horizontal overflow
- [ ] Ask you to commit (`feat: weekly hand-written hook decks`), then separately to merge to `main` and push, then check the live URL
