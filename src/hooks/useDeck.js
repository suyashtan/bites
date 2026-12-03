import { useCallback, useEffect, useRef, useState } from 'react';
import { syncDeck } from '../lib/curated.js';
import { loadDeck, saveDeck } from '../lib/storage.js';

// Shows the saved deck at once, then checks for a new one: on open and each time the app comes back
// to the front (an installed iOS app resumes without reloading).
export function useDeck() {
  const [deck, setDeck] = useState(undefined); // undefined = still reading storage, null = none yet
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(true);
  const current = useRef(undefined);
  const busy = useRef(false);

  const sync = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setIsSyncing(true);
    try {
      if (current.current === undefined) {
        current.current = await loadDeck();
        setDeck(current.current);
      }
      const result = await syncDeck(current.current, { save: saveDeck });
      current.current = result.deck;
      setDeck(result.deck);
      setError(result.error);
    } finally {
      busy.current = false;
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const handleVisible = () => { if (document.visibilityState === 'visible') sync(); };
    sync();
    document.addEventListener('visibilitychange', handleVisible);
    return () => document.removeEventListener('visibilitychange', handleVisible);
  }, [sync]);

  return { deck, error, isSyncing, sync };
}
