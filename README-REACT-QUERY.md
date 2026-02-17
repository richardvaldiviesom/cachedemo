# React Query Implementation

> **Branch**: `usereactquery`  
> **Status**: Production-ready caching with live countdown timer

This branch demonstrates caching using **React Query (TanStack Query)** instead of manual `useRef` caching.

## ✨ Features

- **Four Caching Strategies**: No Cache, Force Cache, Revalidate 10s, Revalidate 30s
- **Live Countdown Timer**: Real-time countdown showing when cache expires
- **Visual Cache Status**: See exactly what's happening with your cache
- **API Call Counter**: Track how many actual API calls are made
- **Change Detection**: Visual indicators showing fresh vs cached data

## Installation

If npm install fails due to network issues, try one of these approaches:

### Option 1: Install with yarn
```bash
yarn add @tanstack/react-query
```

### Option 2: Install with pnpm
```bash
pnpm add @tanstack/react-query
```

### Option 3: Fix npm proxy settings
```bash
npm config rm proxy
npm config rm https-proxy
npm install
```

### Option 4: Manual download
Download the package from another machine and copy to `node_modules/@tanstack/react-query`

## What Changed

### 1. **New Files**
- `app/providers.tsx` - QueryClientProvider wrapper component

### 2. **Modified Files**
- `app/layout.tsx` - Wraps app with React Query provider
- `app/page.tsx` - Main page (60 lines) - clean composition layer
- `package.json` - Added `@tanstack/react-query` dependency

### 3. **New Hooks**
- `app/hooks/useCacheData.ts` - Custom hook managing all cache logic (162 lines)
- `app/hooks/useCountdown.ts` - Countdown timer logic (57 lines)

### 4. **New Components**
- `app/components/CacheStrategySelector.tsx` - Strategy selection UI (63 lines)
- `app/components/CacheControls.tsx` - Fetch/clear buttons and status (62 lines)
- `app/components/CountdownTimer.tsx` - Live countdown display (32 lines)
- `app/components/DataDisplay.tsx` - Current and previous data display (97 lines)

## Key Differences from useRef Implementation

### Before (useRef):
```typescript
const cacheRef = useRef<CacheEntry | null>(null);

// Manual cache check
if (cacheRef.current && timeSinceCached < 10) {
  data = cacheRef.current.data;
} else {
  data = await fetch('/api/data').then(r => r.json());
  cacheRef.current = { data, cachedAt: Date.now() };
}
```

### After (React Query):
```typescript
const { data, refetch } = useQuery({
  queryKey: ['apiData'],
  queryFn: () => fetch('/api/data').then(r => r.json()),
  staleTime: 10 * 1000, // React Query handles everything!
});
```

## Code Architecture Benefits

### 1. **Reusable Custom Hooks**
```typescript
// useCacheData.ts - Encapsulates all cache logic
export function useCacheData(cacheStrategy: CacheStrategy) {
  const queryClient = useQueryClient();
  // All fetch, cache, and state management here
  return { fetchCount, currentData, handleFetch, ... };
}

// Use anywhere in your app
const cache = useCacheData('revalidate-10');
```

### 2. **Isolated Components**
Each component has a single responsibility:
- `CacheStrategySelector` - Only handles strategy selection
- `CountdownTimer` - Only displays countdown
- `DataDisplay` - Only shows current/previous data

### 3. **Easy Testing**
```typescript
// Test hooks independently
import { renderHook } from '@testing-library/react';
const { result } = renderHook(() => useCacheData('no-cache'));

// Test components in isolation
render(<CountdownTimer countdown={10} />);
```

### 4. **Maintainability**
- Bug in countdown? Check `useCountdown.ts` only
- Need to change UI? Modify specific component
- Cache logic issue? Look at `useCacheData.ts`

### 5. **Scalability**
Add new features without touching existing code:
```typescript
// Add new cache strategy
const cache = useCacheData('revalidate-5'); // Just works!

// Add new component
<CacheStatistics data={cacheData} /> // Compose easily
```

## React Query Integration

### Automatic Cache Management
```typescript
// React Query handles staleness automatically
queryClient.fetchQuery({
  queryKey: ['apiData', strategy],
  queryFn: fetchData,
  staleTime: getStaleTime(),
});
```

### Real-Time Cache Monitoring
```typescript
// useCountdown.ts monitors cache state
const queryState = queryClient.getQueryState(queryKey);
const dataAge = Date.now() - queryState.dataUpdatedAt;
const remaining = staleTime - dataAge;
```

## How It Works

### staleTime Values

