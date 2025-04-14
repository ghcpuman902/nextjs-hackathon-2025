import { NextRequest, NextResponse } from 'next/server'
import { getWithType, type RedisKey } from '@/lib/redis'

export const dynamic = 'force-dynamic' // No caching - always fetch fresh data
// export const maxDuration = 10 // Allow up to 10s for the API call

// export const revalidate = 86400 // 24 hours

export async function GET(request: NextRequest) {
  // Get the ICAO code from the URL query parameters
  const searchParams = request.nextUrl.searchParams
  const icaoCode = searchParams.get('icao')

  // Return 400 if no ICAO code is provided
  if (!icaoCode) {
    return NextResponse.json(
      { error: 'Missing required parameter: icao' },
      { status: 400 }
    )
  }

  try {
    // Try to get flight data from Redis
    const dataKey: RedisKey = `airport:${icaoCode}:data`
    const redisData = await getWithType<Record<string, any>>(dataKey)
    
    if (!redisData) {
      // Return 404 with a specific message for no data
      return NextResponse.json(
        { error: 'No data available for this airport', code: 'NO_DATA' },
        { status: 404 }
      )
    }

    // Try to get static airport info
    const staticKey: RedisKey = `airport:${icaoCode}:static`
    const staticInfo = await getWithType<Record<string, any>>(staticKey)

    // Return structured response matching Redis key structure
    return NextResponse.json({
      timestamp: Date.now(),
      data: {
        [`airport:${icaoCode}:data`]: redisData,
        [`airport:${icaoCode}:static`]: staticInfo || null
      }
    })
  } catch (err) {
    console.error('Error in airport-flights API route:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 