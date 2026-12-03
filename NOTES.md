# NOTES (resume here)

Last updated: 2026-12-02 (night). Project lives in `C:\Users\suyas\bites` (copied out of a temporary session folder).

## State: 500-card support PUBLISHED (deploy passed)
- Live: hook-card version with 8 sample cards, https://suyashtan.github.io/bites/ (repo suyashtan/bites, public).
- Images saved one by one beside the feed (resume, cleanup, retries, "Saving n/total"), cards appended under the same deck id keep your place, check-deck shows progress and retries.
- Verified locally: `npm test` 24/24, build ok, check-deck 8 OK; Playwright 402x874 with a fake 500-card deck (stand-in images): first card <1s, resume after reload (507 requests for 500), offline image at card 438, append at end and mid-deck, new week during a download.
- NOT verified: 500 real Wikimedia images (throttling, ~129 MB estimate), iPhone storage limit/background behaviour.

- Verified live (desktop Chromium): old saved deck upgraded, 8 images saved separately, offline reload showed them, no errors online, no 4xx.

## Next
- Topics come later from the user (default 500 cards, 960px images; user has an iPhone 16 Pro). Writing 500 is a large session; suggest writing 100 first and measuring usage, appending the rest under the same id.

## Remember
- iOS: installed app storage is separate from Safari. Deleting the Home Screen icon deletes the saved deck.
- iOS service-worker updates are lazy: close and reopen the app after a deploy.

## Ideas, not built
Save/favorite cards, image-quality check when writing a deck, weekly reminder.
