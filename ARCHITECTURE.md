# Architecture Overview

This document explains the architectural decisions and code organization for the React Query implementation.

## Branch: `usereactquery`

## 📁 File Structure

```
app/
├── page.tsx (60 lines)                           # Main page - composition layer
├── layout.tsx                                     # Root layout with QueryClientProvider
├── providers.tsx                                  # React Query provider setup
│
├── hooks/                                         # Custom Hooks (Business Logic)
│   ├── useCacheData.ts (162 lines)               # All cache logic
│   └── useCountdown.ts (57 lines)                # Countdown timer logic
│
├── components/                                    # UI Components (Presentation)
│   ├── CacheStrategySelector.tsx (63 lines)      # Strategy selection buttons
│   ├── CacheControls.tsx (62 lines)              # Fetch/clear controls + status
│   ├── CountdownTimer.tsx (32 lines)             # Live countdown display
│   └── DataDisplay.tsx (97 lines)                # Current/previous data display
│
└── api/
    └── data/
        └── route.ts                               # API endpoint
```

## 🎯 Design Principles

### 1. Separation of Concerns

Each file has a single, clear responsibility:

- **Hooks**: Business logic, state management, data fetching
- **Components**: UI rendering, user interaction
- **Page**: Composition, layout, connecting pieces together

### 2. Component Composition

The main page is just a composition layer:

```typescript
export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState('no-cache');
  const cacheData = useCacheData(cacheStrategy);
  const countdown = useCountdown(...);

  return (
    <div>
      <CacheStrategySelector onStrategyChange={setCacheStrategy} />
      <CacheControls {...cacheData} countdown={countdown} />
      <DataDisplay currentData={...} previousData={...} />
    </div>
  );
}
```

Only 60 lines! Clean, readable, and easy to understand.

### 3. Custom Hooks Pattern

Business logic is encapsulated in reusable hooks:

#### `useCacheData` Hook

```typescript
export function useCacheData(cacheStrategy: CacheStrategy) {
  // All cache management logic
  // - Query client interaction
  // - Fetch logic with cache checking
  // - State management
  // - Cache info calculation
  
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
```

**Benefits**:
- Reusable across different pages/components
- Easy to test in isolation
- Logic changes don't affect UI
- Can be used in multiple places

#### `useCountdown` Hook

```typescript
export function useCountdown(
  cacheStrategy: CacheStrategy,
  currentData: unknown,
  dataUpdatedAt: number,
  queryKey: unknown[]
) {
  // Timer logic with React Query state monitoring
  return countdown; // number | null
}
```

**Benefits**:
- Countdown logic completely isolated
- Can be reused for other timers
- Easy to test timing logic
- No UI concerns mixed in

### 4. Presentational Components

Components are "dumb" - they only handle presentation:

#### `CountdownTimer` Component

```typescript
export function CountdownTimer({ countdown }: CountdownTimerProps) {
  if (countdown === null) return null;
  
  return (
    <div className={countdown === 0 ? 'green pulsing' : 'yellow'}>
      {countdown === 0 ? '✅ Ready!' : `${countdown}s`}
    </div>
  );
}
```

**Benefits**:
- No business logic
- Easy to test (just props → render)
- Can be used in Storybook
- Visual changes don't affect logic

## 🔄 Data Flow

```
User Action (Click button)
    ↓
Page Component (page.tsx)
    ↓
Custom Hook (useCacheData)
    ↓
React Query (QueryClient)
    ↓
API Endpoint (/api/data)
    ↓
React Query Cache
    ↓
Custom Hook (updates state)
    ↓
Page Component (passes props)
    ↓
Child Components (render UI)
```

## 🧪 Testing Strategy

The modular architecture makes testing straightforward:

### Testing Hooks

```typescript
import { renderHook } from '@testing-library/react';
import { useCacheData } from './hooks/useCacheData';

test('useCacheData returns correct initial state', () => {
  const { result } = renderHook(() => useCacheData('no-cache'));
  
  expect(result.current.fetchCount).toBe(0);
  expect(result.current.currentData).toBeNull();
});

test('handleFetch increments fetchCount', async () => {
  const { result } = renderHook(() => useCacheData('no-cache'));
  
  await act(() => result.current.handleFetch());
  
  expect(result.current.fetchCount).toBe(1);
});
```

