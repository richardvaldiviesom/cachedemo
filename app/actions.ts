'use server';

import { revalidateTag } from 'next/cache';
import { fetchDataWithStrategy, CacheStrategy } from '@/lib/data';

// Server action to fetch data with Next.js Data Cache
export async function fetchData(strategy: CacheStrategy) {
  console.log(`[Server Action] fetchData called with strategy: ${strategy}`);
  const data = await fetchDataWithStrategy(strategy);
  return data;
}

// Server action to manually clear all Next.js Data Cache entries
export async function clearCache() {
  console.log(`[Server Action] clearCache - Revalidating all cache tags`);
  
  // Revalidate all cache tags to clear Next.js Data Cache
  revalidateTag('api-data');
  revalidateTag('force-cache');
  revalidateTag('revalidate-10');
  revalidateTag('revalidate-30');
}
