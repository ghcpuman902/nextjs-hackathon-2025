import { redis } from '@/lib/redis'

function formatDate(timestamp: number) {
    //output xh ago/in xh style
    const now = Date.now()
    const diff = now - timestamp
    const diffInSeconds = Math.floor(diff / 1000)
    const diffInMinutes = Math.floor(diff / 60000)
    const diffInHours = Math.floor(diff / 3600000)
    const diffInDays = Math.floor(diff / 86400000)

    const prefix = diffInSeconds < 0 ? 'in ' : ''
    const suffix = diffInSeconds < 0 ? '' : ' ago'
    
    if (diffInSeconds < 60) {
        return `${prefix}${diffInSeconds}s${suffix}`
    } else if (diffInMinutes < 60) {
        return `${prefix}${diffInMinutes}m${suffix}`
    } else if (diffInHours < 24) {
        return `${prefix}${diffInHours}h${suffix}`
    } else if (diffInDays < 30) {
        return `${prefix}${diffInDays}d${suffix}`
    } else {
        return `${prefix}${diffInDays}d${suffix}`
    }
}

interface AirportData {
    airport: string
    lastUpdate: number
    data: any
    static: any
}

export default async function RedisViewer() {
    // Get all airport keys
    const airportKeys = await redis.keys('airport:*:lastUpdate')

    // Get data for each airport
    const airportData = await Promise.all(
        airportKeys.map(async (key) => {
            const code = key.split(':')[1]
            const lastUpdate = await redis.get(key)
            const data = await redis.get(`airport:${code}:data`)
            const staticInfo = await redis.get(`airport:${code}:static`)

            return {
                airport: code,
                lastUpdate: lastUpdate as number,
                data,
                static: staticInfo
            }
        })
    )

    // Sort by last update time (newest first)
    const sortedData = airportData.sort((a, b) => b.lastUpdate - a.lastUpdate)

    return (
        <div className="space-y-4 p-4">
            <h1 className="text-2xl font-bold">Redis Viewer {sortedData.length}/36</h1>
            {sortedData.map((airport) => (
                <div key={airport.airport} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-xl font-bold">{airport.airport}</h2>
                        <span className="text-sm text-muted-foreground">
                            Last updated: {formatDate(airport.lastUpdate)}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="font-semibold mb-2">Flight Data</h3>
                            <div className="bg-muted p-2 rounded-md overflow-auto max-h-[10lh]">
                                <pre className="text-sm">
                                    {JSON.stringify(airport.data, null, 2)}
                                </pre>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold mb-2">Static Info</h3>
                            <div className="bg-muted p-2 rounded-md overflow-auto max-h-[10lh]">
                                <pre className="text-sm">
                                    {JSON.stringify(airport.static, null, 2)}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
