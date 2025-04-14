import type { FlightData } from '@/app/actions/airport-data'
import { getCountryFlag } from './airport-utils'

// Utility type for compacted flight data
export type CompactFlightData = {
  id: string
  icao: string
  iata: string
  op_icao: string
  op_iata: string
  reg: string
  inbound?: string
  origin: {
    icao: string
    iata: string
    gate?: string
    term?: string
    timezone: string
    base_offset: number
    dst_observes: boolean
    flag: string
  }
  dest: {
    icao: string
    iata: string
    gate?: string
    term?: string
    bag?: string
    timezone: string
    base_offset: number
    dst_observes: boolean
    flag: string
  }
  status: {
    prim: 'Scheduled' | 'Arrived' | 'Landed' | 'On The Way' | 'Unknown'
    sec?: string
  }
  type: string
  acft: string
  codeshares?: {
    icao: string[]
    iata: string[]
  }
  prog?: number
  route?: string
  delay?: {
    out?: number
    in?: number
  }
  scheduled?: string
  rel?: {
    out?: number
    off?: number
    on?: number
    in?: number
  }
  abn: boolean
  timezone_diff: number
}

// Type for airport reference data
export type AirportReference = {
  icao: string
  iata: string
  name: string
  city: string
  url: string
  tz: string
  base_offset: number
  dst_observes: boolean
  flag: string
}

// Cache for timezone offsets
const timezoneOffsetCache = new Map<string, { base_offset: number, dst_observes: boolean }>()

export function getTimezoneInfo(timezone: string): { base_offset: number, dst_observes: boolean } {
    // Check cache first
    if (timezoneOffsetCache.has(timezone)) {
        return timezoneOffsetCache.get(timezone)!
    }

    try {
        const date = new Date()
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            timeZoneName: 'shortOffset'
        })
        const parts = formatter.formatToParts(date)
        const offset = parts.find(part => part.type === 'timeZoneName')?.value
        if (!offset) return { base_offset: 0, dst_observes: false }

        // Extract the GMT offset as an integer
        const match = offset.match(/GMT([+-]\d+)/)
        if (!match) return { base_offset: 0, dst_observes: false }

        const base_offset = parseInt(match[1])
        
        // Check if this timezone observes DST by comparing summer and winter offsets
        const summerDate = new Date(date.getFullYear(), 6, 1) // July 1st
        const winterDate = new Date(date.getFullYear(), 0, 1) // January 1st
        
        const summerFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            timeZoneName: 'shortOffset'
        })
        const winterFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            timeZoneName: 'shortOffset'
        })
        
        const summerOffset = summerFormatter.formatToParts(summerDate).find(part => part.type === 'timeZoneName')?.value
        const winterOffset = winterFormatter.formatToParts(winterDate).find(part => part.type === 'timeZoneName')?.value
        
        const dst_observes = summerOffset !== winterOffset

        const result = { base_offset, dst_observes }
        timezoneOffsetCache.set(timezone, result)
        return result
    } catch {
        timezoneOffsetCache.set(timezone, { base_offset: 0, dst_observes: false })
        return { base_offset: 0, dst_observes: false }
    }
}

// Utility function to remove null/undefined/empty values
export function compact<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)
    ).map(([k, v]) => [k, v === null ? undefined : v])
  ) as Partial<T>
}

// Utility function to get relative time in minutes
function getRelativeTime(baseTime: number, timeStr: string | null): number | undefined {
  if (!timeStr) return undefined
  return Math.round((new Date(timeStr).getTime() - baseTime) / 60000)
}

// Utility function to get delay in seconds
function getDelaySeconds(scheduled: string | null, estimated: string | null, actual: string | null): number | undefined {
  const time = actual || estimated || scheduled
  if (!time || !scheduled) return undefined
  return Math.round((new Date(time).getTime() - new Date(scheduled).getTime()) / 1000)
}

