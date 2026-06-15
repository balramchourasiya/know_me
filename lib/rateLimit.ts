/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Good enough for personal use on a single-instance deployment (Vercel
 * hobby tier, local dev). For multi-instance production you'd swap the
 * Map for Redis / Upstash, but the API stays identical.
 *
 * Defaults: 20 requests per minute per IP. Tunable via env vars.
 */

type WindowEntry = number[]; // array of millisecond timestamps

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX) || 20;

const buckets = new Map<string, WindowEntry>();

// Periodically prune stale entries to keep memory bounded
let lastPrune = Date.now();
function maybePrune(now: number) {
  if (now - lastPrune < 5 * 60_000) return; // every 5 min
  lastPrune = now;
  for (const [key, hits] of buckets) {
    const fresh = hits.filter((t) => now - t < WINDOW_MS);
    if (fresh.length === 0) buckets.delete(key);
    else buckets.set(key, fresh);
  }
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
};

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  maybePrune(now);

  const hits = (buckets.get(identifier) ?? []).filter(
    (t) => now - t < WINDOW_MS,
  );

  if (hits.length >= MAX_REQUESTS) {
    const oldest = hits[0];
    return {
      allowed: false,
      remaining: 0,
      resetInMs: Math.max(0, WINDOW_MS - (now - oldest)),
    };
  }

  hits.push(now);
  buckets.set(identifier, hits);

  return {
    allowed: true,
    remaining: MAX_REQUESTS - hits.length,
    resetInMs: WINDOW_MS,
  };
}

export function getClientIdentifier(req: Request): string {
  const headers = req.headers;
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const real = headers.get("x-real-ip");
  if (real) return real;
  const cf = headers.get("cf-connecting-ip");
  if (cf) return cf;
  return "unknown";
}
