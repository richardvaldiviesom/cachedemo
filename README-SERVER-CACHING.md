# Server-Side Caching Implementation

> **Branch**: `servercaching`  
> **Status**: Production-ready server-side caching with Next.js **`use cache`** directive

This branch demonstrates caching using **Next.js Server Actions** with the modern **`use cache`** directive (Cache Components feature).

## Requirements

- **Next.js**: 16.1.6 or later (for `use cache` support)
- **React**: 19.2.4 or later
- **Node.js**: 18+ recommended

```bash
npm install next@16.1.6 react@latest react-dom@latest
```

## Configuration

Enable Cache Components in `next.config.ts`:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true, // Required for 'use cache'
};

export default nextConfig;
```

## Getting Started

1. **Checkout the branch**:
```bash
git checkout servercaching
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start dev server**:
```bash
npm run dev
```

4. **Build for production**:
```bash
npm run build
npm start
```

5. **Open**: [http://localhost:3000](http://localhost:3000)

## ✨ Features

- **Modern Caching API**: Uses Next.js 16+ **`use cache`** directive (stable, production-ready!)
- **Cache Components**: Enabled with `cacheComponents: true` config
- **Server Actions**: Data fetching via server actions
- **Persistent Cache**: Survives server restarts, works in serverless
- **Cache Tags & Cache Life**: Granular cache invalidation with `cacheTag()` and `cacheLife()`
- **Client State Management**: Tracks previous/current data like React Query
- **Live Countdown Timer**: Shows remaining seconds until cache expires ⏱️
- **Visual Feedback**: "✓ Changed" vs "⚠ Same as before (cached)" badges
- **API Call Counter**: Shows actual number of API calls made
- **Multiple Strategies**: No cache, force cache, time-based revalidation
- **Suspense Boundary**: Properly configured for Next.js 16 prerendering

## Key Differences from React Query Branch

### React Query (`usereactquery`)
- ✅ Cache stored in **browser memory** (per user)
- ✅ Client-side state management
- ✅ Works perfectly with all caching strategies
- ✅ Easy to implement and debug
- ❌ Cache cleared on page refresh
- ❌ Each user has separate cache
- **Good for**: User-specific data, dashboards, SPAs

### Server Caching (`servercaching` - this branch)
- ✅ Cache stored on **server** (shared across all users)
- ✅ Client-side state management (like React Query)
- ✅ **Production-ready** with `use cache` directive (Next.js 16+)
- ✅ Persistent cache (survives restarts)
- ✅ Works in serverless environments
- ✅ All users share the cache
- ✅ Better performance for public data
- **Good for**: Public data, blogs, product catalogs, APIs

## Architecture

```
next.config.ts                    # Enable cacheComponents: true

lib/
└── data.ts                       # Production-ready 'use cache' functions

app/
├── layout.tsx                    # Root layout with Suspense boundary
├── page.tsx                      # Client Component ('use client')
├── actions.ts                    # Server Actions for data fetching
└── components/
    ├── CacheStrategySelector.tsx # Strategy buttons (Client)
    ├── CacheControls.tsx         # Fetch/Clear buttons + info (Client)
    ├── CountdownTimer.tsx        # Timer display (Client)
    └── DataDisplay.tsx           # Data display with badge (Client)
```

## How It Works

### 1. Client Component with Server Actions

```typescript
// app/page.tsx - Client Component
'use client';

export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState('no-cache');
  const [currentData, setCurrentData] = useState(null);
  const [previousData, setPreviousData] = useState(null);

  const handleFetch = async () => {
    // Call Server Action
    const data = await fetchData(cacheStrategy);
    
    setPreviousData(currentData);
    setCurrentData(data);
  };

  return (
    <button onClick={handleFetch}>Fetch Data</button>
  );
}
```

### 2. Server Actions for Data Fetching

```typescript
// app/actions.ts - Server Actions
'use server';

export async function fetchData(strategy: CacheStrategy) {
  // Calls the production-ready cache function
  const data = await fetchDataWithStrategy(strategy);
  return data;
}

export async function clearCache() {
  // Clear cache using Next.js cache tags
  // Next.js 16 requires 2 arguments: (tag, profile)
  // Using 'max' profile for stale-while-revalidate (recommended)
  revalidateTag('api-data', 'max');
  revalidateTag('force-cache', 'max');
  revalidateTag('revalidate-10', 'max');
  revalidateTag('revalidate-30', 'max');
}
```

### 3. Modern Caching with `use cache` Directive

```typescript
// lib/data.ts - Next.js Cache Components
import { cacheLife, cacheTag } from 'next/cache';

// Base fetch function
async function fetchFromApi(): Promise<ApiData> {
  const response = await fetch(url, { cache: 'no-store' });
  return response.json();
}

// Force cache - cached indefinitely
async function getCachedForceCache(): Promise<ApiData> {
  'use cache'; // Modern cache directive!
  cacheTag('api-data', 'force-cache');
  cacheLife({
    stale: 31536000, // 1 year (effectively forever)
    revalidate: 31536000, // 1 year
    expire: 31536000, // 1 year
  });
  
  return await fetchFromApi();
}

// Revalidate every 10 seconds
async function getCachedRevalidate10(): Promise<ApiData> {
  'use cache';
  cacheTag('api-data', 'revalidate-10');
  cacheLife({
    stale: 10, // Browser stale time
    revalidate: 10, // Server revalidate time
    expire: 3600, // Hard expiry
  });
  
  return await fetchFromApi();
}

// Strategy router
export async function fetchDataWithStrategy(strategy: CacheStrategy) {
  switch (strategy) {
    case 'no-cache':
      return await fetchFromApi(); // Direct call
    case 'force-cache':
      return await getCachedForceCache(); // Cached forever
    case 'revalidate-10':
      return await getCachedRevalidate10(); // Cached 10s
    // ...
  }
}
```

## Why `use cache` over `unstable_cache`?

The modern `use cache` directive (Next.js 16+) is **cleaner and more powerful** than the older `unstable_cache`:

### Old Way (`unstable_cache`)
```typescript
const getCached = unstable_cache(
  async () => fetchFromApi(),
  ['cache-key'],
  { revalidate: 10, tags: ['api-data'] }
);
```
❌ Wrapper function syntax  
❌ Manual cache key management  
❌ "unstable" naming (scary!)

### New Way (`use cache`)
```typescript
async function getCached() {
  'use cache';
  cacheTag('api-data');
  cacheLife({ revalidate: 10 });
  return await fetchFromApi();
}
```
✅ **Simple directive** (like 'use client', 'use server')  
✅ **More readable** and intuitive  
✅ **Automatic cache key** generation  
✅ **Stable API** (production-ready)  
✅ **Better TypeScript** support  
✅ **More flexible** (file, component, or function level)

## Caching Strategies Explained

### No Cache
```typescript
await fetchFromApi() // Direct API call (no 'use cache')
```
- **Behavior**: Always fetches fresh data
- **Cache**: None
- **Use case**: Real-time data, user-specific data
- **Performance**: Slowest (always hits API)

### Force Cache
```typescript
async function getCached() {
  'use cache';
  cacheLife({
    stale: 31536000, // 1 year in seconds
    revalidate: 31536000,
    expire: 31536000,
  });
  return await fetchFromApi();
}
```
- **Behavior**: Caches for 1 year (effectively indefinitely)
- **Cache**: Persistent (survives restarts)
- **Use case**: Static content, rarely changing data
- **Performance**: Fastest after first fetch
- **Note**: Use numeric values; string profiles like 'forever' are not built-in

### Revalidate 10s / 30s
```typescript
async function getCached() {
  'use cache';
  cacheLife({
    stale: 10, // Browser considers stale after 10s
    revalidate: 10, // Server revalidates after 10s
  });
  return await fetchFromApi();
}
```
- **Behavior**: Caches for N seconds, auto-refreshes after
- **Cache**: Time-based expiration
- **Use case**: Data that changes periodically
- **Performance**: Fast within time window, fresh after

## Production Deployment

### ✅ Works On:
- **Vercel** (uses Vercel Data Cache)
- **Self-hosted** (uses filesystem cache)
- **Docker** (with persistent volumes)
- **AWS Lambda** (serverless)
- **Azure Functions** (serverless)
- **Any Node.js environment**

### Cache Persistence:
- ✅ Survives server restarts
- ✅ Shared across all server instances (in production)
- ✅ Works in serverless/edge environments
- ✅ Backed by Next.js's built-in Data Cache system

## Server vs Client Caching Comparison

| Aspect | Server-Side ('use cache') | Client-Side (React Query) |
|--------|---------------------------|---------------------------|
| **Cache Location** | Server (shared) | Browser (per user) |
| **Cache Persistence** | ✅ Persistent | ❌ Session only |
| **Production Ready** | ✅ Yes (Next.js 16+) | ✅ Yes |
| **API Maturity** | ✅ Stable (v16) | ✅ Stable |
| **Serverless** | ✅ Works perfectly | ✅ Works perfectly |
| **Multi-instance** | ✅ Shared | ❌ Per-instance |
| **JavaScript Required** | ✅ Yes (for UI) | ✅ Yes |
| **SEO** | ✅ Excellent | ✅ Good |
| **Real-time Updates** | Manual refresh | Automatic |
| **Complexity** | Medium | Medium |
| **Use Case** | Public data | User-specific data |

## Testing the Demo

### 1. No Cache Strategy
1. Select "No Cache"
2. Click "Fetch Data" multiple times
3. **Result**: New value each time (always fresh) - Badge shows "✓ Changed"

### 2. Force Cache Strategy
1. Select "Force Cache"
2. Click "Fetch Data" (1st time)
3. **Result**: Badge shows "✓ Changed"
4. Click "Fetch Data" again immediately
5. **Result**: Same value - Badge shows "⚠ Same as before (cached)"
6. Wait any amount of time, click again
7. **Result**: Still same value (cached forever)

### 3. Revalidate 10s Strategy
1. Select "Revalidate 10s"
2. Click "Fetch Data" - note the value
3. **Result**: Badge shows "✓ Changed", countdown timer starts (10s)
4. Click "Fetch Data" again within 10 seconds
5. **Result**: Same value - Badge shows "⚠ Same as before (cached)"
6. Wait for countdown to reach 0
7. Click "Fetch Data"
8. **Result**: New value - Badge shows "✓ Changed", timer resets

### 4. Revalidate 30s Strategy
- Same as 10s but with 30-second window

### 5. Clear Cache Button
- Clears ALL cached entries
- Resets API call counter
- Resets previous/current data

## Key Implementation Details

### Why Client Component?

Unlike typical Server Components, we use a **Client Component** because:
1. **State Management**: Need `useState` to track previous/current data
2. **Live Timer**: Need `useEffect` for countdown
3. **Interactive UI**: Buttons use `onClick` handlers
4. **Better UX**: Matches React Query branch behavior

**But data fetching still happens on the server via Server Actions!**

### The Hybrid Approach

```typescript
'use client'; // Client Component for interactivity

export default function Home() {
  // Client-side state
  const [currentData, setCurrentData] = useState(null);
  
  const handleFetch = async () => {
    // Server Action - runs on server!
    const data = await fetchData(cacheStrategy);
    
    // Update client state
    setCurrentData(data);
  };
}
```

This gives us:
- ✅ Server-side caching (production-ready)
- ✅ Client-side interactivity (better UX)
- ✅ Best of both worlds!

### Cache Tags for Invalidation

```typescript
// Define cache with tags
unstable_cache(
  fetchFn,
  ['my-cache-key'],
  {
    revalidate: 60,
    tags: ['products', 'featured'], // Multiple tags
  }
);

// Clear specific caches (Next.js 16 requires 2 arguments)
revalidateTag('products', 'max'); // Marks 'products' as stale
revalidateTag('featured', 'max'); // Marks 'featured' as stale
```

## Advantages of This Approach

### 1. **Production Ready**
- Uses Next.js's official Data Cache system
- Persistent across deployments
- Works in serverless environments

### 2. **Shared Cache**
- One cache for all users
- Reduces API calls significantly
- Better for public data

### 3. **Better Performance**
- Server-side caching is faster
- Reduces client bundle size
- No hydration needed for cached data

### 4. **Cache Tags**
- Granular cache invalidation
- Clear specific data, not everything
- More control than manual cache

### 5. **Serverless Compatible**
- Works on Vercel, AWS Lambda, etc.
- Automatic cache distribution
- No manual infrastructure needed

## When to Use Server-Side Caching

✅ **Good for:**
- Public data (blog posts, products, documentation)
- Data shared across all users
- SEO-important pages
- Static or semi-static content
- High-traffic public APIs
- Content that changes periodically

❌ **Not ideal for:**
- User-specific data (shopping cart, preferences)
- Real-time collaborative features
- Per-user personalization
- Data that needs instant updates on user action

## Best Practices

### 1. Choose the Right Revalidation Time
```typescript
// Very static content
revalidate: false // or 3600 (1 hour)

// Semi-static content
revalidate: 60 // 1 minute

// Frequently changing
revalidate: 10 // 10 seconds

// Real-time
// Don't cache - use 'no-cache'
```

### 2. Use Descriptive Cache Keys
```typescript
// Bad
['data']

// Good
['api-data-products-featured']
```

### 3. Tag Everything
```typescript
async function getCached() {
  'use cache';
  cacheTag('products', 'featured', 'homepage'); // Multiple tags
  // Easy to invalidate: revalidateTag('products', 'max')
  return await fetchData();
}
```

### 4. Monitor Cache Performance
```typescript
const start = Date.now();
const data = await fetchDataWithStrategy(strategy);
const duration = Date.now() - start;
console.log(`Fetch took ${duration}ms`);
```

## Comparison with Other Branches

| Branch | Approach | Cache Type | Production Ready | Complexity |
|--------|----------|------------|------------------|------------|
| **main** | useRef | Client (manual) | ❌ No (learning) | Low |
| **usereactquery** | React Query | Client (library) | ✅ Yes | Medium |
| **servercaching** | 'use cache' | Server (Next.js) | ✅ Yes (v16+) | Medium |

### When to Use Each:

- **main (useRef)**: Learning purposes only
- **usereactquery**: User-specific data, dashboards, SPAs
- **servercaching**: Public data, blogs, product catalogs, APIs

## Troubleshooting

### Build Error: "Route used `new Date()` inside a Client Component"

**Problem**: Next.js 16 prerenders Client Components during build. Using `new Date()` or `Date.now()` without proper guards causes build errors.

**Solution**: We implemented two fixes:

1. **Add Suspense Boundary** in `app/layout.tsx`:
```typescript
import { Suspense } from 'react';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<div>Loading...</div>}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
```

2. **Add Client Mount Guard** in `app/page.tsx`:
```typescript
const [isMounted, setIsMounted] = useState(false);

useEffect(() => {
  setIsMounted(true);
}, []);

// Guard all Date usage
const dataAge = currentData && isMounted 
  ? (Date.now() - new Date(currentData.timestamp).getTime()) / 1000 
  : 0;
```

This ensures dates are only calculated client-side after hydration, preventing build-time errors and hydration mismatches.

### Error: "Unknown `cacheLife()` profile 'forever'"

**Problem**: `cacheLife('forever')` is not a built-in profile.

**Solution**: Use numeric values instead:
```typescript
cacheLife({
  stale: 31536000, // 1 year in seconds
  revalidate: 31536000,
  expire: 31536000,
})
```

### Error: "Expected 2 arguments, but got 1" for `revalidateTag`

**Problem**: In Next.js 16, `revalidateTag` requires 2 arguments.

**Solution**: Always provide the second argument (profile):
```typescript
// ❌ Old (deprecated)
revalidateTag('api-data');

// ✅ Correct (Next.js 16)
revalidateTag('api-data', 'max'); // Recommended: stale-while-revalidate

// Alternative: Immediate expiration
revalidateTag('api-data', { expire: 0 });
```

The `'max'` profile is recommended for most use cases as it provides stale-while-revalidate semantics (serves stale content while fetching fresh data in the background).

## Important API Notes

### `revalidateTag` Signature (Next.js 16)

In Next.js 16, `revalidateTag` requires **2 arguments**:

```typescript
revalidateTag(tag: string, profile: string | { expire?: number })
```

**Recommended profiles**:
- `'max'` - Stale-while-revalidate (serves stale content while fetching fresh in background) ✅
- `{ expire: 0 }` - Immediate expiration (blocking revalidation)

The `'max'` profile is recommended for most use cases as it provides better user experience by avoiding loading states.

## Learn More

- [use cache Directive](https://nextjs.org/docs/app/api-reference/directives/use-cache) - Official documentation
- [cacheLife Function](https://nextjs.org/docs/app/api-reference/functions/cacheLife) - Configure cache duration
- [cacheTag Function](https://nextjs.org/docs/app/api-reference/functions/cacheTag) - Tag caches for invalidation
- [revalidateTag Function](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) - Invalidate cached data
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [Next.js Caching](https://nextjs.org/docs/app/building-your-application/caching)

## Summary

This implementation uses **Next.js 16+ Cache Components** (`use cache` directive) combined with **client-side state management** to provide:

✅ **Modern, stable caching API** (`use cache` is production-ready in Next.js 16)  
✅ **Simpler syntax** (no wrapper functions, just a directive!)  
✅ **Persistent cache across deployments**  
✅ **Serverless-compatible**  
✅ **Better UX with client-side state**  
✅ **Proper Suspense boundaries** (no build errors!)  
✅ **Client mount guards** (no hydration mismatches!)  
✅ **Best of both worlds!**

Perfect for **public data** that needs to be **fast** and **scalable**! 🚀

## Version History

### v2.0 - Modern Cache Components (Current)
- ✅ Migrated from `unstable_cache` to **`use cache`** directive
- ✅ Updated to **Next.js 16.1.6**
- ✅ Added **Suspense boundary** to fix prerendering errors
- ✅ Added **client mount guards** for Date usage
- ✅ Refactored to match **usereactquery** component structure
- ✅ Production-ready with persistent cache
- ✅ Clean, modern caching API

### v1.0 - Initial Implementation
- Used `unstable_cache` API (Next.js 15)
- Manual in-memory Map cache for dev mode
- Server Component with URL-based navigation
- Had double-click refresh issues