// Main transformation function
export function transformFlightData(flight: FlightData): { 
  flight: CompactFlightData | null,
  airports: Record<string, AirportReference>
} {
  // Skip flights with missing required data
  if (!flight.ident || 
      !flight.origin?.code_icao || 
      !flight.destination?.code_icao || 
      (!flight.actual_off && !flight.actual_on) ||
      flight.status === "result unknown") {
    return { flight: null, airports: {} }
  }

  // Get base time for relative calculations
  const baseTimeStr = flight.scheduled_on
  if (!baseTimeStr) return { flight: null, airports: {} }
  const baseTime = new Date(baseTimeStr).getTime()

  // Calculate relative times
  const relative = {
    out: getRelativeTime(baseTime, flight.actual_out || flight.estimated_out || flight.scheduled_out),
    off: getRelativeTime(baseTime, flight.actual_off || flight.estimated_off || flight.scheduled_off),
    on: getRelativeTime(baseTime, flight.actual_on || flight.estimated_on || flight.scheduled_on),
    in: getRelativeTime(baseTime, flight.actual_in || flight.estimated_in || flight.scheduled_in)
  }

  // Calculate delays
  const delay = {
    out: getDelaySeconds(flight.scheduled_out, flight.estimated_out, flight.actual_out),
    in: getDelaySeconds(flight.scheduled_in, flight.estimated_in, flight.actual_in)
  }

  // Get timezone information for origin and destination
  const originTimezone = flight.origin?.timezone || 'UTC'
  const destTimezone = flight.destination?.timezone || 'UTC'
  const originTzInfo = getTimezoneInfo(originTimezone)
  const destTzInfo = getTimezoneInfo(destTimezone)

  // Get country flags
  const originFlag = getCountryFlag(flight.origin?.code_icao || '')
  const destFlag = getCountryFlag(flight.destination?.code_icao || '')

  // Calculate timezone differences
  const getTimezoneDiff = (timezone1: string, timezone2: string): number => {
    const date = new Date()
    const t1 = new Date(date.toLocaleString('en-US', { timeZone: timezone1 }))
    const t2 = new Date(date.toLocaleString('en-US', { timeZone: timezone2 }))
    return (t1.getTime() - t2.getTime()) / (1000 * 60 * 60)
  }
  const timezoneDiff = getTimezoneDiff(destTimezone, originTimezone)

  // Parse status into primary and secondary parts
  const parseStatus = (status: string) => {
    const primaryStatuses = ['Scheduled', 'Arrived', 'Landed', 'On The Way']
    const [primary, ...secondary] = status.split(' / ')
    return {
      primary: primaryStatuses.includes(primary) ? primary as any : 'Unknown',
      secondary: secondary.join(' / ') || undefined
    }
  }

  // Create compact flight data
  const compactFlight: CompactFlightData = {
    id: flight.fa_flight_id || flight.ident,
    icao: flight.ident_icao || flight.ident,
    iata: flight.ident_iata || flight.ident,
    op_icao: flight.operator_icao || '',
    op_iata: flight.operator_iata || '',
    reg: flight.registration || '',
    inbound: flight.inbound_fa_flight_id || undefined,
    origin: {
      icao: flight.origin.code_icao,
      iata: flight.origin.code_iata || flight.origin.code_icao,
      gate: flight.gate_origin || undefined,
      term: flight.terminal_origin || undefined,
      timezone: originTimezone,
      base_offset: originTzInfo.base_offset,
      dst_observes: originTzInfo.dst_observes,
      flag: originFlag
    },
    dest: {
      icao: flight.destination.code_icao,
      iata: flight.destination.code_iata || flight.destination.code_icao,
      gate: flight.gate_destination || undefined,
      term: flight.terminal_destination || undefined,
      bag: flight.baggage_claim || undefined,
      timezone: destTimezone,
      base_offset: destTzInfo.base_offset,
      dst_observes: destTzInfo.dst_observes,
      flag: destFlag
    },
    status: {
      prim: parseStatus(flight.status || 'Unknown').primary,
      sec: parseStatus(flight.status || 'Unknown').secondary
    },
    type: flight.type || '',
    acft: flight.aircraft_type || '',
    codeshares: flight.codeshares?.length || flight.codeshares_iata?.length ? {
      icao: flight.codeshares || [],
      iata: flight.codeshares_iata || []
    } : undefined,
    prog: flight.progress_percent || undefined,
    route: flight.route || undefined,
    delay: delay.out || delay.in ? compact(delay) : undefined,
    scheduled: flight.scheduled_on || undefined,
    rel: relative.out || relative.off || relative.on || relative.in ? compact(relative) : undefined,
    abn: Boolean(flight.cancelled || flight.diverted || flight.blocked || flight.position_only),
    timezone_diff: timezoneDiff
  }

  // Create airport references
  const airports: Record<string, AirportReference> = {}
  if (flight.origin) {
    airports[flight.origin.code_icao] = {
      icao: flight.origin.code_icao,
      iata: flight.origin.code_iata || flight.origin.code_icao,
      name: flight.origin.name || '',
      city: flight.origin.city || '',
      url: flight.origin.airport_info_url || '',
      tz: originTimezone,
      base_offset: originTzInfo.base_offset,
      dst_observes: originTzInfo.dst_observes,
      flag: originFlag
    }
  }
  if (flight.destination) {
    airports[flight.destination.code_icao] = {
      icao: flight.destination.code_icao,
      iata: flight.destination.code_iata || flight.destination.code_icao,
      name: flight.destination.name || '',
      city: flight.destination.city || '',
      url: flight.destination.airport_info_url || '',
      tz: destTimezone,
      base_offset: destTzInfo.base_offset,
      dst_observes: destTzInfo.dst_observes,
      flag: destFlag
    }
  }

  return { flight: compactFlight, airports }
}

// Function to transform airport data
export function transformAirportData(data: any) {
  if (!data) return null

  // Transform all flights
  const transformFlights = (flights: any[]) => 
    flights.map(flight => {
      const result = transformFlightData(flight)
      return result.flight
    }).filter(Boolean)

  return {
    arrivals: transformFlights(data.arrivals),
    departures: transformFlights(data.departures),
    scheduled_arrivals: transformFlights(data.scheduled_arrivals),
    scheduled_departures: transformFlights(data.scheduled_departures),
    links: data.links,
    num_pages: data.num_pages
  }
} 