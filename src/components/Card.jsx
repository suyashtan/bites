import { useState } from 'react';
import BlurText from './reactbits/BlurText/BlurText.jsx';
import CardDetails from './CardDetails.jsx';
import { useCardImage } from '../hooks/useCardImage.js';

// `near` = close to the visible card. Far cards render an empty shell so a long deck stays light.
export default function Card({ card, index, near, isOpen, onToggle }) {
  const src = useCardImage(card.image, near);
  const [failedSrc, setFailedSrc] = useState(null);

  // The whole card is tappable; the button below is the keyboard and screen-reader way in.
  function handleClick(event) {
    if (!event.target.closest('a, .card-details')) onToggle();
  }

  return (
    <section className={isOpen ? 'card is-open' : 'card'} data-index={index} aria-label={card.title} onClick={handleClick}>
      {near && (
        <>
          {src && src !== failedSrc
            ? <img className="card-img" src={src} alt="" onError={() => setFailedSrc(src)} />
            : <div className="card-img card-img-missing" />}
          <div className="card-shade" />

          <div className="card-copy">
            <span className="chip">{card.topic}</span>
            <p className="card-title">{card.title}</p>
            <h2 className="card-hook">
              <BlurText text={card.hook} animateBy="words" direction="bottom" delay={40} stepDuration={0.35} />
            </h2>
            {isOpen && <CardDetails card={card} />}
            <button className="btn btn-glass btn-small card-more" type="button" aria-expanded={isOpen}>
              {isOpen ? 'Close' : 'Tap for more'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
