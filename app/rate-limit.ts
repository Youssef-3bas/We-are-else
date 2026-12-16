import { headers } from "next/headers";

export type RateLimitConfig = {
  max: number;
  windowMs: number;
};

// Configurable rate limits (easy to tune per environment)
export const INQUIRY_RATE_LIMIT: RateLimitConfig = {
  max: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
};

export const LOGIN_RATE_LIMIT: RateLimitConfig = {
  max: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
};

const MAX_TRACKED_KEYS = 10_000;
const VALID_IP = /^[a-fA-F0-9:.]{2,45}$/;

type RateStore = Map<string, number[]>;

const globalStore = globalThis as typeof globalThis & {
  __elseRateLimitStore?: RateStore;
};

function store(): RateStore {
  if (!globalStore.__elseRateLimitStore) {
    globalStore.__elseRateLimitStore = new Map();
  }
  return globalStore.__elseRateLimitStore;
}

function pruneKey(entries: number[], now: number, windowMs: number) {
  const cutoff = now - windowMs;
  return entries.filter((ts) => ts > cutoff);
}

function pruneStore(now: number, maxWindowMs: number) {
  const map = store();
  if (map.size < MAX_TRACKED_KEYS) return;
  const cutoff = now - maxWindowMs;
  for (const [key, timestamps] of map) {
    const fresh = timestamps.filter((ts) => ts > cutoff);
    if (fresh.length) map.set(key, fresh);
    else map.delete(key);
  }
  // If still above cap under extreme spray, evict oldest entries
  while (map.size >= MAX_TRACKED_KEYS) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const candidates = [
    h.get("cf-connecting-ip"),
    h.get("x-real-ip"),
    h.get("x-forwarded-for")?.split(",")[0],
  ];
  for (const candidate of candidates) {
    const ip = candidate?.trim();
    if (ip && VALID_IP.test(ip)) return ip;
  }
  return "local";
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
};

export function checkRateLimit(
  bucket: string,
  ip: string,
  config: RateLimitConfig,
): RateLimitResult {
  const now = Date.now();
  const key = `${bucket}:${ip}`;
  const map = store();
  const recent = pruneKey(map.get(key) || [], now, config.windowMs);
  if (recent.length) map.set(key, recent);
  else map.delete(key);

  if (recent.length >= config.max) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + config.windowMs - now) / 1000),
    );
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  return {
    allowed: true,
    remaining: Math.max(0, config.max - recent.length),
    retryAfterSec: 0,
  };
}

export function recordRateLimitHit(
  bucket: string,
  ip: string,
  config: RateLimitConfig,
): void {
  const now = Date.now();
  pruneStore(now, config.windowMs);
  const key = `${bucket}:${ip}`;
  const map = store();
  const recent = pruneKey(map.get(key) || [], now, config.windowMs);
  recent.push(now);
  map.set(key, recent);
}

export function consumeRateLimit(
  bucket: string,
  ip: string,
  config: RateLimitConfig,
): RateLimitResult {
  const result = checkRateLimit(bucket, ip, config);
  if (!result.allowed) return result;
  recordRateLimitHit(bucket, ip, config);
  return {
    allowed: true,
    remaining: Math.max(0, result.remaining - 1),
    retryAfterSec: 0,
  };
}

export function resetRateLimit(bucket: string, ip: string): void {
  store().delete(`${bucket}:${ip}`);
}
