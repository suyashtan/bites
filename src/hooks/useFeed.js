import { useCallback, useRef, useState } from 'react';
import { createLiveSource } from '../lib/live.js';
import { ALL_TOPICS } from '../lib/topics.js';

const MAX_BATCHES = 3; // live batches per load; a batch can be mostly filtered out
const MIN_FRESH = 5;

// Items = what's left of this week's deck, then live cards on the deck's topics (or every topic with no deck).
export function useFeed({ deck, startPos, seen }) {
  const [items, setItems] = useState(() => (deck ? deck.cards.slice(startPos) : []));
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [error, setError] = useState(null);
  // The live source searches the same topics the deck was built from, so it must know every deck card
  // (not just the ones viewed so far) or it will serve the deck's own articles a second time.
  const [source] = useState(() => createLiveSource({
    topics: deck?.topics ?? ALL_TOPICS,
    seen: new Set([...seen, ...(deck?.cards.map((c) => c.id) ?? [])]),
  }));
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus('loading');
    try {
      let fresh = [];
      for (let i = 0; i < MAX_BATCHES && fresh.length < MIN_FRESH; i++) fresh = fresh.concat(await source.next());
      if (!fresh.length) throw new Error('Nothing new found right now.');
      // Cards are keyed by id, so a duplicate would break React's list: guard even though the source dedupes.
      setItems((prev) => {
        const have = new Set(prev.map((c) => c.id));
        return prev.concat(fresh.filter((c) => !have.has(c.id)));
      });
      setStatus('idle');
      setError(null);
    } catch (err) {
      setStatus('error');
      setError(err.message);
    } finally {
      busy.current = false;
    }
  }, [source]);

  return { items, status, error, loadMore };
}
