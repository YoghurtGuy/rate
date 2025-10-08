import Redis from "ioredis";

import { env } from "@/env";

type CacheBackend = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
};

class InMemoryCache implements CacheBackend {
  store = new Map<string, { value: string; expiresAt: number }>();

  async get(key: string) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds: number) {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { value, expiresAt });
  }
}

const globalForRedis = globalThis as unknown as {
  redisClient?: Redis;
  cacheBackend?: CacheBackend;
  inMemoryCache?: InMemoryCache;
};

const inMemoryCache =
  globalForRedis.inMemoryCache ?? new InMemoryCache();

globalForRedis.inMemoryCache ??= inMemoryCache;

const redisClient =
  globalForRedis.redisClient ??
  (env.REDIS_URL
    ? new Redis(env.REDIS_URL, {
        lazyConnect: true,
        maxRetriesPerRequest: 2,
      })
    : undefined);

if (redisClient) {
  globalForRedis.redisClient ??= redisClient;
}

const cacheBackend =
  globalForRedis.cacheBackend ??
  createCacheBackend(redisClient, inMemoryCache);

globalForRedis.cacheBackend ??= cacheBackend;

export async function cacheGetJSON<T>(key: string): Promise<T | null> {
  const raw = await cacheBackend.get(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error("[cache] Failed to parse cached JSON", { key, error });
    return null;
  }
}

export async function cacheSetJSON<T>(
  key: string,
  value: T,
  ttlSeconds: number,
) {
  await cacheBackend.set(key, JSON.stringify(value), ttlSeconds);
}

export { redisClient };

function createCacheBackend(
  redis: Redis | undefined,
  fallback: CacheBackend,
): CacheBackend {
  if (!redis) {
    return fallback;
  }

  let usingFallback = false;

  const handleFailure = (_error: unknown) => {
    if (usingFallback) return;
    usingFallback = true;
    console.warn(
      "[cache] Redis unavailable, falling back to in-memory cache.",
    );
  };
  redis.on("error", handleFailure);

  return {
    async get(key) {
      if (usingFallback) return fallback.get(key);
      try {
        return await redis.get(key);
      } catch (error) {
        handleFailure(error);
        return fallback.get(key);
      }
    },
    async set(key, value, ttlSeconds) {
      if (usingFallback) {
        await fallback.set(key, value, ttlSeconds);
        return;
      }
      try {
        await redis.set(key, value, "EX", ttlSeconds);
      } catch (error) {
        handleFailure(error);
        await fallback.set(key, value, ttlSeconds);
      }
    },
  };
}
