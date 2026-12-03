import { useState } from 'react';

const COPY_RESET_MS = 1600;

export default function CardDetails({ card }) {
  const [copyLabel, setCopyLabel] = useState('Copy link');

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(card.url);
      setCopyLabel('Copied');
    } catch (err) {
      console.warn('Bites: could not copy the link', err);
      setCopyLabel("Couldn't copy");
    }
    setTimeout(() => setCopyLabel('Copy link'), COPY_RESET_MS);
  }

  return (
    <div className="card-details">
      <p className="card-text">{card.more}</p>
      <div className="card-actions">
        <a className="btn btn-small" href={card.url} target="_blank" rel="noopener noreferrer">Read on Wikipedia</a>
        <button className="btn btn-ghost btn-small" type="button" onClick={handleCopy}>
          <span aria-live="polite">{copyLabel}</span>
        </button>
      </div>
      <p className="card-credit">Facts from Wikipedia, CC BY-SA</p>
    </div>
  );
}
