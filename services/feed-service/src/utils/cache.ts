import { createClient, RedisClientType } from 'redis'

let redisClient: RedisClientType | null = null

export async function getRedisClient(): Promise<RedisClientType> {
  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    })

    redisClient.on('error', (err) => console.error('Redis Client Error', err))
    await redisClient.connect()
  }

  return redisClient
}

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const client = await getRedisClient()
    const cached = await client.get(key)
    return cached ? JSON.parse(cached) : null
  } catch (error) {
    console.error('Cache get error:', error)
    return null
  }
}

export async function setCached(key: string, value: any, ttlSeconds: number = 300): Promise<void> {
  try {
    const client = await getRedisClient()
    await client.setEx(key, ttlSeconds, JSON.stringify(value))
  } catch (error) {
    console.error('Cache set error:', error)
  }
}

export async function invalidateCache(pattern: string): Promise<void> {
  try {
    const client = await getRedisClient()
    const keys = await client.keys(pattern)
    if (keys.length > 0) {
      await client.del(keys)
    }
  } catch (error) {
    console.error('Cache invalidation error:', error)
  }
}
