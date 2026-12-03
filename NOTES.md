# NOTES (resume here)

Last updated: 2026-12-02 (night). Project lives in `C:\Users\suyas\bites` (copied out of a temporary session folder).

## State: built and verified LOCALLY, NOT published
- App: Vite + React + React Bits (Aurora, BlurText), weekly "Plan your week" deck with offline images. Done earlier, tested.
- PWA added tonight: manifest, icons (generated), Workbox service worker, iOS meta tags, `base: '/bites/'`, install-first hint in the Planner on iPhone Safari tabs, `.github/workflows/deploy.yml`, new README.
- Verified: `npm test` 47/47, `npm run build` ok (22 precache entries). In a real Chromium (Playwright) against `npm run preview`: service worker activated and controlling, manifest + icons 200, then with the preview server stopped the app still loaded from the service worker, font loaded, a deep link `/bites/some/deep/link` fell back to the app, console clean.
- NOT verified: anything on the live GitHub Pages URL, anything on a real iPhone. The built-in browser pane cannot register service workers (that is the pane, not the app).

## Git: local repo on `main`, first commit made (local identity uses the GitHub no-reply address). Nothing pushed, no GitHub repo, Pages not enabled.

## Next: each step needs the user's explicit yes in chat
1. DONE: `git init` and first commit `feat: bites pwa for github pages`.
2. Create the PUBLIC repo `suyashtan/bites` and push (`gh repo create bites --public --source . --push`). Public = code + username visible; no secrets in the project.
3. Enable Pages with source "GitHub Actions" (`gh api -X POST repos/suyashtan/bites/pages -f build_type=workflow`).
4. Watch the Actions run (tests gate the deploy). Then open `https://suyashtan.github.io/bites/` and check: console clean, manifest, service worker active, asset paths (no 404s), offline reload, and a deck build against Wikipedia from the github.io origin.
5. Phone (user does this): Safari -> the URL -> Share -> Add to Home Screen -> open from the icon -> Plan your week INSIDE the installed app -> test airplane mode.

## Remember
- iOS: installed app storage is separate from Safari. Deleting the Home Screen icon deletes the deck.
- iOS service-worker updates are lazy: close and reopen the app after a deploy.
- v1 (plain-JS prototype) was left behind in the temporary session folder and is not part of this project. Not needed.
- A stray `bash.exe.stackdump` exists only in the old temporary folder; it was not copied, and `*.stackdump` is gitignored.

## Ideas, not built
Save/favorite cards, image-quality filter (some thumbnails are logos), cancel button while building a deck, weekly reminder.
