# NOTES (resume here)

Last updated: 2026-12-02 (night). Project lives in `C:\Users\suyas\bites` (copied out of a temporary session folder).

## State: hook-card rewrite built on branch `feat/curated-hook-decks`, NOT committed, merged or pushed
- Live site (`main`) still runs the old summary-card version: https://suyashtan.github.io/bites/ (repo suyashtan/bites, public).
- New: weekly hand-written deck in `public/decks/current.json` (8 sample cards, id 2026-12-03). Spec and plan in `docs/superpowers/`.
- Verified locally (`npm test` 16/16, build ok, `npm run check-deck` 8 OK; Playwright at 375x812 and 320x568): tap open/close, resume, offline reload with saved images, new deck id picked up on return, HTML response ignored, end card, no horizontal overflow.
- NOT verified: live URL with the new version, a real iPhone, the no-saved-deck error screen.

## Next
- User's yes to commit, then to merge into `main` and push; check the live URL.
- Ask the user for topics for the first full 40-card week (steps in README). Use a new `id` each time.

## Remember
- iOS: installed app storage is separate from Safari. Deleting the Home Screen icon deletes the saved deck.
- iOS service-worker updates are lazy: close and reopen the app after a deploy.

## Ideas, not built
Save/favorite cards, image-quality check when writing a deck, weekly reminder.
