'use client'

import { useState, useEffect } from 'react'
import type { CompactFlightData } from '@/app/lib/flight-data-transform'
import { getFlightData } from '../lib/client-flight-cache'
import { PlaneTakeoff, CircleCheck, CircleX, Clock } from 'lucide-react'

// Helper function to format time in local timezone
const formatLocalTime = (dateStr: string | undefined, timezone: string) => {
  if (!dateStr) {
    console.debug('Time is N/A: dateStr is undefined or null', { dateStr, timezone })
    return 'N/A'
  }
  try {
    const date = new Date(dateStr)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
      hour12: false
    })
  } catch (error) {
    console.debug('Time is N/A: Error formatting time', { error, dateStr, timezone })
    return 'N/A'
  }
}

export default function AirportFlightInfo({ icaoCode, className }: { icaoCode: string | null, className?: string }) {
  const [flightData, setFlightData] = useState<{
    error: boolean;
    arrivals: CompactFlightData[] | null;
    departures: CompactFlightData[] | null;
    scheduled_arrivals: CompactFlightData[] | null;
    scheduled_departures: CompactFlightData[] | null;
    timestamp: number;
    noData?: boolean;
    isExternal?: boolean;
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!icaoCode) return

    const fetchData = async () => {
      // Only set loading if we have no data
      if (!flightData) {
        setIsLoading(true)
      }

      try {
        // Get flight data from cache or fetch if not available
        const [error, data, timestamp] = await getFlightData(icaoCode)

        // Get all flight groups
        const airportData = data?.[`airport:${icaoCode}:data`]

        if (!error && airportData) {
          setFlightData({ 
            error, 
            arrivals: airportData.arrivals || null,
            departures: airportData.departures || null,
            scheduled_arrivals: airportData.scheduled_arrivals || null,
            scheduled_departures: airportData.scheduled_departures || null,
            timestamp,
            isExternal: true // Mark as external airport
          })
        } else {
          setFlightData({ 
            error: true, 
            arrivals: null,
            departures: null,
            scheduled_arrivals: null,
            scheduled_departures: null,
            timestamp,
            isExternal: true,
            noData: true
          })
        }
      } catch (error) {
        console.error('Error fetching flight data:', error)
        setFlightData({ 
          error: true, 
          arrivals: null,
          departures: null,
          scheduled_arrivals: null,
          scheduled_departures: null,
          timestamp: Date.now(),
          isExternal: true,
          noData: true
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [icaoCode]) // Remove flightData from dependencies to prevent infinite loop

  if (!icaoCode) {
    return (
      <div className={`${className}`}>
        <p className="text-center text-muted-foreground">Select an airport to view flight information</p>
      </div>
    )
  }

  // Show loading state for external airports
  if (isLoading) {
    return (
      <div className={`${className}`}>
        <div className="overflow-x-auto border border-foreground">
          <div className="flex flex-col max-h-[300px]">
            <div className="flex justify-between px-4 py-3 text-xs font-medium uppercase tracking-wider">
              <span>Flight</span>
              <span>Origin/Destination</span>
              <span>Time</span>
              <span>Status</span>
            </div>
            <div className="divide-y divide-muted">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex justify-between px-6 py-4 whitespace-nowrap">
                  <span className="h-4 w-16 bg-gray-200 animate-pulse rounded"></span>
                  <span className="h-4 w-24 bg-gray-200 animate-pulse rounded"></span>
                  <span className="h-4 w-16 bg-gray-200 animate-pulse rounded"></span>
                  <span className="h-4 w-20 bg-gray-200 animate-pulse rounded"></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!flightData) {
    return null
  }

  // Show message for external airports with no data
  if (flightData.isExternal && flightData.noData) {
    return (
      <div className={`${className}`}>
        <div className="p-4 text-center">
          <p className="text-muted-foreground">Flight data not available for this airport</p>
          <p className="text-sm text-muted-foreground mt-2">We only track flight data for major airports</p>
        </div>
      </div>
    )
  }

  const { arrivals, departures, scheduled_arrivals, scheduled_departures, timestamp } = flightData

  const renderFlightGroup = (flights: CompactFlightData[] | null, title: string) => {
    if (!flights || flights.length === 0) return null

    return (
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="overflow-x-auto border border-foreground overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
          <div className="flex justify-between px-4 py-3 text-xs font-medium uppercase tracking-wider">
            <span>Flight</span>
            <span>Origin/Dest</span>
            <span>Time</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-muted">
            {flights.map((flight) => (
              <div key={flight.id} className="flex justify-between px-4 py-4 whitespace-nowrap">
                <span>{flight.icao}</span>
                <span className="flex items-center gap-1">
                  {flight.origin.icao === icaoCode ? (
                    <>
                      <span>to {flight.dest.iata}</span>
                    </>
                  ) : (
                    <>
                      <span>from {flight.origin.iata}</span>
                    </>
                  )}
                </span>
                <span>
                  {flight.scheduled && flight.rel?.out ? (
                    formatLocalTime(
                      new Date(new Date(flight.scheduled).getTime() + (flight.rel.out * 1000)).toISOString(),
                      flight.origin.icao === icaoCode ? flight.origin.timezone : flight.dest.timezone
                    )
                  ) : 'N/A'}
                </span>
                <span className="flex items-center gap-1">
                  {flight.status.prim === 'Arrived' && <CircleCheck className="w-4 h-4 text-green-500" />}
                  {flight.status.prim === 'Landed' && <CircleCheck className="w-4 h-4 text-green-500" />}
                  {flight.status.prim === 'On The Way' && <PlaneTakeoff className="w-4 h-4 text-blue-500" />}
                  {flight.status.prim === 'Scheduled' && <Clock className="w-4 h-4 text-yellow-500" />}
                  {flight.status.prim === 'Unknown' && <CircleX className="w-4 h-4 text-red-500" />}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${className}`}>
      {renderFlightGroup(arrivals, 'Arrivals')}
      {renderFlightGroup(departures, 'Departures')}
      {renderFlightGroup(scheduled_arrivals, 'Scheduled Arrivals')}
      {renderFlightGroup(scheduled_departures, 'Scheduled Departures')}

      <div className="mt-4 text-xs text-muted-foreground text-right">
        Last updated: {new Date(timestamp).toLocaleString()}
      </div>
    </div>
  )
} 