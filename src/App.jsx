import { useEffect, useState } from 'react';
import Background from './components/Background.jsx';
import Feed from './components/Feed.jsx';
import FridayBanner from './components/FridayBanner.jsx';
import Planner from './components/Planner.jsx';
import { deckKey, loadDeck } from './lib/storage.js';
import { colorsFor, DEFAULT_COLORS } from './lib/topics.js';
import { shouldPromptPlan } from './lib/week.js';

export default function App() {
  const [deck, setDeck] = useState(undefined); // undefined = still loading, null = no deck yet
  const [planning, setPlanning] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [hud, setHud] = useState({ topic: null, label: '' });
  const [openedAt] = useState(() => new Date()); // "now" for the Friday check, fixed per visit

  useEffect(() => {
    loadDeck().then(setDeck);
  }, []);

  if (deck === undefined) return <div className="boot" role="status" aria-label="Loading" />;

  const promptDue = shouldPromptPlan(openedAt, deck);
  const colors = hud.topic ? colorsFor(hud.topic) : DEFAULT_COLORS;

  function handleBuilt(next) {
    setDeck(next);
    setPlanning(false);
  }

  return (
    <div className="app">
      <Background colors={colors} />
      <div className="stage">
        <header className="topbar">
          <span className="brand">Bites</span>
          <span className="hud">{hud.label}</span>
          <button className="btn btn-glass btn-small" type="button" onClick={() => setPlanning(true)}>
            Plan{promptDue && <span className="dot" aria-label="Planning due" />}
          </button>
        </header>

        {promptDue && !dismissed && !planning && (
          <FridayBanner hasDeck={Boolean(deck)} onPlan={() => setPlanning(true)} onDismiss={() => setDismissed(true)} />
        )}

        <Feed key={deck ? deckKey(deck) : 'live'} deck={deck} onActiveChange={setHud} />

        {planning && <Planner hasDeck={Boolean(deck)} onClose={() => setPlanning(false)} onBuilt={handleBuilt} />}
      </div>
    </div>
  );
}
