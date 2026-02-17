# useRef vs React Query - Side by Side Comparison

This document shows the key differences between the two caching implementations.

## Code Comparison

### Cache Storage

#### useRef Implementation
```typescript
// Manual cache storage
interface CacheEntry {
  data: ApiData;
  cachedAt: number;
}

const cacheRef = useRef<CacheEntry | null>(null);
```

#### React Query Implementation
```typescript
// React Query handles storage internally
const { data } = useQuery({
  queryKey: ['apiData'],
  queryFn: fetchData,
  staleTime: 10000,
});
// No manual cache management needed!
```

---

### Fetching Logic

#### useRef Implementation (Lines of Code: ~70)
```typescript
const fetchData = async () => {
  setLoading(true);
  const now = Date.now();
  let shouldFetch = true;
  let usingCached = false;
  
  // Manual cache checking
  if (cacheRef.current) {
    const timeSinceCached = (now - cacheRef.current.cachedAt) / 1000;
    
    switch (cacheStrategy) {
      case 'no-cache':
        shouldFetch = true;
        break;
      case 'force-cache':
        shouldFetch = false;
        usingCached = true;
        break;
      case 'revalidate-10':
        if (timeSinceCached < 10) {
          shouldFetch = false;
          usingCached = true;
        }
        break;
      case 'revalidate-30':
        if (timeSinceCached < 30) {
          shouldFetch = false;
          usingCached = true;
        }
        break;
    }
  }
  
  try {
    let data: ApiData;
    
    if (!shouldFetch && usingCached && cacheRef.current) {
      // Use cached data
      data = cacheRef.current.data;
    } else {
      // Fetch fresh data
      const response = await fetch('/api/data', {
        cache: 'no-store',
      });
      data = await response.json();
      
      // Update cache
      cacheRef.current = {
        data,
        cachedAt: Date.now(),
      };
      
      setFetchCount(prev => prev + 1);
    }
    
    setPreviousData(currentData);
    setCurrentData(data);
  } catch (error) {
    console.error('Error fetching data:', error);
  } finally {
    setLoading(false);
  }
};
```

#### React Query Implementation (Lines of Code: ~15)
```typescript
// Determine staleTime based on cache strategy
const getStaleTime = () => {
  switch (cacheStrategy) {
    case 'no-cache': return 0;
    case 'force-cache': return Infinity;
    case 'revalidate-10': return 10 * 1000;
    case 'revalidate-30': return 30 * 1000;
  }
};

// React Query handles everything!
const { data, isLoading, refetch, dataUpdatedAt, isFetching } = useQuery({
  queryKey: ['apiData'],
  queryFn: async () => {
    const response = await fetch('/api/data', { cache: 'no-store' });
    return response.json();
  },
  staleTime: getStaleTime(),
  enabled: false,
});

const handleFetch = () => {
  if (currentData) setPreviousData(currentData);
  refetch();
};
```

---

### Loading State Management

#### useRef Implementation
```typescript
const [loading, setLoading] = useState(false);

// Must manually manage
setLoading(true);
// ... fetch logic ...
setLoading(false);
```

#### React Query Implementation
```typescript
// Automatic loading states
const { isLoading, isFetching } = useQuery(...);

// isLoading: true on first fetch
// isFetching: true on any fetch (including refetch)
```

---

### Error Handling

#### useRef Implementation
```typescript
try {
  const response = await fetch('/api/data');
  const data = await response.json();
  setCurrentData(data);
} catch (error) {
  console.error('Error fetching data:', error);
  setCacheInfo('Error fetching data');
}
```

#### React Query Implementation
```typescript
const { data, isError, error } = useQuery(...);

// Automatic error state
if (isError) {
  console.error(error);
}

// Plus automatic retry with exponential backoff!
```

---

### Cache Invalidation

#### useRef Implementation
```typescript
const clearCache = () => {
  cacheRef.current = null;
  setCacheInfo('Cache cleared');
  setPreviousData(currentData);
  setCurrentData(null);
};
```

#### React Query Implementation
```typescript
const queryClient = useQueryClient();

const clearCache = () => {
  // Granular control
  queryClient.invalidateQueries({ queryKey: ['apiData'] }); // Mark stale
  queryClient.removeQueries({ queryKey: ['apiData'] });      // Remove from cache
  queryClient.refetchQueries({ queryKey: ['apiData'] });     // Refetch immediately
};
```

---

## Feature Matrix

