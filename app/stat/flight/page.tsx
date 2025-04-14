import flightData from '@/lib/mock-data-flight.json'
import type { Flight } from '@/lib/types'

import busiestAirportData from '@/app/busiest-airport/busiest-airports.json'

type TimeKeys =
  | "scheduled_out"
  | "actual_out"
  | "scheduled_off"
  | "actual_off"
  | "scheduled_on"
  | "actual_on"
  | "scheduled_in"
  | "actual_in";

type RelativeFlightTimes = Record<TimeKeys, number | null>;

type TransformedFlightData = Flight & {
  relative_flight_times: RelativeFlightTimes
}

// ——— Utility: Compute relative times per flight ———
function getRelativeFlightTimes(flight: Record<string, any>): TransformedFlightData {
  const timeKeys: TimeKeys[] = [
    "scheduled_out", "actual_out", "scheduled_off", "actual_off",
    "scheduled_on", "actual_on", "scheduled_in", "actual_in"
  ];

  const baseTimeStr = flight.scheduled_on;
  if (!baseTimeStr) throw new Error("Missing scheduled_on time for reference.");
  const baseTime = new Date(baseTimeStr).getTime();

  const toRelativeMinutes = (timeStr: string | null): number | null =>
    timeStr ? Math.round((new Date(timeStr).getTime() - baseTime) / 60000) : null;

  const combined = { ...flight } as TransformedFlightData;
  combined.relative_flight_times = {} as RelativeFlightTimes;

  for (const key of timeKeys) {
    combined.relative_flight_times[key] = toRelativeMinutes(flight[key] ?? null);
  }

  return combined;
}

// ——— Utility: Stats across flights ———
function computeDelayStats(flights: TransformedFlightData[]) {
  const delays = flights
    .filter(f => f.actual_in && f.scheduled_in)
    .map(f => Math.round((new Date(f.actual_in ?? '').getTime() - new Date(f.scheduled_in ?? '').getTime()) / 60000));

  const avg = delays.reduce((a, b) => a + b, 0) / delays.length;
  const sorted = [...delays].sort((a, b) => a - b);
  const median = sorted[Math.floor(delays.length / 2)];
  const majorDelays = delays.filter(d => d > 20).length;
  const earlyArrivals = delays.filter(d => d < 0).length;

  let summary = "";
  if (majorDelays / delays.length > 0.5) {
    summary = "This route is often delayed, with over half of flights arriving more than 20 minutes late.";
  } else if (earlyArrivals / delays.length > 0.5) {
    summary = "Most flights arrive early or on time on this route.";
  } else if (avg > 0) {
    summary = `Flights tend to be delayed by about ${Math.round(avg)} minutes on average.`;
  } else {
    summary = "Delays are generally minor or uncommon.";
  }

  return {
    count: delays.length,
    avg,
    median,
    majorDelays,
    summary,
  };
}

// ——— Main Component ———
export default function FlightPage() {
  const transformedFlights = flightData.flights.map(getRelativeFlightTimes);
  const stats = computeDelayStats(transformedFlights);

  return (
    <div>
        <h1>Busiest Airport: {Object.keys(busiestAirportData).length}</h1>
      <h1 className="text-2xl font-bold mb-4">Flight Overview</h1>

      <div className="mb-6 p-4 bg-blue-50 border border-blue-300 rounded-md">
        <h2 className="text-lg font-semibold">Delay Statistics</h2>
        <p>{stats.summary}</p>
        <ul className="text-sm mt-2">
          <li>✈ Total flights analysed: {stats.count}</li>
          <li>⏱ Average gate delay: {Math.round(stats.avg)} min</li>
          <li>📊 Median gate delay: {stats.median} min</li>
          <li>🚨 Major delays (&gt;20 min): {stats.majorDelays}</li>
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {transformedFlights.map(flight => (
          <div key={flight.fa_flight_id} className="border border-gray-300 rounded-md p-4">
            <h2 className="font-semibold">{flight.ident_icao} | {flight.status}</h2>
            <p>Sch Gate Backoff: {flight.relative_flight_times.scheduled_out}</p>
            <p>Act Gate Backoff: {flight.relative_flight_times.actual_out}</p>
            <p>Sch Off: {flight.relative_flight_times.scheduled_off}</p>
            <p>Act Off: {flight.relative_flight_times.actual_off}</p>
            <p>Sch On: {flight.relative_flight_times.scheduled_on}</p>
            <p>Act On: {flight.relative_flight_times.actual_on}</p>
            <p>Sch In: {flight.relative_flight_times.scheduled_in}</p>
            <p>Act In: {flight.relative_flight_times.actual_in}</p>
          </div>
        ))}
      </div>
    </div>
  );
}