# ✈️ Flight Delay Insight — Next.js Hackathon 2025

A lightweight, performance-first web app that helps users make smarter flight booking decisions by showing **historical flight delay patterns** and **route statistics**.  

Not a live tracker — this is about what usually happens, not where the plane is *now*.

---

## 🧠 Why This Exists

Most tools only help after you've booked a flight.  
We want to help **before** you book, by showing:
- Which routes or airlines are frequently delayed
- How severe those delays usually are
- Whether there are better alternatives

---

## 🔥 Key Features

- Flight/route/airport lookup with summarised delay stats  
- Clean UI showing "delay risk" levels  
- Treemap/heatmap-style dashboard view for visual insight  
- Streaming data & low round-trips using Next.js 15 features  
- Open-source and deployable on Vercel  

---

## 🗺️ App Overview

This app provides a map-based flight and airport information interface with a powerful search field. Users can input either a **flight number** or an **airport code** (ICAO or IATA formats), and the app responds with detailed insights accordingly.

### ✈️ Flight Search

When users search for a **flight number**:
- The app retrieves the **flight history** of the aircraft tied to that number.
- It **determines the full route** of the flight (departure and arrival airports).
- This route is then **displayed on the map** as a line between the two airports.
- Instead of using a table-based view, a **new UI component** (already implemented but pending integration) presents the flight's history.
- Aggregated statistics are computed, such as:
  - **Average delay time**
  - **Average gate-to-takeoff time**
  - **Pushback durations**, etc.

### 🛬 Airport Search

When users search for an **airport code**:
- The app retrieves all relevant flight data, including:
  - **Arrivals**
  - **Departures**
  - **Scheduled arrivals**
  - **Scheduled departures**
- Each connected **route** is plotted onto the map.
- Routes are annotated with their **predicted delay status** (e.g. delayed vs. on time).
- A **route** is defined as a (uni/bi)directional edge between the target airport and any other connected airport in the dataset.
- Each route carries **average statistics**, calculated by:
  - Collecting **all flights** associated with that route (inbound and outbound).
  - Computing the **average delay factor** across these flights.
- The app also displays **airport-specific statistics** for the selected airport.

### 🧠 Data Aggregation Logic

- Routes are derived by grouping flights between airports.
- Delay factors are computed **per flight**, then averaged **per route**.
- Directionality of routes is preserved when applicable.
- Statistics collected per route include:
  - Average delay factor
  - Number of flights
  - Delay trends over time (optional/future)

### 🚧 Work in Progress

- Integration of the new **non-table flight UI** is pending.
- Further enhancements are planned for delay analytics and display formats.

---

## 🛠 Tech Stack

- **Next.js 15 (App Router + Server Actions)**  
- **Tailwind CSS v4**  
- **Upstash** for rate-limiting and async coordination  
- **FlightAware AeroAPI** as primary data source  

---

## 🗺️ Map Data

- World map outlines from [Natural Earth Data](https://www.naturalearthdata.com/downloads/110m-physical-vectors/)
- Converted to Mollweide projection for equal-area visualization using mapshaper:
  ```bash
  mapshaper ne_110m_land.shp -proj moll -o format=geojson mollweide.geo.json
  ```

---

## 🧪 Performance Focus

- Use of Server Actions for atomic data fetches  
- Streaming responses to reduce perceived latency  
- Avoid empty state flashes with optimistic UI  
- Cached API results (where TOS allows) to improve TTFB

---

## ✍️ Getting Started

### 1. Clone this repo

```bash
git clone https://github.com/ghcpuman902/nextjs-hackathon-2025.git ./flight-delay-insight
cd flight-delay-insight
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory with the following variables:

```env
# API Keys
FLIGHTAWARE_API_KEY=your_key_here
```

### 4. Start the development server

```bash
pnpm run dev
```

The app will be available at `http://localhost:3000`

---

## 🧱 Project Structure

```
/app
  /flight/[[...flightSlug]]        → Flight-specific stats
  /route/[[...routeSlug]]          → Route comparison
  /airport/[[...airportSlug]]      → Airport-level delays
  /dashboard                       → Landing page
  /actions                         → Server Actions + wrapper logic
  /api/og                          → Open Graph image generation
  /api/metrics                     → Metrics API

/lib
  fetch.ts                         → AeroAPI fetch wrapper
  metric-store.ts                  → Metric storage
```

---

## 🗂 Contributing Workflow

- Develop in your own branch  
- Keep PRs focused — one component or feature at a time  
- Open to refactors or improvements in data structure or visual display  
- Use Discord for async updates

---

## 📅 Team

- **Mangle** – project lead, architecture, API scaffolding  
- **Toni** – backend, data logic, API integration  
- **Nikhil** – frontend, UI/UX, animations + visual polish  

---

## ⚖️ Legal / API TOS Notes

FlightAware only allows access to **the past 11 days** of data.  
We will **not store or distribute raw flight data beyond caching permitted by their TOS.**  
No personal data is collected or stored.

---

## ✅ TODO

- [ ] Implement data caching with Neon  
- [ ] Build Treemap-style dashboard visualisation  
- [ ] Add route + airport comparison UI  
- [ ] Add basic flight detail lookup page  
- [ ] Optimise for Vercel Speed Insights

---

Happy flying (theoretically)!  
Let us know if you want to contribute.