import { useState } from 'react';
import { buildDeck } from '../lib/deck.js';
import { requestPersistence, saveDeck } from '../lib/storage.js';
import { loadSeen } from '../lib/store.js';
import { shouldWarnInstall } from '../lib/pwa.js';
import { suggestTopics } from '../lib/topics.js';

const SUGGESTION_COUNT = 12;
const MIN_PER_TOPIC = 5;
const MAX_PER_TOPIC = 40;
const DEFAULT_PER_TOPIC = 15;

export default function Planner({ onClose, onBuilt, hasDeck }) {
  const [phase, setPhase] = useState('pick'); // pick | building | done | error
  const [suggestions, setSuggestions] = useState(() => suggestTopics(SUGGESTION_COUNT));
  const [picked, setPicked] = useState([]);
  const [custom, setCustom] = useState('');
  const [perTopic, setPerTopic] = useState(DEFAULT_PER_TOPIC);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [needsInstall] = useState(shouldWarnInstall); // iPhone Safari tab: this deck would not be visible to the installed app

  const total = picked.length * perTopic;

  function toggle(topic) {
    setPicked((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));
  }

  function shuffleSuggestions() {
    // Keep what's picked on screen; replace only the unpicked ones.
    const fresh = suggestTopics(SUGGESTION_COUNT, [...picked, ...suggestions]);
    const keep = suggestions.filter((t) => picked.includes(t));
    const room = SUGGESTION_COUNT - keep.length;
    const pool = fresh.length >= room ? fresh : suggestTopics(room, picked);
    setSuggestions([...keep, ...pool.slice(0, room)]);
  }

  function addCustom(event) {
    event.preventDefault();
    const topic = custom.trim();
    if (!topic) return;
    if (!picked.includes(topic)) setPicked((prev) => [...prev, topic]);
    if (!suggestions.includes(topic)) setSuggestions((prev) => [topic, ...prev]);
    setCustom('');
  }

  async function handleBuild() {
    setPhase('building');
    setProgress({ phase: 'topics', index: 0, total: picked.length, topic: picked[0] });
    try {
      const deck = await buildDeck({ topics: picked, perTopic, seen: loadSeen(), onProgress: setProgress });
      await saveDeck(deck);
      const persisted = await requestPersistence();
      setResult({ deck, persisted });
      setPhase('done');
    } catch (err) {
      setErrorMessage(err.message);
      setPhase('error');
    }
  }

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="planner-title">
      <header className="sheet-head">
        <div>
          <p className="eyebrow">Weekly deck</p>
          <h1 id="planner-title" className="sheet-title">Plan your week</h1>
        </div>
        {phase !== 'building' && (
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Close planner">×</button>
        )}
      </header>

      {phase === 'pick' && (
        <>
          {needsInstall && (
            <p className="notice" role="note">
              Install first: tap Share, then Add to Home Screen, and open Bites from your Home Screen. Plan your week
              there. A deck built in this Safari tab won't show up in the installed app.
            </p>
          )}
          <p className="sheet-sub">
            Pick a few topics. Bites will download cards and images now so your week is ready, even offline.
            {hasDeck && ' This replaces your current deck.'}
          </p>

          <div className="chips" role="group" aria-label="Suggested topics">
            {suggestions.map((topic, i) => (
              <button key={topic} type="button" className="topic" style={{ '--i': i }}
                aria-pressed={picked.includes(topic)} onClick={() => toggle(topic)}>
                {topic}
              </button>
            ))}
          </div>

          <div className="row">
            <button className="btn btn-ghost btn-small" type="button" onClick={shuffleSuggestions}>Shuffle ideas</button>
            <form className="custom" onSubmit={addCustom}>
              <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add your own topic" aria-label="Add your own topic" maxLength={60} />
              <button className="btn btn-ghost btn-small" type="submit">Add</button>
            </form>
          </div>

          <label className="slider">
            <span>Cards per topic <strong>{perTopic}</strong></span>
            <input type="range" min={MIN_PER_TOPIC} max={MAX_PER_TOPIC} step={5} value={perTopic} onChange={(e) => setPerTopic(Number(e.target.value))} />
          </label>

          <button className="btn btn-wide" type="button" disabled={!picked.length} onClick={handleBuild}>
            {picked.length ? `Build deck · about ${total} cards` : 'Pick at least one topic'}
          </button>
        </>
      )}

      {phase === 'building' && progress && (
        <div className="building" role="status" aria-live="polite">
          <div className="spinner" />
          <p className="status-text">
            {progress.phase === 'topics'
              ? `Finding cards: ${progress.topic} (${progress.index + 1}/${progress.total})`
              : `Saving images ${progress.done}/${progress.total}`}
          </p>
          <progress
            max={progress.phase === 'topics' ? progress.total : progress.total}
            value={progress.phase === 'topics' ? progress.index : progress.done}
          />
        </div>
      )}

      {phase === 'done' && result && (
        <>
          <p className="sheet-sub">
            Your deck is ready: <strong>{result.deck.cards.length} cards</strong> saved on this device.
            {result.deck.imageFailures > 0 && ` ${result.deck.imageFailures} images couldn't be saved and need a connection.`}
            {!result.persisted && ' Your browser may clear saved data if space runs low.'}
          </p>
          <ul className="report">
            {result.deck.report.map((r) => (
              <li key={r.topic} className={r.got < r.wanted ? 'short' : ''}>
                <span>{r.topic}</span>
                <span>{r.got}/{r.wanted}{r.error ? ' · request failed' : ''}</span>
              </li>
            ))}
          </ul>
          <button className="btn btn-wide" type="button" onClick={() => onBuilt(result.deck)}>Start scrolling</button>
        </>
      )}

      {phase === 'error' && (
        <>
          <p className="sheet-sub error-text">{errorMessage}</p>
          <button className="btn btn-wide" type="button" onClick={() => setPhase('pick')}>Back</button>
        </>
      )}
    </div>
  );
}
