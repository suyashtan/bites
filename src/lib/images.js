// Saves the deck's images one by one, so closing the app midway loses nothing and the next open resumes.
import { download } from './download.js';
import { withRetry, sleep } from './retry.js';
import { listImages, removeImage, saveImage } from './storage.js';

const CONCURRENCY = 4;
const GIVE_UP_AFTER = 8; // failures in a row: we are offline or blocked, stop hammering

const defaultDeps = {
  fetchImage: async (url) => (await download(url)).blob(),
  listImages, saveImage, removeImage, sleep,
  isCancelled: () => false,
};

export async function downloadImages(deck, deps = {}, onProgress = () => {}) {
  const d = { ...defaultDeps, ...deps };
  const wanted = new Set(deck.cards.map((card) => card.image));
  const stored = await d.listImages();
  // Last week's images go first, which also frees the room this week's need.
  for (const url of stored) if (!wanted.has(url)) await d.removeImage(url);

  const have = new Set(stored.filter((url) => wanted.has(url)));
  const queue = [...wanted].filter((url) => !have.has(url));
  const report = () => onProgress({ saved: have.size, total: wanted.size });
  let failuresInARow = 0;
  let isStorageFull = false;

  async function worker() {
    while (queue.length && !d.isCancelled() && !isStorageFull && failuresInARow < GIVE_UP_AFTER) {
      const url = queue.shift();
      let blob;
      try { blob = await withRetry(() => d.fetchImage(url), d.sleep); }
      catch (err) { failuresInARow += 1; console.warn(`Bites: image not downloaded ${url}`, err); continue; }
      failuresInARow = 0;
      try { await d.saveImage(url, blob); }
      catch (err) { isStorageFull = true; console.warn('Bites: no room to save more images', err); return; }
      have.add(url);
      report();
    }
  }

  report();
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return { saved: have.size, total: wanted.size };
}
