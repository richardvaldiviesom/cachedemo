'use server';

import { fetchDataWithStrategy, CacheStrategy } from '@/lib/data';

// Server action to fetch data with Next.js 'use cache' directive
export async function fetchData(strategy: CacheStrategy) {
  console.log(`[Server Action] fetchData called with strategy: ${strategy}`);
  const data = await fetchDataWithStrategy(strategy);
  return data;
}

// Server action to manually clear all cached entries using cache tags
export async function clearCache() {
  console.log(`[Server Action] clearCache - Invalidating all cache tags`);
  
  const { revalidateTag } = await import('next/cache');
  
  // Next.js 16 requires 2 arguments: (tag, profile)
  // Using 'max' profile for stale-while-revalidate semantics (recommended)
  revalidateTag('api-data', 'max');
  revalidateTag('force-cache', 'max');
  revalidateTag('revalidate-10', 'max');
  revalidateTag('revalidate-30', 'max');
}
