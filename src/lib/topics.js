// Aurora colour sets. Deck topics are free text, so a topic hashes to a stable palette.
const PALETTES = [
  ['#3b5bff', '#9b5cff', '#27d3ff'],
  ['#12c98a', '#b8f24a', '#1f8f6b'],
  ['#ff7a45', '#ffcf4a', '#ff4d7d'],
  ['#ff4fd8', '#7a5cff', '#ff8a5c'],
  ['#2ee6d6', '#4a8dff', '#9cffb0'],
];

export const DEFAULT_COLORS = ['#7c9cff', '#b06bff', '#4de1ff'];

export function colorsFor(topic) {
  const hash = [...topic].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 0);
  return PALETTES[hash % PALETTES.length];
}
