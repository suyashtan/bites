// Pure card logic: no DOM, no network, so it can be self-checked in node.
export const MIN_LEN = 150; // shorter extracts are stubs that make boring cards
export const MAX_LEN = 420;

export function trimText(text) {
  if (text.length <= MAX_LEN) return text;
  const head = text.slice(0, MAX_LEN);
  const lastStop = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
  if (lastStop >= MIN_LEN) return head.slice(0, lastStop + 1);
  return head.slice(0, head.lastIndexOf(' ')) + '…';
}

// Returns a card, or null if the page would make a bad one.
export function toCard(page, seen = new Set()) {
  const id = String(page.pageid);
  const text = (page.extract || '').trim();
  if (seen.has(id)) return null;
  if (!page.thumbnail?.source) return null;
  if (text.length < MIN_LEN) return null;
  if (page.pageprops && 'disambiguation' in page.pageprops) return null;
  if (/^(List|Index|Outline) of /i.test(page.title)) return null;
  return {
    id,
    title: page.title,
    text: trimText(text),
    image: page.thumbnail.source,
    url: `https://en.wikipedia.org/?curid=${page.pageid}`,
  };
}

export function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
