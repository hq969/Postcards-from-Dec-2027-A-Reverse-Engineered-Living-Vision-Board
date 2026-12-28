const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxPerHour = 12): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (buckets.get(key) ?? []).filter((ts) => now - ts < windowMs);

  if (recent.length >= maxPerHour) {
    buckets.set(key, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  buckets.set(key, recent);
  return { allowed: true, remaining: maxPerHour - recent.length };
}
