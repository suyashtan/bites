import { useEffect, useRef, useState } from 'react';
import Card from './Card.jsx';
import { useFeed } from '../hooks/useFeed.js';
import { deckKey } from '../lib/storage.js';
import { loadDeckPos, loadSeen, saveDeckPos, saveSeen } from '../lib/store.js';

const NEAR = 2;           // cards either side of the active one that get real content
const LOAD_AHEAD = 4;     // fetch more when this close to the end

export default function Feed({ deck, onActiveChange }) {
  const [seen] = useState(loadSeen);
  const [startPos] = useState(() => (deck ? loadDeckPos(deckKey(deck)) : 0));
  const { items, status, error, loadMore } = useFeed({ deck, startPos, seen });
  const [active, setActive] = useState(0);
  const feedRef = useRef(null);
  const frame = useRef(0);

  const deckLeft = deck ? deck.cards.length - startPos : 0;

  // First load when there is no deck to start from.
  useEffect(() => {
    if (!items.length) loadMore();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- run once on mount only

  // Cheaper than an observer per card: one scroll handler, one rAF, derive the active index.
  function handleScroll(event) {
    const el = event.currentTarget;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      setActive(Math.round(el.scrollTop / el.clientHeight));
    });
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const card = items[active];
    if (card) {
      seen.add(card.id);
      saveSeen(seen);
    }
    if (deck && active < deckLeft) saveDeckPos(deckKey(deck), startPos + active + 1);
    if (active >= items.length - LOAD_AHEAD) loadMore();

    const inDeck = deck && active < deckLeft;
    onActiveChange({
      topic: card?.topic ?? null,
      label: inDeck ? `Week deck · ${startPos + active + 1}/${deck.cards.length}` : 'Live',
    });
  }, [active, items.length]); // eslint-disable-line react-hooks/exhaustive-deps -- only the position and list size matter here

  return (
    <main ref={feedRef} className="feed" tabIndex={0} onScroll={handleScroll} aria-label="Learning cards. Scroll or use the arrow keys.">
      {items.map((card, i) => (
        <Card key={card.id} card={card} index={i} near={Math.abs(i - active) <= NEAR} />
      ))}

      {status === 'loading' && (
        <section className="card card-status"><div className="spinner" role="status" aria-label="Loading more cards" /></section>
      )}
      {status === 'error' && (
        <section className="card card-status">
          <p className="status-text">{error}</p>
          <button className="btn" type="button" onClick={loadMore}>Try again</button>
        </section>
      )}
    </main>
  );
}
