import { useEffect, useState } from 'react';

// Saved cards carry the image as a Blob (works offline); live cards use the remote URL.
// Object URLs are created only while the card is near the screen and revoked after, so 200 cards don't pin 200 images.
export function useCardImage(card, enabled) {
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!enabled || !card.blob) {
      setBlobUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(card.blob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [card, enabled]);

  if (!enabled) return null;
  return card.blob ? blobUrl : card.image;
}
