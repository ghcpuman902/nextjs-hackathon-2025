import { NextResponse } from 'next/server'
import { redis, type RedisKey } from '@/lib/redis'
import BusiestAirportData from '@/app/busiest-airport/busiest-airports.json'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const targetAirports = Object.keys(BusiestAirportData)
    const deletedKeys: string[] = []

    // Delete all airport data, lastUpdate, and static info keys
    for (const code of targetAirports) {
      const dataKey: RedisKey = `airport:${code}:data`
      const lastUpdateKey: RedisKey = `airport:${code}:lastUpdate`
      const staticKey: RedisKey = `airport:${code}:static`
      
      await redis.del(dataKey)
      await redis.del(lastUpdateKey)
      await redis.del(staticKey)
      
      deletedKeys.push(dataKey, lastUpdateKey, staticKey)
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully cleared all airport data including static info',
      deletedKeys,
      count: deletedKeys.length
    })
  } catch (error) {
    console.error('Error clearing Redis data:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to clear Redis data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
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