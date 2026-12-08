const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_URLS_PER_REQUEST = 3;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const cacheStore = new Map<string, CacheEntry<unknown>>();
const inFlightStore = new Map<string, Promise<unknown>>();

export function normalizeCacheKey(parts: string[]): string {
  return parts
    .map((p) => p.trim().toLowerCase().replace(/\s+/g, " "))
    .filter(Boolean)
    .join("|");
}

export async function withSourceCacheAndDedupe<T>(
  key: string,
  fetcher: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const cached = cacheStore.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const existingInFlight = inFlightStore.get(key) as Promise<T> | undefined;
  if (existingInFlight) {
    return existingInFlight;
  }

  const promise = fetcher()
    .then((result) => {
      cacheStore.set(key, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
      return result;
    })
    .finally(() => {
      inFlightStore.delete(key);
    });

  inFlightStore.set(key, promise);
  return promise;
}

export function clearSourceCacheForTest(): void {
  cacheStore.clear();
  inFlightStore.clear();
}

export function validateAndCapSourceUrls(rawUrls: string[]): string[] {
  const valid: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawUrls) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
      if (
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname.endsWith(".local")
      ) {
        continue;
      }
      const normalized = parsed.toString();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        valid.push(normalized);
      }
    } catch {
      continue;
    }
    if (valid.length >= MAX_URLS_PER_REQUEST) break;
  }

  return valid;
}
