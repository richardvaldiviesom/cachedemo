'use client';

import { useState, useRef } from 'react';

type CacheStrategy = 'no-cache' | 'force-cache' | 'revalidate-10' | 'revalidate-30';

interface ApiData {
  value: number;
  timestamp: string;
  message: string;
}

interface CacheEntry {
  data: ApiData;
  cachedAt: number;
}

export default function Home() {
  const [cacheStrategy, setCacheStrategy] = useState<CacheStrategy>('no-cache');
  const [currentData, setCurrentData] = useState<ApiData | null>(null);
  const [previousData, setPreviousData] = useState<ApiData | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchCount, setFetchCount] = useState(0);
  const [cacheInfo, setCacheInfo] = useState<string>('');
  
  // Use ref to persist cache across renders
  const cacheRef = useRef<CacheEntry | null>(null);

  const clearCache = () => {
    cacheRef.current = null;
    setCacheInfo('Cache cleared');
    setPreviousData(currentData);
    setCurrentData(null);
  };

  const fetchData = async () => {
    setLoading(true);
    
    const now = Date.now();
    let shouldFetch = true;
    let usingCached = false;
    
    // Check if we should use cached data
    if (cacheRef.current) {
      const timeSinceCached = (now - cacheRef.current.cachedAt) / 1000; // in seconds
      
      switch (cacheStrategy) {
        case 'no-cache':
          shouldFetch = true;
          setCacheInfo('No cache - fetching fresh data');
          break;
        case 'force-cache':
          shouldFetch = false;
          usingCached = true;
          setCacheInfo(`Using cached data (${timeSinceCached.toFixed(1)}s old)`);
          break;
        case 'revalidate-10':
          if (timeSinceCached < 10) {
            shouldFetch = false;
            usingCached = true;
            setCacheInfo(`Using cache (${timeSinceCached.toFixed(1)}s / 10s)`);
          } else {
            setCacheInfo(`Cache expired (${timeSinceCached.toFixed(1)}s > 10s) - fetching fresh`);
          }
          break;
        case 'revalidate-30':
          if (timeSinceCached < 30) {
            shouldFetch = false;
            usingCached = true;
            setCacheInfo(`Using cache (${timeSinceCached.toFixed(1)}s / 30s)`);
          } else {
            setCacheInfo(`Cache expired (${timeSinceCached.toFixed(1)}s > 30s) - fetching fresh`);
          }
          break;
      }
    } else {
      setCacheInfo('No cached data - fetching fresh');
    }
    
    try {
      let data: ApiData;
      
      if (!shouldFetch && usingCached && cacheRef.current) {
        // Use cached data
        data = cacheRef.current.data;
      } else {
        // Fetch fresh data
        const response = await fetch('/api/data', {
          cache: 'no-store', // Always get fresh data from server
        });
        data = await response.json();
        
        // Update cache
        cacheRef.current = {
          data,
          cachedAt: Date.now(),
        };
        
        setFetchCount(prev => prev + 1);
      }
      
      setPreviousData(currentData);
      setCurrentData(data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setCacheInfo('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const hasChanged = currentData && previousData && 
    (currentData.value !== previousData.value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          Next.js Caching Demo
        </h1>
        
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
                '🔄 Always fetch fresh data from the server'}
              {cacheStrategy === 'force-cache' && 
                '💾 Use cached data if available, never revalidate'}
              {cacheStrategy === 'revalidate-10' && 
                '⏱️ Cache for 10 seconds, then fetch fresh data'}
              {cacheStrategy === 'revalidate-30' && 
                '⏱️ Cache for 30 seconds, then fetch fresh data'}
            </p>
          </div>
        </div>

        {/* Fetch Button */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Fetching...' : 'Fetch Data'}
            </button>
            <button
              onClick={clearCache}
              disabled={loading}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear Cache
            </button>
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-center text-sm text-gray-600">
              Actual API calls: <span className="font-semibold">{fetchCount}</span>
            </p>
            {cacheInfo && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 text-center">
                  {cacheInfo}
                </p>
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
            <p className="text-gray-600">
              Select a caching strategy and click "Fetch Data" to begin
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
