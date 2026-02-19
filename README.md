# Next.js Caching Demo

A simple demonstration of different caching strategies in Next.js.

## Features

- **Multiple Caching Strategies**: Toggle between different caching options
  - No Cache: Always fetch fresh data
  - Force Cache: Use cached data if available
  - Revalidate 10s: Cache for 10 seconds
  - Revalidate 30s: Cache for 30 seconds

- **Visual Indicators**: See when data has changed vs when cached data is served
- **Fetch Counter**: Track how many times you've fetched data
- **Previous Data Display**: Compare current data with previous fetch

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Requirements

- **Node.js**: 18+ recommended
- **Next.js**: 15.1.0+ (main branch), 16.1.6+ (servercaching branch)
- **React**: 19+

## How to Use

1. Select a caching strategy using the buttons
2. Click "Fetch Data" to retrieve data from the API
3. Click "Fetch Data" again to see how caching affects the results
4. Watch for the "Changed" or "Same as before (cached)" indicators

## Understanding the Strategies

- **No Cache**: Every fetch gets fresh data from the API (increments API call counter)
- **Force Cache**: After the first fetch, all subsequent fetches use the cached value indefinitely
- **Revalidate 10s**: Data is cached for 10 seconds. Within that time, cached data is used. After 10 seconds, fresh data is fetched.
- **Revalidate 30s**: Data is cached for 30 seconds. Within that time, cached data is used. After 30 seconds, fresh data is fetched.

## Testing Tips

1. **Test Revalidation**: 
   - Select "Revalidate 10s"
   - Click "Fetch Data" (makes API call #1)
   - Click "Fetch Data" again immediately (uses cache - no new API call)
   - Wait 10+ seconds and click "Fetch Data" (makes API call #2 with new data)

2. **Test Force Cache**:
   - Select "Force Cache"
   - Click "Fetch Data" (makes API call)
   - Click multiple times (always uses same cached data, no new API calls)

3. **Test No Cache**:
   - Select "No Cache"
   - Each click always makes a new API call with fresh data

4. **Use Clear Cache**: Click "Clear Cache" to reset and start fresh testing

Try fetching data multiple times with each strategy to see how they behave differently!

## Alternative Implementations

This project has **three branches** demonstrating different caching approaches:

### Main Branch (Current) - `useRef` Implementation
- Manual client-side cache using React's `useRef`
- **Best for**: Learning caching concepts
- Simple, no external dependencies

### `usereactquery` Branch - React Query (Client-Side)
- Production-ready with **React Query (TanStack Query)**
- ✨ Live countdown timer
- 🏗️ Professional architecture (60-line main page)
- **Best for**: Production client-side caching

### `servercaching` Branch - Server Components (Server-Side) ⚡
- **Next.js 16+ Cache Components** with `use cache` directive
- 🚀 Highest performance - server-side shared cache
- 🌐 Production-ready with modern caching API
- ✨ Live countdown timer and visual feedback
- **Best for**: Production server-side caching (fastest!)

```bash
# Try React Query version (client-side caching)
git checkout usereactquery
npm install
npm run dev

# Try Server Caching version (Next.js 16+ required)
git checkout servercaching
npm install  # Installs Next.js 16.1.6
npm run dev
```

### Branch Comparison

| Branch | Technology | Cache Location | Production Ready |
|--------|-----------|----------------|------------------|
| **main** | useRef | Client (manual) | ❌ Learning only |
| **usereactquery** | React Query | Client (browser) | ✅ Yes |
| **servercaching** | use cache (Next.js 16+) | Server (persistent) | ✅ Yes |

See `README-REACT-QUERY.md`, `README-SERVER-CACHING.md`, and `COMPARISON.md` for detailed documentation.
