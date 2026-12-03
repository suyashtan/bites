const API = 'https://en.wikipedia.org/w/api.php';
// The extracts API caps at 20 extracts per request, so ask for exactly 20 results.
export const BATCH = 20;

export async function searchPages(query, offset) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*',
    generator: 'search', gsrsearch: query, gsrnamespace: '0',
    gsrlimit: String(BATCH), gsroffset: String(offset),
    prop: 'extracts|pageimages|pageprops',
    exintro: '1', explaintext: '1', exlimit: 'max', exsentences: '4',
    piprop: 'thumbnail', pithumbsize: '900', ppprop: 'disambiguation',
  });
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
  const data = await res.json();
  // No `query` key means we paged past the last result: treat as empty, not an error.
  return Object.values(data.query?.pages ?? {}).sort((a, b) => a.index - b.index);
}
