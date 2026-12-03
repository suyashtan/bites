import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Card from './Card.jsx';
import { loadDeckPos, saveDeckPos } from '../lib/store.js';

const NEAR = 2; // cards either side of the active one that get real content

// memo: the save counter in the top bar updates hundreds of times and must not re-render every card.
export default memo(Feed);

function Feed({ deck, onActiveChange }) {
  const total = deck.cards.length; // index `total` is the end card
  const [active, setActive] = useState(() => Math.min(loadDeckPos(deck.id), total));
  const [openIndex, setOpenIndex] = useState(null);
  const feedRef = useRef(null);
  const frame = useRef(0);

  // Resume where the user stopped, before the first paint. Also when cards are added: scroll snap would
  // otherwise follow the end card down, instead of showing the first new card in its place.
  useLayoutEffect(() => {
    feedRef.current.scrollTop = active * feedRef.current.clientHeight;
  }, [total]); // eslint-disable-line react-hooks/exhaustive-deps -- not on every scroll

  // Cheaper than an observer per card: one scroll handler, one rAF, derive the active index.
  function handleScroll(event) {
    const el = event.currentTarget;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const next = Math.round(el.scrollTop / el.clientHeight);
      if (next === active) return;
      setActive(next);
      setOpenIndex(null);
    });
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    saveDeckPos(deck.id, active);
    onActiveChange({
      topic: deck.cards[active]?.topic ?? null,
      label: active < total ? `This week · ${active + 1}/${total}` : 'This week · done',
    });
  }, [active, deck, total, onActiveChange]);

  return (
    <main ref={feedRef} className="feed" tabIndex={0} onScroll={handleScroll} aria-label="This week's cards. Scroll or use the arrow keys.">
      {deck.cards.map((card, i) => (
        <Card key={card.id} card={card} index={i} near={Math.abs(i - active) <= NEAR}
          isOpen={openIndex === i} onToggle={() => setOpenIndex((prev) => (prev === i ? null : i))} />
      ))}
      <section className="card card-status">
        <h2 className="end-title">That's this week</h2>
        <p className="status-text">New cards arrive with the next deck. Swipe back to revisit any of these.</p>
      </section>
    </main>
  );
}
