import { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30';

export interface ApiData {
  value: number;
  timestamp: string;
  message: string;
}

export function useCacheData(cacheStrategy: CacheStrategy) {
  const queryClient = useQueryClient();
  const [fetchCount, setFetchCount] = useState(0);
  const [currentData, setCurrentData] = useState<ApiData | null>(null);
  const [previousData, setPreviousData] = useState<ApiData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dataUpdatedAt, setDataUpdatedAt] = useState(Date.now());

  const queryKey = useMemo(() => ['apiData', cacheStrategy], [cacheStrategy]);

  const getStaleTime = () => {
    switch (cacheStrategy) {
      case 'no-cache':
        return 0;
      case 'force-cache':
        return Infinity;
      case 'revalidate-10':
        return 10 * 1000;
      case 'revalidate-30':
        return 30 * 1000;
      default:
        return 0;
    }
  };

  const queryFn = async () => {
    setFetchCount(prev => prev + 1);
    
    const response = await fetch('/api/data', {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error('Failed to fetch data');
    }
    return response.json() as Promise<ApiData>;
  };

  const handleFetch = async () => {
    if (currentData) {
      setPreviousData(currentData);
    }

    setIsLoading(true);

    try {
      let data: ApiData;

      if (cacheStrategy === 'no-cache') {
        await queryClient.invalidateQueries({ queryKey });
        data = await queryClient.fetchQuery({
          queryKey,
          queryFn,
          staleTime: 0,
        });
      } else {
        const cachedData = queryClient.getQueryData<ApiData>(queryKey);
        const queryState = queryClient.getQueryState(queryKey);
        const staleTime = getStaleTime();
        
        if (cachedData && queryState) {
          const now = Date.now();
          const dataAge = now - (queryState.dataUpdatedAt || 0);
          const isStale = staleTime !== Infinity && dataAge > staleTime;
          
          if (isStale) {
            await queryClient.invalidateQueries({ queryKey });
            data = await queryClient.fetchQuery({
              queryKey,
              queryFn,
              staleTime,
            });
          } else {
            data = cachedData;
          }
        } else {
          data = await queryClient.fetchQuery({
            queryKey,
            queryFn,
            staleTime,
          });
        }
      }
      
      setCurrentData(data);
      const queryState = queryClient.getQueryState(queryKey);
      setDataUpdatedAt(queryState?.dataUpdatedAt || Date.now());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCache = () => {
    queryClient.removeQueries({ queryKey: ['apiData'] });
    if (currentData) {
      setPreviousData(currentData);
    }
    setCurrentData(null);
    setFetchCount(0);
  };

  const getCacheInfo = () => {
    if (!currentData) {
      return 'No data fetched yet';
    }

    if (isLoading) {
      return 'Checking cache and fetching if needed...';
    }

    const queryState = queryClient.getQueryState(queryKey);
    const now = Date.now();
    const timeSinceFetch = queryState?.dataUpdatedAt 
      ? (now - queryState.dataUpdatedAt) / 1000 
      : (now - dataUpdatedAt) / 1000;
    const staleTime = getStaleTime();
    
    if (staleTime === Infinity) {
      return `Using cached data (${timeSinceFetch.toFixed(1)}s old, cached forever)`;
    } else if (staleTime === 0) {
      return `Fresh data fetched (no cache enabled)`;
    } else {
      const remainingTime = (staleTime / 1000) - timeSinceFetch;
      if (remainingTime > 0) {
        return `Cache is fresh (${timeSinceFetch.toFixed(1)}s old / ${(staleTime / 1000)}s limit - ${remainingTime.toFixed(1)}s remaining)`;
      } else {
        return `Cache expired (${timeSinceFetch.toFixed(1)}s > ${(staleTime / 1000)}s) - will fetch fresh on next click`;
      }
    }
  };

  return {
    fetchCount,
    currentData,
    previousData,
    isLoading,
    dataUpdatedAt,
    queryKey,
    handleFetch,
    clearCache,
    getCacheInfo,
    getStaleTime,
  };
}
