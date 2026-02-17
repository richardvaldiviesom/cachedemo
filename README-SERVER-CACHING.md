# Server-Side Caching Implementation

> **Branch**: `servercaching`  
> **Status**: Production-ready server-side caching with Next.js

This branch demonstrates caching using **Next.js Server Components** and built-in server-side caching.

## ✨ Features

- **Server Components**: Data fetching happens on the server
- **Server-Side Cache**: Shared cache across all users
- **Live Countdown Timer**: Shows remaining seconds until cache expires ⏱️
- **Cache Status Labels**: Visual indicators for fresh vs cached data
- **Zero Client JavaScript**: Minimal JS only for countdown timer
- **Built-in Next.js Caching**: Uses native `fetch()` caching
- **Multiple Strategies**: No cache, force cache, time-based revalidation
- **Server Actions**: For cache invalidation

## Key Differences from Client-Side Caching

### Client-Side (React Query / useRef)
- Cache stored in browser (per user)
- Requires JavaScript to run
- Each user has their own cache
- Cache cleared on page refresh
- Good for: User-specific data

### Server-Side (Next.js)
- Cache stored on server (shared)
- Works without JavaScript
- All users share the cache
- Cache persists across page loads
- Good for: Public data, better performance

## Architecture

```
lib/
└── data.ts                    # Server-side fetch functions

app/
├── page.tsx                   # Server Component (async)
├── actions.ts                 # Server Actions for cache control
└── components/
    ├── StrategySelector.tsx   # Links to different strategies (Server)
    ├── DataCard.tsx           # Data display (Server)
    ├── CacheInfo.tsx          # Cache status + countdown (Client)
    └── RefreshButton.tsx      # Refresh button (Client)
```

## How It Works

### 1. Server Component with Async Data Fetching

```typescript
// app/page.tsx - Server Component (no 'use client')
export default async function Home({ searchParams }: PageProps) {
  // Next.js 15+ requires awaiting searchParams
  const params = await searchParams;
  const strategy = params.strategy || 'no-cache';
  
  // Data fetched on the server!
  const data = await fetchDataWithStrategy(strategy);
  
  return <div>{data.value}</div>;
}
```

### 2. Next.js Fetch Caching

```typescript
// lib/data.ts
export async function fetchDataWithStrategy(strategy: CacheStrategy) {
  let fetchOptions: RequestInit = {};
  
  switch (strategy) {
    case 'no-cache':
      fetchOptions = { cache: 'no-store' };
      break;
    case 'force-cache':
      fetchOptions = { cache: 'force-cache' };
      break;
    case 'revalidate-10':
      fetchOptions = { next: { revalidate: 10 } };
      break;
  }
  
  const response = await fetch(url, fetchOptions);
  return response.json();
}
```

### 3. Cache Invalidation with Server Actions

```typescript
// app/actions.ts
'use server';

export async function refreshData(strategy: string) {
  revalidatePath(`/?strategy=${strategy}`);
}
```

## Caching Strategies Explained

### No Cache (`cache: 'no-store'`)
```typescript
fetch(url, { cache: 'no-store' })
```
- **Behavior**: Always fetches fresh data
- **Use case**: Real-time data, user-specific data
- **Performance**: Slowest (always hits API)

### Force Cache (`cache: 'force-cache'`)
```typescript
fetch(url, { cache: 'force-cache' })
```
- **Behavior**: Caches indefinitely
- **Use case**: Static data that rarely changes
- **Performance**: Fastest after first fetch

### Time-Based Revalidation (`next: { revalidate: N }`)
```typescript
fetch(url, { next: { revalidate: 10 } })
```
- **Behavior**: Caches for N seconds, then revalidates
- **Use case**: Data that changes periodically
- **Performance**: Fast within time window, fresh after

## Server vs Client Caching Comparison

| Aspect | Server-Side | Client-Side (React Query) |
|--------|-------------|---------------------------|
| **Cache Location** | Server (shared) | Browser (per user) |
| **Cache Persistence** | Across all users | Per user session |
| **JavaScript Required** | No | Yes |
| **Performance** | Better (server-close-to-API) | Good |
| **SEO** | Excellent | Good |
| **Real-time Updates** | Manual refresh | Automatic |
| **Complexity** | Lower | Higher |
| **Use Case** | Public data | User-specific data |

## Testing the Demo

### 1. No Cache Strategy
1. Select "No Cache"
2. Click "Refresh Page" multiple times
3. **Result**: New value each time (always fresh)

