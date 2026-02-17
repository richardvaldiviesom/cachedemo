# useRef vs React Query - Side by Side Comparison

This document shows the key differences between the two caching implementations.

## Code Architecture Comparison

### File Structure

#### useRef Implementation
```
app/
└── page.tsx (293 lines)  # Everything in one file
```

#### React Query Implementation (Refactored)
```
app/
├── page.tsx (60 lines)                      # Clean composition
├── hooks/
│   ├── useCacheData.ts (162 lines)          # Cache logic
│   └── useCountdown.ts (57 lines)           # Timer logic
└── components/
    ├── CacheStrategySelector.tsx (63 lines)
    ├── CacheControls.tsx (62 lines)
    ├── CountdownTimer.tsx (32 lines)
    └── DataDisplay.tsx (97 lines)
```

---

## Code Comparison

### Main Page Complexity

#### useRef Implementation (293 lines)
```typescript
export default function Home() {
  // 50+ lines of state declarations
  const [cacheStrategy, setCacheStrategy] = useState(...);
  const [currentData, setCurrentData] = useState(...);
  const [previousData, setPreviousData] = useState(...);
  const [loading, setLoading] = useState(false);
  const [fetchCount, setFetchCount] = useState(0);
  const [cacheInfo, setCacheInfo] = useState('');
  const cacheRef = useRef(null);
  
  // 70+ lines of fetch logic
  const fetchData = async () => { ... };
  
  // 30+ lines of cache info calculation
  const getCacheInfo = () => { ... };
  
  // 140+ lines of JSX
  return ( ... );
}
```

#### React Query Implementation (60 lines)
```typescript
export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState('no-cache');
  
  // One line - all logic in custom hook!
  const cacheData = useCacheData(cacheStrategy);
  const countdown = useCountdown(cacheStrategy, ...);

  return (
    <div>
      <CacheStrategySelector {...} />
      <CacheControls {...} />
      <DataDisplay {...} />
    </div>
  );
}
```

---

### Custom Hook Benefits

#### useCacheData Hook (Reusable)
```typescript
// All cache logic in one place
export function useCacheData(cacheStrategy: CacheStrategy) {
  const queryClient = useQueryClient();
  // Fetch logic, state management, cache checking
  // 162 lines of encapsulated, testable logic
  
  return {
    fetchCount,
    currentData,
    previousData,
    isLoading,
    handleFetch,
    clearCache,
    getCacheInfo,
  };
}

// Use anywhere in your app
const cache = useCacheData('revalidate-10');
```

---

### Component Isolation

#### Before (All in page.tsx)
```typescript
// 293 lines mixing:
// - State management
// - Business logic
// - UI components
// - Event handlers
// - Cache calculations
```

#### After (Separated Components)
```typescript
// CacheStrategySelector.tsx - 63 lines
// Only handles strategy selection UI

// CountdownTimer.tsx - 32 lines  
// Only displays countdown

// DataDisplay.tsx - 97 lines
// Only shows current/previous data

// Each component has ONE job!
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

| Feature | useRef | React Query (Refactored) |
|---------|---------|--------------------------|
| **Setup Complexity** | Low | Medium |
| **Main File Lines** | 293 lines | 60 lines ✅ |
| **Total Lines** | 293 lines | 533 lines (organized) |
| **File Organization** | ❌ Single file | ✅ Modular structure |
| **Code Reusability** | ❌ None | ✅ High (hooks + components) |
| **Testability** | ⚠️ Difficult | ✅ Easy (isolated units) |
| **Maintainability** | ⚠️ Hard to modify | ✅ Easy to modify |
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

## New in React Query Version: Professional Architecture 🏗️

The React Query implementation showcases **production-ready architecture**:

### 1. **Custom Hooks Pattern**
- `useCacheData` - Encapsulates all cache logic (162 lines)
- `useCountdown` - Manages timer state (57 lines)
- Reusable across entire application

### 2. **Component Composition**
- `CacheStrategySelector` - Strategy UI (63 lines)
- `CacheControls` - Actions and status (62 lines)
- `CountdownTimer` - Live countdown (32 lines)
- `DataDisplay` - Data visualization (97 lines)

### 3. **Separation of Concerns**
- **Hooks**: Business logic and state
- **Components**: Presentation and UI
- **Page**: Composition and layout (only 60 lines!)

### 4. **Benefits**
- ✅ Easy to test individual pieces
- ✅ Simple to add new features
- ✅ Components reusable in other projects
- ✅ Clear code organization
- ✅ Professional development practices

### 5. **Live Countdown Timer** ⏱️
- Shows remaining seconds until cache expires
- Turns **green and pulses** when ready to refresh
- Isolated in `useCountdown.ts` hook
- Can be reused anywhere in the app

## Conclusion

**For this demo**: useRef is perfect for learning and understanding caching concepts.

**For production**: React Query is the industry standard for data fetching and caching in React applications. It saves development time, reduces bugs, and provides a better user experience out of the box.

The 13 KB bundle size pays for itself through:
- Fewer bugs from manual cache management
- Faster development time
- Better UX with automatic background updates
- Built-in optimizations you'd have to build manually
- Real-time cache monitoring capabilities (like the countdown timer)
