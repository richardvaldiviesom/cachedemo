'use client';

import { useState } from 'react';
import { CacheStrategySelector } from './components/CacheStrategySelector';
import { CacheControls } from './components/CacheControls';
import { DataDisplay } from './components/DataDisplay';
import { useCacheData, CacheStrategy } from './hooks/useCacheData';
import { useCountdown } from './hooks/useCountdown';

export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState<CacheStrategy>('no-cache');

  const {
    fetchCount,
    currentData,
    previousData,
    isLoading,
    dataUpdatedAt,
    queryKey,
    handleFetch,
    clearCache,
    getCacheInfo,
  } = useCacheData(cacheStrategy);

  const countdown = useCountdown(cacheStrategy, currentData, dataUpdatedAt, queryKey);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Next.js Caching Demo
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Powered by React Query (TanStack Query)
        </p>
        
        <CacheStrategySelector 
          cacheStrategy={cacheStrategy}
          onStrategyChange={setCacheStrategy}
        />

        <CacheControls
          isLoading={isLoading}
          fetchCount={fetchCount}
          cacheInfo={getCacheInfo()}
          countdown={countdown}
          dataUpdatedAt={dataUpdatedAt}
          hasData={!!currentData}
          onFetch={handleFetch}
          onClearCache={clearCache}
        />

        <DataDisplay
          currentData={currentData}
          previousData={previousData}
        />
      </div>
    </div>
  );
}
