import { unstable_cache } from 'next/cache';

export interface ApiData {
  value: number;
  timestamp: string;
  message: string;
  fetchedAt: string;
}

export type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30';

// In-memory cache for demonstration (works in dev mode)
const cache = new Map<string, { data: ApiData; cachedAt: number }>();

// Clear specific cache entry
export function clearCacheForStrategy(strategy: string) {
  const cacheKey = `data-${strategy}`;
  cache.delete(cacheKey);
}

// Server-side data fetching with different cache strategies
export async function fetchDataWithStrategy(strategy: CacheStrategy): Promise<ApiData> {
  const url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/data';
  const cacheKey = `data-${strategy}`;
  
  // Check manual cache first (for dev mode)
  const cachedEntry = cache.get(cacheKey);
  const now = Date.now();
  
  let shouldFetch = true;
  
  if (cachedEntry) {
    const cacheAge = (now - cachedEntry.cachedAt) / 1000;
    
    switch (strategy) {
      case 'no-cache':
        shouldFetch = true; // Always fetch
        break;
      case 'force-cache':
        shouldFetch = false; // Never fetch if cached
        break;
      case 'revalidate-10':
        shouldFetch = cacheAge >= 10; // Fetch if older than 10s
        break;
      case 'revalidate-30':
        shouldFetch = cacheAge >= 30; // Fetch if older than 30s
        break;
    }
  }
  
  if (!shouldFetch && cachedEntry) {
    // Return cached data
    return cachedEntry.data;
  }
  
  // Fetch fresh data
  const response = await fetch(url, {
    cache: 'no-store', // Always get fresh from API
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch data');
  }
  
  const data = await response.json();
  
  const result: ApiData = {
    ...data,
    fetchedAt: new Date().toISOString(),
  };
  
  // Store in cache
  if (strategy !== 'no-cache') {
    cache.set(cacheKey, {
      data: result,
      cachedAt: now,
    });
  }
  
  return result;
}

// Clear all cache entries
export function clearAllCache() {
  cache.clear();
}

// Alternative: Using Next.js unstable_cache for more control
export const getCachedData = unstable_cache(
  async (strategy: CacheStrategy) => {
    const url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/data';
    const response = await fetch(url, { cache: 'no-store' });
    const data = await response.json();
    
    return {
      ...data,
      fetchedAt: new Date().toISOString(),
    };
  },
  ['cached-data'], // Cache key
  {
    revalidate: 10, // Can be overridden per call
    tags: ['api-data'], // For cache invalidation
  }
);
