type Window = { count: number; resetsAt: number };

/**
 * Fixed-window limiter held in memory, so each server instance counts alone.
 * Enough to be fair to upstream services; swap for a shared store at scale.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const windows = new Map<string, Window>();
  return function isAllowed(key: string, now = Date.now()) {
    if (windows.size > 5000) {
      for (const [id, entry] of windows) {
        if (entry.resetsAt <= now) windows.delete(id);
      }
    }
    const current = windows.get(key);
    if (!current || current.resetsAt <= now) {
      windows.set(key, { count: 1, resetsAt: now + windowMs });
      return true;
    }
    current.count += 1;
    return current.count <= limit;
  };
}

export function clientKey(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"
  );
}
