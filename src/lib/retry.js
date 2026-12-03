// Wikimedia throttles quick bursts, so a failed request gets two more tries with a growing wait.
export const RETRY_WAITS_MS = [2000, 8000];

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withRetry(run, wait = sleep) {
  for (const ms of RETRY_WAITS_MS) {
    try { return await run(); }
    catch { await wait(ms); } // the last attempt below reports the error
  }
  return run();
}
