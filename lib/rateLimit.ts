/**
 * In-memory per-user sliding-window rate limiter for AI endpoints.
 * Enforces 5 requests/minute and 30 requests/hour per user ID.
 */

interface RateLimitEntry {
  minuteTimestamps: number[];
  hourTimestamps: number[];
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_MINUTE = 5;
const MAX_PER_HOUR = 30;

const userStore = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
  reason?: string;
}

export function checkAIRateLimit(userId: string, now: number = Date.now()): RateLimitResult {
  let entry = userStore.get(userId);
  if (!entry) {
    entry = { minuteTimestamps: [], hourTimestamps: [] };
    userStore.set(userId, entry);
  }

  // Prune expired timestamps
  entry.minuteTimestamps = entry.minuteTimestamps.filter((ts) => now - ts < MINUTE_MS);
  entry.hourTimestamps = entry.hourTimestamps.filter((ts) => now - ts < HOUR_MS);

  if (entry.minuteTimestamps.length >= MAX_PER_MINUTE) {
    const oldest = entry.minuteTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((MINUTE_MS - (now - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds,
      reason: `Rate limit exceeded: maximum ${MAX_PER_MINUTE} AI requests per minute.`,
    };
  }

  if (entry.hourTimestamps.length >= MAX_PER_HOUR) {
    const oldest = entry.hourTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((HOUR_MS - (now - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds,
      reason: `Rate limit exceeded: maximum ${MAX_PER_HOUR} AI requests per hour.`,
    };
  }

  entry.minuteTimestamps.push(now);
  entry.hourTimestamps.push(now);
  return { allowed: true };
}

export function resetRateLimitsForTest(): void {
  userStore.clear();
}
