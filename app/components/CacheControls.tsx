'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { clearCache } from '../actions';
import { CountdownTimer } from './CountdownTimer';

interface CacheControlsProps {
  strategy: string;
  cacheInfo: string;
  countdown: number | null;
  dataAge: number;
  fetchedAt: string;
  apiTimestamp: string;
}

export function CacheControls({
  strategy,
  cacheInfo,
  countdown,
  dataAge,
  fetchedAt,
  apiTimestamp,
}: CacheControlsProps) {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    
    // Force a completely new request by changing the URL
    const timestamp = Date.now();
    router.push(`/?strategy=${strategy}&t=${timestamp}`);
    
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleClearCache = async () => {
    setIsClearing(true);
    
    await clearCache();
    
    // Force a completely new request
    const timestamp = Date.now();
    router.push(`/?strategy=${strategy}&t=${timestamp}`);
    
    setTimeout(() => setIsClearing(false), 500);
  };

  const isLoading = isRefreshing || isClearing;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh Page'}
        </button>
        <button
          onClick={handleClearCache}
          disabled={isLoading}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isClearing ? 'Clearing...' : 'Clear Cache'}
        </button>
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 text-center">
            {cacheInfo}
          </p>
        </div>
        
        <CountdownTimer countdown={countdown} />
        
        {isClient && (
          <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 text-center">
            Server Components | 
            Data age: {dataAge.toFixed(1)}s |
            Last Updated: {new Date(apiTimestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}
