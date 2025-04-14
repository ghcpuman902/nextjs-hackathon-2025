import { Redis } from '@upstash/redis'

// Define Redis key types for better type safety
export type RedisKey = 
  | `airport:${string}:data`
  | `airport:${string}:lastUpdate`
  | `airport:${string}:static`
  | `test`

// Define Redis value types
export type RedisValue = string | number | Record<string, any>

// Create Redis instance with type safety
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

// Helper function to set data with TTL
export async function setWithTTL<T extends RedisValue>(
  key: RedisKey,
  value: T,
  ttlSeconds: number
): Promise<void> {
  try {
    if (typeof value === 'object') {
      await redis.set(key, JSON.stringify(value), { ex: ttlSeconds })
    } else {
      await redis.set(key, value, { ex: ttlSeconds })
    }
  } catch (error) {
    console.error(`Error setting Redis key ${key}:`, error)
    throw error
  }
}

// Helper function to get data with type safety
export async function getWithType<T extends RedisValue>(
  key: RedisKey
): Promise<T | null> {
  try {
    const value = await redis.get(key)
    if (!value) return null

    // If the value is a string that looks like JSON, parse it
    if (typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
      try {
        return JSON.parse(value) as T
      } catch {
        return value as T
      }
    }

    return value as T
  } catch (error) {
    console.error(`Error getting Redis key ${key}:`, error)
    throw error
  }
}

// Helper function to delete a key
export async function deleteKey(key: RedisKey): Promise<void> {
  try {
    await redis.del(key)
  } catch (error) {
    console.error(`Error deleting Redis key ${key}:`, error)
    throw error
  }
}

// Helper function to check if a key exists
export async function keyExists(key: RedisKey): Promise<boolean> {
  try {
    return (await redis.exists(key)) === 1
  } catch (error) {
    console.error(`Error checking Redis key ${key}:`, error)
    throw error
  }
} 