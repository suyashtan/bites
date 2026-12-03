# Curated hook decks (small change, design)

## Intent
Cards read like article summaries. Each card should instead lead with a fun-fact hook that makes you curious, with the explanation one tap away.

## Goals
- Front of card: image, title, one short hook.
- Tap: the explanation opens, with a Wikipedia link. Tap again to close.
- Weekly: you open a Claude Code session in this folder, name topics, I write the deck and publish it. The phone picks it up on next open and works offline.

## Non-goals / anti-goals
- No API key, backend or paid AI service.
- A hook that is exciting but wrong or overstated is a failure.

## Approaches
- A. App picks the most surprising article sentence: free and on-phone, but hit or miss.
- B. AI rewrites on the phone with your key: consistent, but costs money, key on device, account requirements.
- **C. I write each week's deck (your pick):** AI-quality hooks, no key; a weekly chore, uses your Claude usage, only prepared topics.

## How it works
1. Session: you give topics and a card count. I fetch the articles and write `public/decks/current.json`:
   `{ id, topics, cards: [{ id, topic, title, hook, more, evidence, image, url }] }`
2. `hook`: at most 140 characters. `more`: 2-4 sentences. `evidence`: sentence(s) copied from the article that support the hook.
3. A check script fails if a field is missing or too long, or if `evidence` is not found verbatim in the live article. It proves the source sentence exists; I still have to judge that the hook doesn't stretch it.
4. Push to `main` (only with your yes) deploys it.
5. App on open: fetch the deck file. New `id` -> download images -> save to the phone -> start at card 1. Offline, fetch failure or bad file -> keep the saved deck and say so only if there is none.

## My calls (change any)
- Remove the in-app topic planner, the endless live cards and the Friday prompt. All three produce or ask for the summary-style cards. The deck ends with a "That's this week" card; swipe back to revisit.
- Default 40 cards per week.
- Credit stays "Facts from Wikipedia, CC BY-SA" with a link on every card.
- The deck file is public in the repo, so your chosen topics are visible.

## Before changing the app
I write 8 sample cards on 2 of your topics. If the hooks don't grab you, we stop there.

## Left to the builder
Card layout and the open/close animation, file layout of the loader, wording of empty and end states.