| Feature | useRef | React Query |
|---------|---------|-------------|
| **Setup Complexity** | Low | Medium |
| **Code Lines** | 293 lines | 434 lines (with timer) |
| **Manual Cache Management** | ✅ Required | ❌ Automatic |
| **Loading States** | Manual | Automatic |
| **Error Handling** | Manual | Automatic |
| **Retry Logic** | None | Built-in |
| **Request Deduplication** | None | Built-in |
| **Background Refetch** | None | Built-in |
| **DevTools** | None | Built-in |
| **Window Focus Refetch** | None | Built-in |
| **Optimistic Updates** | Manual | Built-in |
| **Cache Persistence** | No | Configurable |
| **Type Safety** | Manual | Automatic |
| **Live Countdown Timer** | ❌ | ✅ Shows cache expiry |
| **Bundle Size** | 0 KB | 13 KB |
| **Best For** | Demos, Learning | Production Apps |

---

## When to Use Each

### Use `useRef` When:
✅ Building a simple demo or proof of concept  
✅ Learning caching concepts  
✅ App has minimal data fetching needs  
✅ Bundle size is critical (no extra dependencies)  
✅ You need full control over every cache detail  

### Use React Query When:
✅ Building a production application  
✅ App has complex data fetching needs  
✅ Need automatic background syncing  
✅ Multiple components share same data  
✅ Need optimistic updates  
✅ Want automatic error handling and retries  
✅ Need developer tools for debugging  

---

## Real-World Scenarios

### Scenario 1: User Dashboard
**Problem**: Multiple widgets showing user data, all fetching independently.

**useRef Solution**: Each component fetches separately, 5 identical API calls.

**React Query Solution**: One API call, all components share cached data automatically.

```typescript
// Widget 1
const { data: user } = useQuery(['user', userId], fetchUser);

// Widget 2  
const { data: user } = useQuery(['user', userId], fetchUser);
// React Query sees same queryKey, uses cache - NO API CALL!

// Widget 3
const { data: user } = useQuery(['user', userId], fetchUser);
// Still uses cache - NO API CALL!

// Result: 1 API call instead of 3!
```

---

### Scenario 2: Form Submission
**Problem**: Submit form, need to update list of items.

**useRef Solution**: Manually refetch list after mutation.

**React Query Solution**: Automatic invalidation and refetch.

```typescript
const mutation = useMutation({
  mutationFn: createItem,
  onSuccess: () => {
    // Automatically refetch items list
    queryClient.invalidateQueries({ queryKey: ['items'] });
  },
});
```

---

### Scenario 3: Offline Support
**Problem**: User loses connection, app should show stale data.

**useRef Solution**: Build complex network detection and fallback logic.

**React Query Solution**: Built-in stale-while-revalidate strategy.

```typescript
const { data } = useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
  staleTime: 5 * 60 * 1000,  // Use cache for 5 minutes
  gcTime: 10 * 60 * 1000,     // Keep in cache for 10 minutes
  retry: 3,                    // Retry 3 times on failure
});

// If network fails:
// 1. Shows stale data immediately
// 2. Retries in background
// 3. Updates when connection restored
```

---

## Migration Path

If you start with `useRef` and want to migrate to React Query:

### Step 1: Install React Query
```bash
npm install @tanstack/react-query
```

### Step 2: Add Provider
```typescript
// app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### Step 3: Replace useRef with useQuery
```typescript
// Before
const cacheRef = useRef(null);
const [data, setData] = useState(null);

// After
const { data } = useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
});
```

### Step 4: Remove Manual Cache Logic
Delete all manual cache checking, timing, and invalidation code. React Query handles it!

---

## Performance Comparison

### Initial Bundle Size
- **useRef**: 0 KB additional
- **React Query**: +13 KB gzipped

### Runtime Performance
Both are virtually identical for simple cases.

### Developer Time
- **useRef**: Higher (manual cache management)
- **React Query**: Lower (automatic cache management)

---

## New in React Query Version: Live Countdown Timer ⏱️

The React Query implementation now includes a **real-time countdown timer** that:

- Shows remaining seconds until cache expires (for 10s/30s strategies)
- Turns **green and pulses** when cache is ready to refresh
- Provides instant visual feedback on cache status
- Updates every second automatically
- Only shows for time-based revalidation strategies

This feature demonstrates how React Query's cache state can be monitored in real-time, providing users with clear visibility into when data will be refreshed.

## Conclusion

**For this demo**: useRef is perfect for learning and understanding caching concepts.

**For production**: React Query is the industry standard for data fetching and caching in React applications. It saves development time, reduces bugs, and provides a better user experience out of the box.

The 13 KB bundle size pays for itself through:
- Fewer bugs from manual cache management
- Faster development time
- Better UX with automatic background updates
- Built-in optimizations you'd have to build manually
- Real-time cache monitoring capabilities (like the countdown timer)
