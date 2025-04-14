'use client'

import { useState, useEffect, useRef } from 'react'
import { Search } from 'lucide-react'
import { Airport } from './types'
import { Input } from '@/components/ui/input'
import { prefetchFlightData } from '../lib/client-flight-cache'
import { getAirportDetails } from '@/app/actions/airport-data'

// Helper function to detect if a string is a valid airport code
const isAirportCode = (str: string): boolean => {
  // IATA codes are 3 letters
  const isIATA = /^[A-Z]{3}$/i.test(str)
  // ICAO codes are 4 letters
  const isICAO = /^[A-Z]{4}$/i.test(str)
  return isIATA || isICAO
}

// Helper function to convert IATA to ICAO code
const iataToIcao = (iata: string): string => {
  // For US airports, add 'K' prefix
  if (iata.length === 3) {
    return `K${iata}`
  }
  return iata
}

interface AirportDetailsProps {
  airports: Airport[]
  selectedAirport: Airport | null
  onAirportSelect: (airport: Airport) => void
  className?: string
}

export default function AirportDetails({ 
  airports, 
  selectedAirport, 
  onAirportSelect,
  className
}: AirportDetailsProps) {
  const [searchQuery, setSearchQuery] = useState(selectedAirport?.iata_code || '')
  const [isAutoCycling, setIsAutoCycling] = useState(true)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const [searchResults, setSearchResults] = useState<Airport[]>([])

  // Auto-cycling logic
  useEffect(() => {
    if (isAutoCycling && airports.length > 0) {
      intervalRef.current = setInterval(() => {
        const currentIndex = selectedAirport 
          ? airports.findIndex(airport => airport.icao_code === selectedAirport.icao_code)
          : -1
        const nextIndex = (currentIndex + 1) % airports.length
        const nextAirport = airports[nextIndex]
        
        // Prefetch flight data for the next airport
        prefetchFlightData(nextAirport.icao_code)
        
        onAirportSelect(nextAirport)
        setSearchQuery(nextAirport.iata_code)
      }, 15000) // Cycle every 15 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [airports, isAutoCycling, selectedAirport, onAirportSelect])

  // Handle manual airport selection (from map or search results)
  const handleAirportSelect = (airport: Airport) => {
    // Prefetch flight data for the selected airport
    prefetchFlightData(airport.icao_code)
    onAirportSelect(airport)
    setIsAutoCycling(false) // Stop auto-cycling when user selects manually
  }

  // Handle search query input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.trim()
    setSearchQuery(query)
    
    if (query === '') {
      setSearchResults([])
      return
    }

    // Check if the query is an airport code
    if (isAirportCode(query)) {
      const code = query.toUpperCase()
      const filtered = airports.filter(airport => 
        airport.iata_code === code || 
        airport.icao_code === code
      )
      setSearchResults(filtered)
      return
    }

    // If not an airport code, search by name, city, or IATA code
    const filtered = airports.filter(airport => 
      airport.name.toLowerCase().includes(query.toLowerCase()) ||
      airport.city.toLowerCase().includes(query.toLowerCase()) ||
      airport.iata_code.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5) // Limit to 5 results for dropdown
    
    setSearchResults(filtered)
  }

  // Handle search form submission
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const query = searchQuery.trim()
    
    // If the query is an airport code, try to find an exact match
    if (isAirportCode(query)) {
      const code = query.toUpperCase()
      const exactMatch = airports.find(airport => 
        airport.iata_code === code || 
        airport.icao_code === code
      )

      if (exactMatch) {
        handleAirportSelect(exactMatch)
        setSearchQuery('')
        setSearchResults([])
        return
      }

      // If no match found in our list, try to fetch from external API
      try {
        // Convert IATA to ICAO if needed
        const icaoCode = code.length === 3 ? iataToIcao(code) : code
        const externalAirport = await getAirportDetails(icaoCode)
        
        if (externalAirport) {
          // Create an Airport object from the external data
          const newAirport: Airport = {
            icao_code: externalAirport.code_icao || icaoCode,
            iata_code: externalAirport.code_iata || code,
            name: externalAirport.name,
            city: externalAirport.city,
            country_code: externalAirport.country_code,
            lat: externalAirport.latitude,
            lon: externalAirport.longitude,
            delay_status: {
              category: 'Normal',
              color: 'green',
              delay_secs: 0
            }
          }
          
          handleAirportSelect(newAirport)
          setSearchQuery('')
          setSearchResults([])
          return
        }
      } catch (error) {
        console.error('Error fetching external airport:', error)
        // Continue to show search results if available
      }
    }
    
    // Otherwise, select the first result if available
    if (searchResults.length > 0) {
      handleAirportSelect(searchResults[0])
      setSearchQuery('')
      setSearchResults([])
    }
  }

  return (
    <div className={`p-4 w-full flex flex-col ${className}`}>
      
      {/* Search Bar */}
      <div className="relative mb-6">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search for airports..."
            className="w-full pl-10 pr-4 py-2 font-mono rounded-none border border-foreground bg-background"
            aria-label="Search for airports"
          />
          <button 
            type="submit" 
            className="absolute left-3 top-1/2 transform -translate-y-1/2"
            aria-label="Search"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
          </button>
        </form>
        
        {/* Search Results Dropdown - Mock UI */}
        {searchResults.length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">
            <ul className="py-1">
              {searchResults.map(airport => (
                <li 
                  key={airport.icao_code}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => {
                    handleAirportSelect(airport)
                    setSearchQuery('')
                    setSearchResults([])
                  }}
                >
                  <div className="flex items-center">
                    <span className="font-medium">{airport.name}</span>
                    <span className="ml-2 text-sm text-gray-500">({airport.iata_code})</span>
                  </div>
                  <p className="text-sm text-gray-500">{airport.city}, {airport.country_code}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Selected Airport Details */}
      {selectedAirport ? (
        <div className="space-y-4">
          <div className="flex item-start">
            {/* <div className={`w-3 h-3 rounded-full bg-${selectedAirport.delay_status.color}-500`} /> */}
            <h3 className="text-6xl font-bold font-mono">{selectedAirport.iata_code}</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="space-y-1 col-span-2">
              <p>{selectedAirport.name}, {selectedAirport.city}, {selectedAirport.country_code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">ICAO Code</p>
              <p>{selectedAirport.icao_code}</p>
            </div>
            <div className="space-y-1 col-span-2">
              <p className="text-muted-foreground">Status</p>
              <div className="flex items-center gap-2">
                <p>{selectedAirport.delay_status.category}</p>
                {selectedAirport.delay_status.delay_secs > 0 && (
                  <p className="text-muted-foreground">
                    ({Math.floor(selectedAirport.delay_status.delay_secs / 60)} min delay)
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-muted-foreground">No airport selected</p>
      )}
    </div>
  )
} 