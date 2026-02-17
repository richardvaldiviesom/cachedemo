import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CacheStrategy } from './useCacheData';

export function useCountdown(
  cacheStrategy: CacheStrategy,
  currentData: unknown,
  dataUpdatedAt: number,
  queryKey: unknown[]
) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!currentData) {
      setCountdown(null);
      return;
    }

    let staleTime: number;
    switch (cacheStrategy) {
      case 'no-cache':
        staleTime = 0;
        break;
      case 'force-cache':
        staleTime = Infinity;
        break;
      case 'revalidate-10':
        staleTime = 10 * 1000;
        break;
      case 'revalidate-30':
        staleTime = 30 * 1000;
        break;
      default:
        staleTime = 0;
    }
    
    if (staleTime === 0 || staleTime === Infinity) {
      setCountdown(null);
      return;
    }

    const interval = setInterval(() => {
      const queryState = queryClient.getQueryState(queryKey);
      const now = Date.now();
      const dataAge = queryState?.dataUpdatedAt 
        ? now - queryState.dataUpdatedAt
        : now - dataUpdatedAt;
      
      const remainingMs = staleTime - dataAge;
      const remainingSeconds = Math.max(0, Math.floor(remainingMs / 1000));
      
      setCountdown(remainingSeconds);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentData, dataUpdatedAt, cacheStrategy, queryClient, queryKey]);

  return countdown;
}
