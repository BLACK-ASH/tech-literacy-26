const LIMITS: Record<string, number> = {
  run: 10,
  submit: 5,
  quizSubmit: 5,
  quizAutosave: 30,
  typingSubmit: 5,
  draft: 30,
  incident: 30,
  exit: 5,
  finish: 5,
  heartbeat: 30,
};

const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimitForAction(action: string) {
  return LIMITS[action] ?? null;
}

// Single-process, in-memory limits. A restart clears counters; no Redis by design.
export function consumeRateLimit(key: string, action: string, now = Date.now()) {
  const max = rateLimitForAction(action);
  if (max === null) return null;
  const bucket = `${key}:${action}`;
  const entry = hits.get(bucket);
  if (!entry || entry.resetAt <= now) {
    hits.set(bucket, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  entry.count += 1;
  if (entry.count > max) return Math.ceil((entry.resetAt - now) / 1000);
  return null;
}
