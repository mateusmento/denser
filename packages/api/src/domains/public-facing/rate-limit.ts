/**
 * Simple per-key sliding window. Enough to blunt token-guess floods on public share resolve.
 * Not a distributed limiter — single process.
 */
export function createSlidingWindowRateLimiter(options: {
  windowMs: number;
  max: number;
}) {
  const hits = new Map<string, number[]>();

  function prune(now: number, key: string): number[] {
    const windowStart = now - options.windowMs;
    const next = (hits.get(key) ?? []).filter((t) => t > windowStart);
    if (next.length === 0) hits.delete(key);
    else hits.set(key, next);
    return next;
  }

  return {
    allow(key: string, now = Date.now()): boolean {
      const recent = prune(now, key);
      if (recent.length >= options.max) return false;
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
  };
}
