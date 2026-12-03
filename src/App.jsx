import { useState } from 'react';
import Background from './components/Background.jsx';
import Feed from './components/Feed.jsx';
import SaveStatus from './components/SaveStatus.jsx';
import { useDeck } from './hooks/useDeck.js';
import { colorsFor, DEFAULT_COLORS } from './lib/topics.js';

export default function App() {
  const { deck, error, isSyncing, images, sync } = useDeck();
  const [hud, setHud] = useState({ topic: null, label: '' });

  if (deck === undefined) return <div className="boot" role="status" aria-label="Loading" />;

  return (
    <div className="app">
      <Background colors={deck && hud.topic ? colorsFor(hud.topic) : DEFAULT_COLORS} />
      <div className="stage">
        <header className="topbar">
          <span className="brand">Bites</span>
          <span className="hud">{deck && hud.label}</span>
          {deck && <SaveStatus images={images} />}
        </header>

        {deck ? <Feed key={deck.id} deck={deck} onActiveChange={setHud} /> : (
          <main className="empty">
            {isSyncing ? <div className="spinner" role="status" aria-label="Getting this week's cards" /> : (
              <>
                <p className="status-text">Couldn't get this week's cards. Check your connection.</p>
                {error && <p className="status-detail">{error}</p>}
                <button className="btn" type="button" onClick={sync}>Try again</button>
              </>
            )}
          </main>
        )}
      </div>
    </div>
  );
}
