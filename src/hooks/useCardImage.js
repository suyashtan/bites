import { useEffect, useState } from 'react';
import { loadImage } from '../lib/storage.js';

// The saved image if there is one (works offline), otherwise the remote URL while it is still downloading.
// Images are read only while the card is near the screen and revoked after, so 500 cards don't pin 500 images.
export function useCardImage(url, enabled) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;
    let isCancelled = false;
    let blobUrl = null;
    loadImage(url).then((blob) => {
      if (isCancelled) return;
      if (blob) blobUrl = URL.createObjectURL(blob);
      setSrc(blobUrl ?? url);
    });
    return () => {
      isCancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      setSrc(null);
    };
  }, [url, enabled]);

  return src;
}
