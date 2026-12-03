export default function FridayBanner({ hasDeck, onPlan, onDismiss }) {
  return (
    <div className="banner" role="region" aria-label="Weekly planning">
      <p className="banner-text">
        {hasDeck ? 'New week. Pick your topics and preload a fresh deck.' : 'Pick topics for the week and preload your first deck.'}
      </p>
      <button className="btn btn-small" type="button" onClick={onPlan}>Plan week</button>
      <button className="banner-close" type="button" onClick={onDismiss} aria-label="Dismiss">×</button>
    </div>
  );
}
