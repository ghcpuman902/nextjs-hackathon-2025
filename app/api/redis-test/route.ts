import { NextResponse } from 'next/server'
import { setWithTTL, getWithType, type RedisKey } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const testKey: RedisKey = 'test'
    const testData = {
      message: 'Hello from Redis!',
      timestamp: Date.now(),
      nested: {
        data: 'This is nested data',
        numbers: [1, 2, 3]
      }
    }

    // Set test data with TTL
    await setWithTTL(testKey, testData, 60) // 1 minute TTL

    // Get the data back with type safety
    const retrievedData = await getWithType<typeof testData>(testKey)

    return NextResponse.json({ 
      success: true, 
      message: 'Redis test successful',
      originalData: testData,
      retrievedData,
      timestamp: Date.now()
    })
  } catch (error) {
    console.error('Redis test error:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'Redis test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
} 