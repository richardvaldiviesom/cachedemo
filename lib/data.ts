import { unstable_cache } from 'next/cache';

export interface ApiData {
  value: number;
  timestamp: string;
  message: string;
  fetchedAt: string;
}

export type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30';

// Base fetch function that always gets fresh data from API
async function fetchFromApi(): Promise<ApiData> {
  const url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/data';
  
  const response = await fetch(url, {
    cache: 'no-store', // Always get fresh from API
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch data');
  }
  
  const data = await response.json();
  
  return {
    ...data,
    fetchedAt: new Date().toISOString(),
  };
}

// Production-ready cached fetch using Next.js Data Cache
// This uses Next.js's built-in caching system with proper cache tags
const getCachedForceCache = unstable_cache(
  async () => fetchFromApi(),
  ['api-data-force-cache'],
  {
    revalidate: false, // Never revalidate (force-cache)
    tags: ['api-data', 'force-cache'],
  }
);

const getCachedRevalidate10 = unstable_cache(
  async () => fetchFromApi(),
  ['api-data-revalidate-10'],
  {
    revalidate: 10, // Revalidate every 10 seconds
    tags: ['api-data', 'revalidate-10'],
  }
);

const getCachedRevalidate30 = unstable_cache(
  async () => fetchFromApi(),
  ['api-data-revalidate-30'],
  {
    revalidate: 30, // Revalidate every 30 seconds
    tags: ['api-data', 'revalidate-30'],
  }
);

// Production-ready server-side data fetching with Next.js Data Cache
export async function fetchDataWithStrategy(strategy: CacheStrategy): Promise<ApiData> {
  console.log(`[fetchDataWithStrategy] Strategy: ${strategy}`);
  
  switch (strategy) {
    case 'no-cache':
      console.log(`  ⚡ Fetching fresh (no-cache)`);
      return await fetchFromApi();
      
    case 'force-cache':
      console.log(`  📦 Using Next.js Data Cache (force-cache)`);
      return await getCachedForceCache();
      
    case 'revalidate-10':
      console.log(`  📦 Using Next.js Data Cache (revalidate: 10s)`);
      return await getCachedRevalidate10();
      
    case 'revalidate-30':
      console.log(`  📦 Using Next.js Data Cache (revalidate: 30s)`);
      return await getCachedRevalidate30();
      
    default:
      return await fetchFromApi();
  }
}

// Clear all cache entries using Next.js cache tags
export function clearAllCache() {
  console.log(`[clearAllCache] Revalidating all cache tags`);
  // Note: In production, you'd use revalidateTag from 'next/cache'
  // This is called from the Server Action which has access to revalidateTag
}
