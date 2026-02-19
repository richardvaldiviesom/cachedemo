'use client';

import { useState, useEffect } from 'react';
import { CacheStrategySelector } from './components/CacheStrategySelector';
import { CacheControls } from './components/CacheControls';
import { DataDisplay } from './components/DataDisplay';
import { fetchData, clearCache as clearCacheAction } from './actions';
import type { ApiData, CacheStrategy } from '@/lib/data';

export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState<CacheStrategy>('no-cache');
  const [currentData, setCurrentData] = useState<ApiData | null>(null);
  const [previousData, setPreviousData] = useState<ApiData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchCount, setFetchCount] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component is mounted on client before using Date
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update countdown timer
  useEffect(() => {
    if (!currentData) {
      setCountdown(null);
      return;
    }

    const updateCountdown = () => {
      const now = Date.now();
      const apiTime = new Date(currentData.timestamp).getTime();
      const dataAge = (now - apiTime) / 1000;

      if (cacheStrategy === 'revalidate-10') {
        const remaining = 10 - Math.floor(dataAge);
        setCountdown(remaining > 0 ? remaining : null);
      } else if (cacheStrategy === 'revalidate-30') {
        const remaining = 30 - Math.floor(dataAge);
        setCountdown(remaining > 0 ? remaining : null);
      } else {
        setCountdown(null);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [currentData, cacheStrategy]);

  const handleFetch = async () => {
    setIsLoading(true);
    console.log(`\n[Client] Fetch Data clicked - Strategy: ${cacheStrategy}`);
    
    try {
      const data = await fetchData(cacheStrategy);
      console.log(`[Client] Data received:`, data);
      
      setPreviousData(currentData);
      setCurrentData(data);
      setFetchCount(prev => prev + 1);
    } catch (error) {
      console.error('[Client] Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = async () => {
    setIsLoading(true);
    console.log(`[Client] Clear Cache clicked`);
    
    try {
      await clearCacheAction();
      setPreviousData(null);
      setCurrentData(null);
      setFetchCount(0);
    } catch (error) {
      console.error('[Client] Error clearing cache:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate if data is fresh or cached (only on client after mount)
  const isFresh = currentData && isMounted ? (() => {
    const now = Date.now();
    const apiTime = new Date(currentData.timestamp).getTime();
    const apiAge = (now - apiTime) / 1000;
    return apiAge < 3; // Fresh if API data was generated within last 3 seconds
  })() : true;

  // Get cache info text
  const getCacheInfo = () => {
    if (!currentData || !isMounted) return 'Click "Fetch Data" to begin';
    
    const now = Date.now();
    const apiTime = new Date(currentData.timestamp).getTime();
    const dataAge = (now - apiTime) / 1000;

    if (cacheStrategy === 'no-cache') {
      return 'No caching - always fetches fresh data';
    } else if (cacheStrategy === 'force-cache') {
      return isFresh 
        ? 'Just cached - will never expire'
        : `Cached data (${dataAge.toFixed(1)}s old) - will never expire`;
    } else if (cacheStrategy === 'revalidate-10' || cacheStrategy === 'revalidate-30') {
      const maxAge = cacheStrategy === 'revalidate-10' ? 10 : 30;
      if (isFresh) {
        return `Fresh data - will be cached for ${maxAge} seconds`;
      } else if (dataAge < maxAge) {
        return `Serving from cache (${dataAge.toFixed(1)}s old, max ${maxAge}s)`;
      } else {
        return `Cache expired (${dataAge.toFixed(1)}s old, max ${maxAge}s)`;
      }
    }
    return '';
  };

  // Determine badge: "Changed" if value is different from previous, "Same as before" if value is same
  const showChanged: boolean = 
    previousData === null ? true : 
    currentData === null ? false :
    currentData.value !== previousData.value;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Next.js Caching Demo
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Server-Side Caching with Server Actions
        </p>

        <CacheStrategySelector 
          currentStrategy={cacheStrategy}
          onStrategyChange={setCacheStrategy}
        />

        <CacheControls
          strategy={cacheStrategy}
          cacheInfo={getCacheInfo()}
          countdown={countdown}
          dataAge={currentData && isMounted ? (Date.now() - new Date(currentData.timestamp).getTime()) / 1000 : 0}
          apiTimestamp={currentData?.timestamp || (isMounted ? new Date().toISOString() : '')}
          isLoading={isLoading}
          fetchCount={fetchCount}
          onFetch={handleFetch}
          onClearCache={handleClearCache}
        />

        {currentData ? (
          <DataDisplay 
            data={currentData} 
            isFresh={showChanged}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <p className="text-gray-600 mb-2">
              Select a caching strategy and click &quot;Fetch Data&quot; to begin
            </p>
            <p className="text-sm text-gray-500">
              This demo uses Server Actions with server-side caching
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
