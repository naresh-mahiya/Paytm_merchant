import Redis from 'ioredis';
import logger from '../utils/logger';

let redis: Redis | null = null;
let redisAvailable = false;

export async function connectRedis(): Promise<void> {
  try {
    const client = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
      retryStrategy: () => null,
      lazyConnect: true,
      connectTimeout: 3000,
      enableOfflineQueue: false,
    });
    client.on('error', () => {});
    await client.connect();
    redis = client;
    redisAvailable = true;
    logger.info('✅ Redis connected');
  } catch {
    logger.warn('Redis not available — caching disabled');
    redisAvailable = false;
  }
}

export function getRedis(): Redis | null {
  return redis;
}

export async function cacheGet(key: string): Promise<string | null> {
  if (!redisAvailable || !redis) return null;
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: string, ttlSeconds = 300): Promise<void> {
  if (!redisAvailable || !redis) return;
  try {
    await redis.set(key, value, 'EX', ttlSeconds);
  } catch {}
}
