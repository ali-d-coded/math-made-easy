// Best-effort flood guard, per server instance.
const hits = new Map();

export function allow(key, max = 20, windowMs = 60_000, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return true;
}