### Testing Components

```typescript
import { render, screen } from '@testing-library/react';
import { CountdownTimer } from './components/CountdownTimer';

test('shows countdown value', () => {
  render(<CountdownTimer countdown={10} />);
  expect(screen.getByText('10s')).toBeInTheDocument();
});

test('shows ready message when countdown is 0', () => {
  render(<CountdownTimer countdown={0} />);
  expect(screen.getByText('✅ Ready to Refresh!')).toBeInTheDocument();
});

test('renders nothing when countdown is null', () => {
  const { container } = render(<CountdownTimer countdown={null} />);
  expect(container.firstChild).toBeNull();
});
```

### Testing Integration

```typescript
test('full user flow', async () => {
  render(<Home />);
  
  // Select strategy
  fireEvent.click(screen.getByText('Revalidate 10s'));
  
  // Fetch data
  fireEvent.click(screen.getByText('Fetch Data'));
  
  // Verify data displayed
  await waitFor(() => {
    expect(screen.getByText(/Value:/)).toBeInTheDocument();
  });
});
```

## 🚀 Scalability

### Adding New Cache Strategies

1. Add to type definition:
```typescript
type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30' | 'revalidate-5';
```

2. Add case in `getStaleTime()`:
```typescript
case 'revalidate-5': return 5 * 1000;
```

3. Add button in `CacheStrategySelector` component

**No changes needed** to:
- Main page logic
- Other components
- Hook logic (it adapts automatically!)

### Adding New Features

Want to show cache hit rate?

1. Add logic to `useCacheData` hook
2. Create `<CacheStatistics>` component
3. Add to page: `<CacheStatistics data={cacheData} />`

**No modifications** to existing code!

## 📊 Performance

### Bundle Size

- React Query: ~13 KB gzipped
- Custom components: ~2 KB total
- **Total overhead**: ~15 KB

### Runtime Performance

- Hooks: O(1) - constant time operations
- Components: Pure, minimal re-renders
- React Query: Optimized internal caching

### Code Splitting

Components can be lazy-loaded:

```typescript
const DataDisplay = lazy(() => import('./components/DataDisplay'));
const CacheControls = lazy(() => import('./components/CacheControls'));
```

## 🔧 Maintenance

### Where to Make Changes

| Change Needed | File to Modify | Lines Affected |
|---------------|----------------|----------------|
| Cache logic | `useCacheData.ts` | ~10-20 |
| Timer behavior | `useCountdown.ts` | ~10-20 |
| Strategy UI | `CacheStrategySelector.tsx` | ~5-10 |
| Controls UI | `CacheControls.tsx` | ~5-10 |
| Data display | `DataDisplay.tsx` | ~10-20 |
| Page layout | `page.tsx` | ~5-10 |

### Common Tasks

**Add new cache strategy:**
1. Update type
2. Add case in switch
3. Add button
**Time**: 5 minutes

**Change timer display:**
1. Modify `CountdownTimer.tsx`
**Time**: 2 minutes

**Add new data field:**
1. Update API type
2. Update `DataDisplay.tsx`
**Time**: 3 minutes

## 🎓 Learning Path

For developers new to this codebase:

1. **Start with**: `page.tsx` - See the overall structure
2. **Then read**: `useCacheData.ts` - Understand cache logic
3. **Explore**: Individual components - See UI implementation
4. **Advanced**: `useCountdown.ts` - Timer integration

## 🔗 Related Documentation

- [README-REACT-QUERY.md](./README-REACT-QUERY.md) - Full feature documentation
- [COMPARISON.md](./COMPARISON.md) - useRef vs React Query comparison
- [README.md](./README.md) - Main project readme

## 🏆 Best Practices Followed

✅ **Single Responsibility Principle**: Each file does one thing  
✅ **DRY (Don't Repeat Yourself)**: Logic shared via hooks  
✅ **Composition over Inheritance**: Components compose together  
✅ **Separation of Concerns**: UI separate from logic  
✅ **Type Safety**: Full TypeScript coverage  
✅ **Testability**: Everything can be tested in isolation  
✅ **Scalability**: Easy to add new features  
✅ **Maintainability**: Clear structure, easy to navigate  

This architecture represents **production-ready React development** following industry standards and best practices.
