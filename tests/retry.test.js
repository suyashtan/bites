import { describe, it, expect } from 'vitest';
import { withRetry, RETRY_WAITS_MS } from '../src/lib/retry.js';

describe('withRetry', () => {
  it('waits longer between tries and returns the first success', async () => {
    let tries = 0;
    const waits = [];
    const result = await withRetry(async () => { tries += 1; if (tries < 3) throw new Error('429'); return 'ok'; }, async (ms) => { waits.push(ms); });
    expect(result).toBe('ok');
    expect(waits).toEqual(RETRY_WAITS_MS);
  });
  it('reports the last error when every try fails', async () => {
    await expect(withRetry(async () => { throw new Error('down'); }, async () => {})).rejects.toThrow('down');
  });
});