| Strategy | staleTime | Behavior |
|----------|-----------|----------|
| **No Cache** | 0 | Always fetch fresh data |
| **Force Cache** | Infinity | Never refetch, use cache forever |
| **Revalidate 10s** | 10000 | Fresh for 10s, then stale |
| **Revalidate 30s** | 30000 | Fresh for 30s, then stale |

### Query Lifecycle

1. **First Request**: No cache → Fetch from API → Store in cache
2. **Within staleTime**: Return cached data immediately (no API call)
3. **After staleTime**: Data is stale → Fetch fresh data → Update cache

### Cache vs Stale

```
Timeline:
0s ────────── 10s ────────── 20s ────────── 30s
│             │               │              │
Fetch         │               │              │
Fresh ────────┤               │              │
Stale ────────────────────────┤              │
              │               │              │
              │          Refetch             │
              │          Fresh ──────────────┤
              │          Stale               │
```

## Production Advantages

### 1. **Window Focus Refetching**
When user switches back to your app, React Query automatically refetches stale data.

### 2. **Request Retries**
Failed requests automatically retry with exponential backoff.

### 3. **Optimistic Updates**
Update UI immediately, rollback if API call fails:
```typescript
const mutation = useMutation({
  mutationFn: updateData,
  onMutate: async (newData) => {
    // Update cache optimistically
    queryClient.setQueryData(['apiData'], newData);
  },
  onError: (err, variables, context) => {
    // Rollback on error
    queryClient.setQueryData(['apiData'], context.previousData);
  },
});
```

### 4. **Parallel Queries**
```typescript
const user = useQuery(['user', id]);
const posts = useQuery(['posts', id]);
const comments = useQuery(['comments', id]);
// All fetched in parallel automatically!
```

### 5. **DevTools**
Install React Query DevTools to visualize cache state:
```bash
npm install @tanstack/react-query-devtools
```

## Comparison with Other Solutions

| Feature | useRef | React Query | SWR | Redux |
|---------|--------|-------------|-----|-------|
| Cache Management | Manual | Automatic | Automatic | Manual |
| Request Deduplication | ❌ | ✅ | ✅ | ❌ |
| Loading States | Manual | Automatic | Automatic | Manual |
| Retry Logic | Manual | Automatic | Automatic | Manual |
| Background Refetch | ❌ | ✅ | ✅ | ❌ |
| Optimistic Updates | Manual | Built-in | Built-in | Manual |
| Bundle Size | 0 KB | ~13 KB | ~5 KB | ~15 KB |

## Best Practices

### 1. **Use Query Keys Wisely**
```typescript
// Good - specific keys
useQuery(['user', userId]);
useQuery(['posts', { page, filter }]);

// Bad - too generic
useQuery(['data']);
```

### 2. **Set Appropriate staleTime**
```typescript
// User profile - rarely changes
staleTime: 5 * 60 * 1000 // 5 minutes

// Stock prices - changes frequently
staleTime: 1000 // 1 second

// Static content
staleTime: Infinity
```

### 3. **Use gcTime for Inactive Data**
```typescript
gcTime: 10 * 60 * 1000 // Keep unused data for 10 minutes
```

### 4. **Invalidate on Mutations**
```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['user'] });
  },
});
```

## New: Live Countdown Timer ⏱️

The app now includes a **real-time countdown timer** for revalidate strategies:

### What It Shows

- **During Cache Period**: Displays remaining seconds in large text
  ```
  Cache expires in:
  7s
  ```

- **When Cache Expires**: Green pulsing alert
  ```
  ✅ Ready to Refresh!
  Cache has expired. Next click will fetch fresh data.
  ```

- **Only for Revalidate Strategies**: Timer appears for 10s/30s strategies
- **No Timer For**: No Cache (always fresh) and Force Cache (never expires)

### Visual Cues

- 🟨 **Yellow Box**: Cache is fresh, countdown active
- 🟩 **Green Pulsing Box**: Cache expired, ready to fetch fresh data
- 📊 **Large Font**: Easy-to-read countdown

## Try It Out

1. Install dependencies (see options above)
2. Run `npm run dev`
3. Open http://localhost:3000
4. Select **"Revalidate 10s"** or **"Revalidate 30s"**
5. Click "Fetch Data" and watch the countdown timer
6. When it hits 0, the box turns green - click again for fresh data!
7. Try different strategies to see how caching behavior changes

## Learn More

- [React Query Docs](https://tanstack.com/query/latest)
- [Caching Examples](https://tanstack.com/query/latest/docs/framework/react/examples/react/simple)
- [Video Tutorial](https://www.youtube.com/watch?v=novnyCaa7To)
