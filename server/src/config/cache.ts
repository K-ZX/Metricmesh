import NodeCache from 'node-cache';

// TTL: 60 seconds for aggregation results
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

export function getCached<T>(key: string): T | undefined {
  return cache.get<T>(key);
}

export function setCached<T>(key: string, value: T, ttl?: number): void {
  cache.set(key, value, ttl ?? 60);
}

export function deleteCached(key: string): void {
  cache.del(key);
}

export function flushOrgCache(orgId: string): void {
  const keys = cache.keys().filter((k) => k.startsWith(`org:${orgId}:`));
  cache.del(keys);
}

export default cache;
