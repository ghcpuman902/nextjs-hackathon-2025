import { NextRequest, NextResponse } from 'next/server'
import { getWithType, setWithTTL, type RedisKey } from '@/lib/redis'
import { getAirportFlights } from '@/app/actions/airport-data'
import { transformAirportData } from '@/app/lib/flight-data-transform'
import { waitUntil } from '@vercel/functions'

export const dynamic = 'force-dynamic' // No caching - always fetch fresh data
export const maxDuration = 10 // Allow up to 10s for the API call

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
    // Try to get flight data from Redis first
    const dataKey: RedisKey = `airport:${icaoCode}:data`
    const redisData = await getWithType<Record<string, any>>(dataKey)
    
    if (redisData) {
      // If we have cached data, return it immediately
      const staticKey: RedisKey = `airport:${icaoCode}:static`
      const staticInfo = await getWithType<Record<string, any>>(staticKey)

      return NextResponse.json({
        timestamp: Date.now(),
        data: {
          [`airport:${icaoCode}:data`]: redisData,
          [`airport:${icaoCode}:static`]: staticInfo || null
        }
      })
    }

    // If no cached data, fetch from FlightAware API
    const [errored, data] = await getAirportFlights(icaoCode)
    
    if (errored || !data) {
      return NextResponse.json(
        { error: 'Failed to fetch flight data' },
        { status: 500 }
      )
    }

    // Transform the data
    const transformedData = transformAirportData(data)
    if (!transformedData) {
      return NextResponse.json(
        { error: 'Failed to transform flight data' },
        { status: 500 }
      )
    }

    // Add metadata
    const enhancedData = {
      ...transformedData,
      metadata: {
        lastUpdated: Date.now(),
        timezone: 'UTC', // Default timezone
        base_offset: 0, // Default offset
        dst_observes: false // Default DST
      }
    }

    // Start background process to save to Redis
    waitUntil(
      (async () => {
        try {
          // Store in Redis with 30-minute TTL
          await setWithTTL(dataKey, enhancedData, 30 * 60)
          console.log(`Successfully stored data for ${icaoCode}`)
        } catch (error) {
          console.error(`Error saving to Redis for ${icaoCode}:`, error)
        }
      })()
    )

    // Return the data immediately
    return NextResponse.json({
      timestamp: Date.now(),
      data: {
        [`airport:${icaoCode}:data`]: enhancedData,
        [`airport:${icaoCode}:static`]: null // Static info will be populated on next request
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