### 2. Force Cache Strategy
1. Select "Force Cache"
2. Click "Refresh Page"
3. Wait any amount of time
4. Click "Refresh Page" again
5. **Result**: Same value (cached forever)

### 3. Revalidate 10s Strategy
1. Select "Revalidate 10s"
2. Click "Refresh Page" - note the value
3. Click "Refresh Page" again within 10 seconds
4. **Result**: Same value (served from cache)
5. Wait 10+ seconds
6. Click "Refresh Page"
7. **Result**: New value (cache expired, fetched fresh)

### 4. Revalidate 30s Strategy
- Same as 10s but with 30-second window

## Key Implementation Details

### Server Component (No 'use client')
```typescript
// This is a Server Component (default in Next.js 13+)
export default async function Home({ searchParams }) {
  // Can use async/await directly!
  const data = await fetchDataWithStrategy(strategy);
  
  return <DataCard data={data} />;
}
```

### Client Component (When Needed)
```typescript
'use client'; // Only when you need interactivity

export function CacheInfo({ strategy, dataAge, revalidateSeconds }) {
  const [countdown, setCountdown] = useState(null);
  
  useEffect(() => {
    // Live countdown timer
    const interval = setInterval(() => {
      const remaining = revalidateSeconds - dataAge;
      setCountdown(Math.max(0, Math.floor(remaining)));
    }, 1000);
    return () => clearInterval(interval);
  }, [dataAge, revalidateSeconds]);
  
  return (
    <div>
      {countdown > 0 ? `${countdown}s` : '✅ Ready to refresh!'}
    </div>
  );
}
```

**Note**: Only the countdown timer needs client-side JavaScript. Everything else is server-rendered!

### URL-Based Strategy Selection
```typescript
// Using URL search params instead of React state
<Link href="/?strategy=no-cache">No Cache</Link>
<Link href="/?strategy=force-cache">Force Cache</Link>

// Server component reads the strategy
const strategy = searchParams.strategy || 'no-cache';
```

## Advantages of Server-Side Caching

### 1. **Better Performance**
- Server is typically closer to the data source
- No client-side hydration needed
- Smaller JavaScript bundle

### 2. **Shared Cache**
- One cache for all users
- Reduces API calls significantly
- Better for public data

### 3. **SEO Friendly**
- Content rendered on server
- Fully indexable by search engines
- Better Core Web Vitals

### 4. **Simpler Code**
- No cache management logic needed
- No custom hooks required
- Just use `fetch()` with options

### 5. **Security**
- API keys stay on server
- No sensitive data in client code
- Server-side validation

## When to Use Server-Side Caching

✅ **Good for:**
- Public data (blog posts, products, etc.)
- Data shared across users
- SEO-important pages
- Static or semi-static content
- Performance-critical pages

❌ **Not ideal for:**
- User-specific data (shopping cart, preferences)
- Real-time collaborative features
- Frequently changing data
- Data that needs instant updates

## Combining Approaches

You can use both server and client caching:

```typescript
// Server Component - fetch initial data
async function Page() {
  const initialData = await fetchData(); // Server cache
  return <DataView initialData={initialData} />;
}

// Client Component - real-time updates
'use client';
function DataView({ initialData }) {
  const { data } = useQuery({
    queryKey: ['data'],
    queryFn: fetchData,
    initialData, // Use server data as initial
  }); // Client cache
  
  return <div>{data.value}</div>;
}
```

## Best Practices

### 1. Choose the Right Strategy
- Use `no-store` for user-specific data
- Use `force-cache` for static content
- Use `revalidate` for semi-static content

### 2. Use Cache Tags for Invalidation
```typescript
fetch(url, {
  next: {
    revalidate: 60,
    tags: ['products'], // Tag for invalidation
  },
});

// Later, invalidate all product caches
revalidateTag('products');
```

### 3. Use revalidatePath for Page-Level Invalidation
```typescript
'use server';
export async function updateProduct() {
  // Update product in database
  revalidatePath('/products'); // Revalidate products page
}
```

### 4. Monitor Cache Performance
```typescript
// Add timing information
const start = Date.now();
const data = await fetch(url);
const duration = Date.now() - start;
console.log(`Fetch took ${duration}ms`);
```

## Learn More

- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Next.js Caching](https://nextjs.org/docs/app/building-your-application/caching)
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)

## Comparison with Other Branches

- **main**: useRef - Manual client-side caching (learning)
- **usereactquery**: React Query - Advanced client-side caching (production client-side)
- **servercaching** (this): Next.js - Server-side caching (production server-side)

Each approach has its place. Server-side caching is the **most performant** for public, shared data!
