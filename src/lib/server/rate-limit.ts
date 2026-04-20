type Bucket = {
  count: number;
  resetAt: number;
};

const globalStore = globalThis as typeof globalThis & {
  __macrochefRateLimitStore?: Map<string, Bucket>;
};

const store = globalStore.__macrochefRateLimitStore ?? new Map<string, Bucket>();
globalStore.__macrochefRateLimitStore = store;

export function checkRateLimit(params: {
  key: string;
  identifier: string;
  limit: number;
  windowMs: number;
}) {
  const { key, identifier, limit, windowMs } = params;
  const now = Date.now();
  const bucketKey = `${key}:${identifier}`;
  const existing = store.get(bucketKey);

  if (!existing || existing.resetAt <= now) {
    store.set(bucketKey, {
      count: 1,
      resetAt: now + windowMs,
    });

    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterMs: windowMs,
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(0, existing.resetAt - now),
    };
  }

  existing.count += 1;
  store.set(bucketKey, existing);

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterMs: Math.max(0, existing.resetAt - now),
  };
}
