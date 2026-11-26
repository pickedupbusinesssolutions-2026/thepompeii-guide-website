import "server-only";

/**
 * Fixed-window in-memory rate limiter. Fine for a single Node process (Hostinger Node.js app).
 * If you ever run several instances, move this to a shared store.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return { ok: true, retryAfterMs: 0 };
  }
  entry.count++;
  return { ok: entry.count <= limit, retryAfterMs: entry.resetAt - now };
}

export function resetRateLimit(key: string) {
  hits.delete(key);
}
