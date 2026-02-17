'use client';

import { useState, useEffect } from 'react';
import { CountdownTimer } from './CountdownTimer';

interface CacheControlsProps {
  strategy: string;
  cacheInfo: string;
  countdown: number | null;
  dataAge: number;
  apiTimestamp: string;
  isLoading: boolean;
  fetchCount: number;
  onFetch: () => void;
  onClearCache: () => void;
}

export function CacheControls({
  cacheInfo,
  countdown,
  apiTimestamp,
  isLoading,
  fetchCount,
  onFetch,
  onClearCache,
}: CacheControlsProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          onClick={onFetch}
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Checking cache...' : 'Fetch Data'}
        </button>
        <button
          onClick={onClearCache}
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
            {cacheInfo}
          </p>
        </div>
        
        <CountdownTimer countdown={countdown} />
        
        {isClient && (
          <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 text-center">
            Server Actions: fetchDataWithStrategy() | 
            Last Updated: {new Date(apiTimestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}
