// app/api/cron/fetch-airports/route.ts
import { NextResponse } from 'next/server'
import { getAirportFlights, getAirportDetails } from '@/app/actions/airport-data'
import BusiestAirportData from '@/app/busiest-airport/busiest-airports.json'
import { transformAirportData, getTimezoneInfo } from '@/app/lib/flight-data-transform'
import { getWithType, setWithTTL, redis, type RedisKey } from '@/lib/redis'
import { getCountryFlag } from '@/app/lib/airport-utils'

// Your list of tracked airport ICAO codes
const TARGET_AIRPORTS = Object.keys(BusiestAirportData) as Array<keyof typeof BusiestAirportData>
const UPDATE_INTERVAL_MS = 30 * 60 * 1000 // 30 minutes
const MAX_AIRPORTS_TO_UPDATE = 34
const DATA_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days
const LAST_UPDATE_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days
const STATIC_INFO_TTL_SECONDS = 60 * 60 * 24 * 365 // 365 days for static info
const BASE_DELAY_MS = 1000 // Base delay between airport processing
const MAX_RETRIES = 3 // Maximum number of retries for each airport

// Helper function for exponential backoff
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Helper function to validate static airport info
const isValidStaticInfo = (data: any): boolean => {
  return data && 
    typeof data === 'object' &&
    data.code_icao &&
    data.timezone &&
    data.base_offset !== undefined &&
    data.dst_observes !== undefined &&
    data.flag
}

// Helper function to validate flight data
const isValidFlightData = (data: any): boolean => {
  return data && 
    typeof data === 'object' &&
    Array.isArray(data.arrivals) &&
    Array.isArray(data.departures) &&
    data.metadata &&
    data.metadata.lastUpdated
}

export const dynamic = 'force-dynamic' // Avoid ISR caching

export async function GET() {
  const now = Date.now()
  const results: Record<string, any> = {}

  try {
    // Get last update times and existing data from Redis for all airports
    const airportStatuses = await Promise.all(
      TARGET_AIRPORTS.map(async (code) => {
        const [lastUpdate, staticInfo, flightData] = await Promise.all([
          getWithType<number>(`airport:${code}:lastUpdate`),
          getWithType<any>(`airport:${code}:static`),
          getWithType<any>(`airport:${code}:data`)
        ])

        return {
          code,
          lastUpdate: lastUpdate || 0,
          hasValidStaticInfo: staticInfo ? isValidStaticInfo(staticInfo) : false,
          hasValidFlightData: flightData ? isValidFlightData(flightData) : false,
          staticInfo,
          flightData
        }
      })
    )

    // Filter and sort airports by staleness and data validity
    const staleAirports = airportStatuses
      .filter(({ lastUpdate, hasValidStaticInfo, hasValidFlightData }) => 
        !hasValidStaticInfo || 
        !hasValidFlightData || 
        now - lastUpdate > UPDATE_INTERVAL_MS
      )
      .sort((a, b) => a.lastUpdate - b.lastUpdate)
      .slice(0, MAX_AIRPORTS_TO_UPDATE)

    // If no stale airports, return early
    if (staleAirports.length === 0) {
      console.log('[CRON] All airports are fresh and valid, skipping update')
      return NextResponse.json({ message: 'All airports are fresh and valid, no updates needed' })
    }

    // Process selected airports with rate limiting
    for (const { code, hasValidStaticInfo, staticInfo } of staleAirports) {
      console.log(`[CRON] Processing ${code}`)
      
      let retryCount = 0
      let success = false

      while (retryCount < MAX_RETRIES && !success) {
        try {
          // Add exponential backoff delay between retries
          if (retryCount > 0) {
            const delayMs = BASE_DELAY_MS * Math.pow(2, retryCount)
            console.log(`[CRON] Rate limit hit for ${code}, retrying after ${delayMs}ms (attempt ${retryCount + 1}/${MAX_RETRIES})`)
            await delay(delayMs)
          }
          
          // Only fetch static info if it's missing or invalid
          if (!hasValidStaticInfo) {
            try {
              // Fetch and store static airport info
              const newStaticInfo = await getAirportDetails(code)
              // Add timezone offset and country flag to static info
              const timezone = newStaticInfo.timezone || 'UTC'
              const tzInfo = getTimezoneInfo(timezone)
              const flag = getCountryFlag(newStaticInfo.code_icao || '')
              const enhancedStaticInfo = {
                ...newStaticInfo,
                timezone,
                base_offset: tzInfo.base_offset,
                dst_observes: tzInfo.dst_observes,
                flag,
                lastUpdated: now
              }

              if (!isValidStaticInfo(enhancedStaticInfo)) {
                throw new Error('Invalid static info structure')
              }

              await setWithTTL(`airport:${code}:static`, JSON.stringify(enhancedStaticInfo), STATIC_INFO_TTL_SECONDS)
              console.log(`[CRON] Stored static info for ${code}`)
            } catch (error) {
              console.warn(`[CRON] Failed to fetch or validate static info for ${code}:`, error)
              retryCount++
              continue
            }
          }

          // Fetch and process flight data
          const [errored, data] = await getAirportFlights(code)

          if (errored || !data) {
            console.warn(`[CRON] Error or no data for ${code}`)
            retryCount++
            continue
          }

          // Transform data using the new transformation logic
          const transformedData = transformAirportData(data)
          if (!transformedData) {
            console.warn(`[CRON] Failed to transform data for ${code}`)
            retryCount++
            continue
          }

          // Store transformed data with metadata
          const enhancedData = {
            ...transformedData,
            metadata: {
              lastUpdated: now,
              timezone: BusiestAirportData[code].timezone,
              base_offset: getTimezoneInfo(BusiestAirportData[code].timezone).base_offset,
              dst_observes: getTimezoneInfo(BusiestAirportData[code].timezone).dst_observes
            }
          }

          // Update Redis with new data and timestamp using TTL
          const dataKey: RedisKey = `airport:${code}:data`
          const lastUpdateKey: RedisKey = `airport:${code}:lastUpdate`
          
          await setWithTTL(dataKey, enhancedData, DATA_TTL_SECONDS)
          await setWithTTL(lastUpdateKey, now, LAST_UPDATE_TTL_SECONDS)
          
          results[code] = enhancedData
          success = true
          
          // Add delay between processing different airports
          if (retryCount === 0) {
            await delay(BASE_DELAY_MS)
          }
        } catch (error) {
          retryCount++
          if (retryCount === MAX_RETRIES) {
            console.error(`[CRON] Failed to process ${code} after ${MAX_RETRIES} attempts:`, error)
          } else {
            console.warn(`[CRON] Error processing ${code}, will retry:`, error)
          }
        }
      }
    }

    return NextResponse.json(results)
  } catch (error) {
    console.error('[CRON] Error processing airports:', error)
    return NextResponse.json(
      { error: 'Failed to process airports' },
      { status: 500 }
    )
  }
}
