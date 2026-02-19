import { cacheLife, cacheTag } from 'next/cache';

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

// Force cache - cached indefinitely
async function getCachedForceCache(): Promise<ApiData> {
  'use cache';
  cacheTag('api-data', 'force-cache');
  cacheLife({
    stale: 31536000, // 1 year in seconds
    revalidate: 31536000, // 1 year in seconds
    expire: 31536000, // 1 year in seconds
  });
  
  console.log('  [force-cache] Executing cached function');
  return await fetchFromApi();
}

// Revalidate every 10 seconds
async function getCachedRevalidate10(): Promise<ApiData> {
  'use cache';
  cacheTag('api-data', 'revalidate-10');
  cacheLife({
    stale: 10, // Browser considers data stale after 10s
    revalidate: 10, // Server revalidates after 10s
    expire: 3600, // Hard expiry after 1 hour
  });
  
  console.log('  [revalidate-10] Executing cached function');
  return await fetchFromApi();
}

// Revalidate every 30 seconds
async function getCachedRevalidate30(): Promise<ApiData> {
  'use cache';
  cacheTag('api-data', 'revalidate-30');
  cacheLife({
    stale: 30, // Browser considers data stale after 30s
    revalidate: 30, // Server revalidates after 30s
    expire: 3600, // Hard expiry after 1 hour
  });
  
  console.log('  [revalidate-30] Executing cached function');
  return await fetchFromApi();
}

// Production-ready server-side data fetching with Next.js 'use cache' directive
export async function fetchDataWithStrategy(strategy: CacheStrategy): Promise<ApiData> {
  console.log(`[fetchDataWithStrategy] Strategy: ${strategy}`);
  
  switch (strategy) {
    case 'no-cache':
      console.log('  ⚡ Fetching fresh (no-cache)');
      return await fetchFromApi();
      
    case 'force-cache':
      console.log('  📦 Using cached version (force-cache)');
      return await getCachedForceCache();
      
    case 'revalidate-10':
      console.log('  📦 Using cached version (revalidate: 10s)');
      return await getCachedRevalidate10();
      
    case 'revalidate-30':
      console.log('  📦 Using cached version (revalidate: 30s)');
      return await getCachedRevalidate30();
      
    default:
      return await fetchFromApi();
  }
}
