import { CacheStrategy } from '../hooks/useCacheData';

interface CacheStrategySelectorProps {
  cacheStrategy: CacheStrategy;
  onStrategyChange: (strategy: CacheStrategy) => void;
}

export function CacheStrategySelector({ cacheStrategy, onStrategyChange }: CacheStrategySelectorProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">
        Select Caching Strategy
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => onStrategyChange('no-cache')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            cacheStrategy === 'no-cache'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          No Cache
        </button>
        <button
          onClick={() => onStrategyChange('force-cache')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            cacheStrategy === 'force-cache'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Force Cache
        </button>
        <button
          onClick={() => onStrategyChange('revalidate-10')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            cacheStrategy === 'revalidate-10'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Revalidate 10s
        </button>
        <button
          onClick={() => onStrategyChange('revalidate-30')}
          className={`px-4 py-3 rounded-lg font-medium transition-all ${
            cacheStrategy === 'revalidate-30'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Revalidate 30s
        </button>
      </div>
      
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
  );
}
