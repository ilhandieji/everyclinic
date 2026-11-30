// Fixed-window counters held in process memory. This is enough for the single
// Node process used here; a multi-instance deploy needs a shared store instead.

type Bucket = { count: number; resetAt: number };

export type RateLimiter = {
  /** Records one hit for `key`; returns false once the window's limit is used up. */
  hit(key: string, now?: number): boolean;
  /** Forgets `key`, e.g. after a successful login. */
  reset(key: string): void;
};

const MAX_TRACKED_KEYS = 10_000;

export function createRateLimiter(options: { limit: number; windowMs: number }): RateLimiter {
  const buckets = new Map<string, Bucket>();

  function prune(now: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }

  return {
    hit(key, now = Date.now()) {
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        if (buckets.size >= MAX_TRACKED_KEYS) {
          prune(now);
        }
        buckets.set(key, { count: 1, resetAt: now + options.windowMs });
        return true;
      }
      bucket.count += 1;
      return bucket.count <= options.limit;
    },
    reset(key) {
      buckets.delete(key);
    },
  };
}

/** Best-effort client IP from proxy headers; "unknown" groups clients without one. */
export function clientIp(headers: Headers | Record<string, string | string[] | undefined> | undefined): string {
  const read = (name: string): string | undefined => {
    if (!headers) {
      return undefined;
    }
    if (headers instanceof Headers) {
      return headers.get(name) ?? undefined;
    }
    const value = headers[name];
    return Array.isArray(value) ? value[0] : value;
  };
  const forwarded = read("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || read("x-real-ip")?.trim() || "unknown";
}

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

export const loginByEmail = createRateLimiter({ limit: 5, windowMs: FIFTEEN_MINUTES });
export const loginByIp = createRateLimiter({ limit: 30, windowMs: FIFTEEN_MINUTES });
export const registerByIp = createRateLimiter({ limit: 5, windowMs: ONE_HOUR });
