# NOTES (resume here)

Last updated: 2026-12-02 (night). Project lives in `C:\Users\suyas\bites` (copied out of a temporary session folder).

## State: PUBLISHED and verified on the live URL
- Live: https://suyashtan.github.io/bites/ ; repo https://github.com/suyashtan/bites (public). Local identity uses the GitHub no-reply address.
- Pages source is "GitHub Actions"; every push to `main` runs tests, builds and deploys. First run passed.
- Verified live in Playwright Chromium at 375px: HTTP 200, service worker controlling, manifest + 4 icons 200, built a 15-card deck from Wikipedia, offline reload showed the deck with saved images, no horizontal overflow, no console errors/warnings, no 4xx responses.
- NOT verified: a real iPhone.

## Next
- Phone (user does this): Safari -> the URL -> Share -> Add to Home Screen -> open from the icon -> Plan your week INSIDE the installed app -> test airplane mode.

## Remember
- iOS: installed app storage is separate from Safari. Deleting the Home Screen icon deletes the deck.
- iOS service-worker updates are lazy: close and reopen the app after a deploy.
- v1 (plain-JS prototype) was left behind in the temporary session folder and is not part of this project. Not needed.
- A stray `bash.exe.stackdump` exists only in the old temporary folder; it was not copied, and `*.stackdump` is gitignored.

## Ideas, not built
Save/favorite cards, image-quality filter (some thumbnails are logos), cancel button while building a deck, weekly reminder.
