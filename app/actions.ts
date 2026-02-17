'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { clearAllCache } from '@/lib/data';

// Server action to manually clear cache (Clear Cache button)
export async function clearCache() {
  // Clear our manual cache
  clearAllCache();
  // Also revalidate Next.js cache
  revalidateTag('api-data');
  revalidatePath('/');
}
