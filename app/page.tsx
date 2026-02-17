'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30';

interface ApiData {
  value: number;
  timestamp: string;
  message: string;
}

export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState<CacheStrategy>('no-cache');
  const [previousData, setPreviousData] = useState<ApiData | null>(null);
  const queryClient = useQueryClient();

  // Determine staleTime based on cache strategy
  const getStaleTime = () => {
    switch (cacheStrategy) {
      case 'no-cache':
        return 0; // Always stale, always refetch
      case 'force-cache':
        return Infinity; // Never stale, never refetch
      case 'revalidate-10':
        return 10 * 1000; // Stale after 10 seconds
      case 'revalidate-30':
        return 30 * 1000; // Stale after 30 seconds
      default:
        return 0;
    }
  };

  // Track fetch count and current data
  const [fetchCount, setFetchCount] = useState(0);
  const [currentData, setCurrentData] = useState<ApiData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dataUpdatedAt, setDataUpdatedAt] = useState(Date.now());
  const [countdown, setCountdown] = useState<number | null>(null);

  // Define the query configuration
  const queryKey = useMemo(() => ['apiData', cacheStrategy], [cacheStrategy]);
  const queryFn = async () => {
    // Increment counter when actual fetch happens
    setFetchCount(prev => prev + 1);
    
    const response = await fetch('/api/data', {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error('Failed to fetch data');
    }
    return response.json() as Promise<ApiData>;
  };

  // Live countdown timer
  useEffect(() => {
    if (!currentData) {
      setCountdown(null);
      return;
    }

    // Inline staleTime calculation to avoid dependency issues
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
    
    // No countdown for these strategies
    if (staleTime === 0 || staleTime === Infinity) {
      setCountdown(null);
      return;
    }

    // Update countdown every second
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

  const handleFetch = async () => {
    // Store previous data before fetching
    if (currentData) {
      setPreviousData(currentData);
    }

    setIsLoading(true);

    try {
      let data: ApiData;

      if (cacheStrategy === 'no-cache') {
        // For no-cache: always fetch fresh
        await queryClient.invalidateQueries({ queryKey });
        data = await queryClient.fetchQuery({
          queryKey,
          queryFn,
          staleTime: 0,
        });
      } else {
        // Check if we have cached data and if it's stale
        const cachedData = queryClient.getQueryData<ApiData>(queryKey);
        const queryState = queryClient.getQueryState(queryKey);
        const staleTime = getStaleTime();
        
        if (cachedData && queryState) {
          const now = Date.now();
          const dataAge = now - (queryState.dataUpdatedAt || 0);
          const isStale = staleTime !== Infinity && dataAge > staleTime;
          
          if (isStale) {
            // Data is stale, fetch fresh
            await queryClient.invalidateQueries({ queryKey });
            data = await queryClient.fetchQuery({
              queryKey,
              queryFn,
              staleTime,
            });
          } else {
            // Data is still fresh, use cache
            data = cachedData;
          }
        } else {
          // No cached data, fetch fresh
          data = await queryClient.fetchQuery({
            queryKey,
            queryFn,
            staleTime,
          });
        }
      }
      
      setCurrentData(data);
      
      // Get the actual timestamp from React Query state
      const queryState = queryClient.getQueryState(queryKey);
      setDataUpdatedAt(queryState?.dataUpdatedAt || Date.now());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCache = () => {
    // Remove all apiData queries regardless of cacheStrategy
    queryClient.removeQueries({ queryKey: ['apiData'] });
    if (currentData) {
      setPreviousData(currentData);
    }
    setCurrentData(null);
    setFetchCount(0);
  };

  // Calculate cache info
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

  const hasChanged = currentData && previousData && 
    (currentData.value !== previousData.value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Next.js Caching Demo
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Powered by React Query (TanStack Query)
        </p>
        
        {/* Cache Strategy Buttons */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Select Caching Strategy
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => setCacheStrategy('no-cache')}
              className={`px-4 py-3 rounded-lg font-medium transition-all ${
                cacheStrategy === 'no-cache'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              No Cache
            </button>
            <button
              onClick={() => setCacheStrategy('force-cache')}
              className={`px-4 py-3 rounded-lg font-medium transition-all ${
                cacheStrategy === 'force-cache'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Force Cache
            </button>
            <button
              onClick={() => setCacheStrategy('revalidate-10')}
              className={`px-4 py-3 rounded-lg font-medium transition-all ${
                cacheStrategy === 'revalidate-10'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Revalidate 10s
            </button>
            <button
              onClick={() => setCacheStrategy('revalidate-30')}
              className={`px-4 py-3 rounded-lg font-medium transition-all ${
                cacheStrategy === 'revalidate-30'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Revalidate 30s
            </button>
          </div>
          
          {/* Strategy Description */}
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
              {cacheStrategy === 'no-cache' && 
                '🔄 Always fetch fresh data (staleTime: 0)'}
              {cacheStrategy === 'force-cache' && 
                '💾 Cache forever, never revalidate (staleTime: Infinity)'}
              {cacheStrategy === 'revalidate-10' && 
                '⏱️ Cache for 10 seconds (staleTime: 10000ms)'}
              {cacheStrategy === 'revalidate-30' && 
                '⏱️ Cache for 30 seconds (staleTime: 30000ms)'}
            </p>
          </div>
        </div>

        {/* Fetch Button */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={handleFetch}
              disabled={isLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Checking cache...' : 'Fetch Data'}
            </button>
            <button
              onClick={clearCache}
              disabled={isLoading}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear Cache
            </button>
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-center text-sm text-gray-600">
              Actual API calls: <span className="font-semibold">{fetchCount}</span>
            </p>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 text-center">
                {getCacheInfo()}
              </p>
            </div>
            
            {/* Countdown Timer */}
            {countdown !== null && (
              <div className={`p-4 rounded-lg border-2 transition-all ${
                countdown === 0 
                  ? 'bg-green-50 border-green-400 animate-pulse' 
                  : 'bg-yellow-50 border-yellow-300'
              }`}>
                <div className="text-center">
                  {countdown === 0 ? (
                    <div>
                      <p className="text-lg font-bold text-green-700 mb-1">
                        ✅ Ready to Refresh!
                      </p>
                      <p className="text-sm text-green-600">
                        Cache has expired. Next click will fetch fresh data.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Cache expires in:
                      </p>
                      <p className="text-3xl font-bold text-indigo-600 font-mono">
                        {countdown}s
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {currentData && (
              <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 text-center">
                React Query: ensureQueryData() | 
                Last Updated: {new Date(dataUpdatedAt).toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {/* Current Data Display */}
        {currentData && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-700">
                Current Data
              </h2>
              {hasChanged && (
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                  ✓ Changed
                </span>
              )}
              {!hasChanged && previousData && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                  ⚠ Same as before (cached)
                </span>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="font-medium text-gray-700">Value:</span>
                <span className="text-2xl font-bold text-indigo-600">
                  {currentData.value}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="font-medium text-gray-700">Timestamp:</span>
                <span className="text-sm text-gray-600 font-mono">
                  {new Date(currentData.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="font-medium text-gray-700">Message:</span>
                <span className="text-sm text-gray-600">
                  {currentData.message}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Previous Data Display */}
        {previousData && (
          <div className="bg-gray-50 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-600 mb-4">
              Previous Data
            </h2>
            <div className="space-y-2 opacity-75">
              <div className="flex justify-between p-2 bg-white rounded">
                <span className="text-gray-600">Value:</span>
                <span className="font-semibold text-gray-700">
                  {previousData.value}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-white rounded">
                <span className="text-gray-600">Timestamp:</span>
                <span className="text-xs text-gray-500 font-mono">
                  {new Date(previousData.timestamp).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!currentData && (
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <p className="text-gray-600 mb-2">
              Select a caching strategy and click &quot;Fetch Data&quot; to begin
            </p>
            <p className="text-sm text-gray-500">
              This demo uses React Query&apos;s built-in caching with different staleTime values
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
