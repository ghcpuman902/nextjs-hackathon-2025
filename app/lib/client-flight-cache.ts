import type { CompactFlightData } from './flight-data-transform'
import { fetchAirportFlights } from './flight-client'

// Cache for flight data
export const flightDataCache = new Map<string, Promise<[boolean, any | null, number]>>()

// Prefetch function to load flight data without awaiting
export const prefetchFlightData = (icaoCode: string) => {
  if (!flightDataCache.has(icaoCode)) {
    flightDataCache.set(icaoCode, fetchAirportFlights(icaoCode))
  }
}

// Helper function to get flight data from cache or fetch if not available
export const getFlightData = async (icaoCode: string) => {
  if (flightDataCache.has(icaoCode)) {
    return flightDataCache.get(icaoCode)!
  }
  const promise = fetchAirportFlights(icaoCode)
  flightDataCache.set(icaoCode, promise)
  return promise
}

// Helper function to clear the cache
export const clearFlightDataCache = () => {
  flightDataCache.clear()
} 