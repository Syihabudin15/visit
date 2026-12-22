import { createClient } from "redis";
import { prisma } from "./prisma.js";

const originCacheTtlSeconds = 60;
const redisClient = process.env.REDIS_URL
  ? createClient({
      url: process.env.REDIS_URL,
      socket: {
        reconnectStrategy: (retries) => (retries < 3 ? 250 : false),
      },
    })
  : null;

redisClient?.on("error", (error) => {
  console.error("Redis client error:", error);
});

export async function connectRedis(): Promise<void> {
  if (!redisClient) {
    console.warn(
      "REDIS_URL belum diatur; pemeriksaan origin memakai database langsung",
    );
    return;
  }

  try {
    await redisClient.connect();
    console.info("Redis cache terhubung");
  } catch (error) {
    console.error("Redis tidak tersedia; API melanjutkan tanpa cache:", error);
  }
}

export async function closeRedis(): Promise<void> {
  if (redisClient?.isReady) {
    await redisClient.quit();
  }
}

async function getCachedOrigin(origin: string): Promise<boolean | null> {
  if (!redisClient?.isReady) {
    return null;
  }

  try {
    const cached = await redisClient.get(`cors:partner-origin:v1:${origin}`);
    if (cached === "1") {
      return true;
    }
    if (cached === "0") {
      return false;
    }
  } catch (error) {
    console.error("Gagal membaca cache origin dari Redis:", error);
  }

  return null;
}

async function cacheOrigin(origin: string, allowed: boolean): Promise<void> {
  if (!redisClient?.isReady) {
    return;
  }

  try {
    await redisClient.set(
      `cors:partner-origin:v1:${origin}`,
      allowed ? "1" : "0",
      { EX: originCacheTtlSeconds },
    );
  } catch (error) {
    console.error("Gagal menyimpan cache origin ke Redis:", error);
  }
}

export async function isPartnerOriginAllowed(origin: string): Promise<boolean> {
  const cached = await getCachedOrigin(origin);
  if (cached !== null) {
    return cached;
  }

  const partner = await prisma.partner.findFirst({
    where: { origin, status: true },
    select: { id: true },
  });
  const allowed = partner !== null;

  await cacheOrigin(origin, allowed);
  return allowed;
}

export async function RedisGetCached<T>(key: string): Promise<T | null> {
  if (!redisClient?.isReady) {
    return null;
  }

  try {
    const raw = await redisClient.get(key);
    if (raw === null) {
      return null;
    }

    return JSON.parse(raw) as T;
  } catch (error) {
    console.error("Gagal membaca cache origin dari Redis:", error);
    return null;
  }
}

export async function RedisAddCache<T>(
  key: string,
  value: T,
  ttlSeconds: number,
): Promise<void> {
  if (!redisClient?.isReady) {
    return;
  }

  try {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (error) {
    console.error("Gagal menyimpan cache origin ke Redis:", error);
  }
}
export async function RedisUpdateCache<T>(
  key: string,
  value: T,
  ttlSeconds: number,
): Promise<void> {
  if (!redisClient?.isReady) {
    return;
  }
  const options = ttlSeconds
    ? {
        condition: "XX" as const,
        expiration: { type: "EX" as const, value: ttlSeconds },
      }
    : { condition: "XX" as const };
  try {
    await redisClient.set(key, JSON.stringify(value), options);
  } catch (error) {
    console.error("Gagal menyimpan cache origin ke Redis:", error);
  }
}

export async function RedisDeleteCached(key: string): Promise<void> {
  if (!redisClient?.isReady || !key) {
    return;
  }

  try {
    await redisClient.del(key);
  } catch (error) {
    console.error(`[Redis] Gagal menghapus cache untuk key "${key}":`, error);
  }
}

export async function RedisDeleteBulkCached(pattern: string): Promise<void> {
  if (!redisClient?.isReady || !pattern) {
    return;
  }

  try {
    for await (const keys of redisClient.scanIterator({
      MATCH: pattern,
      COUNT: 100,
    })) {
      const keyList = Array.isArray(keys) ? keys : [keys];
      const validKeys = keyList.filter(Boolean);
      await redisClient.unlink(validKeys);
    }
  } catch (error) {
    console.error(
      `[Redis] Gagal menghapus cache dengan pattern "${pattern}":`,
      error,
    );
  }
}
