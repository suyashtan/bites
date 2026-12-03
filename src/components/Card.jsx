import { useState } from 'react';
import BlurText from './reactbits/BlurText/BlurText.jsx';
import { useCardImage } from '../hooks/useCardImage.js';

const COPY_RESET_MS = 1600;

function OpenIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
    </svg>
  );
}

// `near` = close to the visible card. Far cards render an empty shell so a 200-card deck stays light.
export default function Card({ card, index, near }) {
  const src = useCardImage(card, near);
  const [imageFailed, setImageFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(card.url);
      setCopied(true);
      setTimeout(() => setCopied(false), COPY_RESET_MS);
    } catch (err) {
      console.warn('Bites: could not copy the link', err);
    }
  }

  return (
    <section className="card" data-index={index} aria-label={card.title}>
      {near && (
        <>
          {src && !imageFailed
            ? <img className="card-img" src={src} alt="" onError={() => setImageFailed(true)} />
            : <div className="card-img card-img-missing" />}
          <div className="card-shade" />

          <div className="rail">
            <a className="rail-btn" href={card.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${card.title} on Wikipedia`}>
              <OpenIcon />
            </a>
            <button className="rail-btn" type="button" onClick={handleCopy} aria-label="Copy article link">
              <LinkIcon />
            </button>
            <span className="rail-note" aria-live="polite">{copied ? 'Copied' : ''}</span>
          </div>

          <div className="card-copy">
            <span className="chip">{card.topic}</span>
            <h2 className="card-title">
              <BlurText text={card.title} animateBy="words" direction="bottom" delay={70} stepDuration={0.4} />
            </h2>
            <p className="card-text">{card.text}</p>
            <p className="card-credit">Wikipedia · CC BY-SA</p>
          </div>
        </>
      )}
    </section>
  );
}
