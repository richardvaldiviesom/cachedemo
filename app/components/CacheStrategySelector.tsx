'use client';

import { useRouter } from 'next/navigation';
import { CacheStrategy } from '@/lib/data';

interface CacheStrategySelectorProps {
  currentStrategy: CacheStrategy;
}

export function CacheStrategySelector({ currentStrategy }: CacheStrategySelectorProps) {
  const router = useRouter();

  const handleStrategyChange = (strategy: CacheStrategy) => {
    router.push(`/?strategy=${strategy}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">
        Select Caching Strategy
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => handleStrategyChange('no-cache')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            currentStrategy === 'no-cache'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          No Cache
        </button>
        <button
          onClick={() => handleStrategyChange('force-cache')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            currentStrategy === 'force-cache'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Force Cache
        </button>
        <button
          onClick={() => handleStrategyChange('revalidate-10')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            currentStrategy === 'revalidate-10'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Revalidate 10s
        </button>
        <button
          onClick={() => handleStrategyChange('revalidate-30')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            currentStrategy === 'revalidate-30'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Revalidate 30s
        </button>
      </div>
      
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-gray-700">
          {currentStrategy === 'no-cache' && 
            '🔄 Always fetch fresh data'}
          {currentStrategy === 'force-cache' && 
            '💾 Cache forever, never revalidate'}
          {currentStrategy === 'revalidate-10' && 
            '⏱️ Cache for 10 seconds'}
          {currentStrategy === 'revalidate-30' && 
            '⏱️ Cache for 30 seconds'}
        </p>
      </div>
    </div>
  );
}
