import { useCallback, useEffect, useRef, useState } from 'react';
import { syncDeck } from '../lib/curated.js';
import { downloadImages } from '../lib/images.js';
import { loadDeck, saveDeck } from '../lib/storage.js';

// Shows the saved deck at once, checks for a new one, then saves its images in the background.
// Runs on open and each time the app comes back to the front (an installed iOS app resumes without reloading).
export function useDeck() {
  const [deck, setDeck] = useState(undefined); // undefined = still reading storage, null = none yet
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(true);
  const [images, setImages] = useState(null); // { saved, total, isRunning }
  const current = useRef(undefined);
  const busy = useRef(false);
  const downloading = useRef(null); // the deck whose images are being saved

  // Runs beside sync(), so a long download never delays checking for new cards. A newer deck cancels it.
  const saveImages = useCallback(async (target) => {
    if (downloading.current === target) return;
    downloading.current = target;
    const isCancelled = () => downloading.current !== target;
    const show = (counts, isRunning) => { if (!isCancelled()) setImages({ ...counts, isRunning }); };
    try {
      show(await downloadImages(target, { isCancelled }, (counts) => show(counts, true)), false);
    } catch (err) {
      console.warn('Bites: could not save images for offline use', err);
      if (!isCancelled()) setImages((prev) => prev && { ...prev, isRunning: false });
    } finally {
      if (!isCancelled()) downloading.current = null;
    }
  }, []);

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
      if (result.deck) saveImages(result.deck);
    } finally {
      busy.current = false;
      setIsSyncing(false);
    }
  }, [saveImages]);

  useEffect(() => {
    const handleVisible = () => { if (document.visibilityState === 'visible') sync(); };
    sync();
    document.addEventListener('visibilitychange', handleVisible);
    return () => document.removeEventListener('visibilitychange', handleVisible);
  }, [sync]);

  return { deck, error, isSyncing, images, sync };
}
