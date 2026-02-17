import { CountdownTimer } from './CountdownTimer';

interface CacheControlsProps {
  isLoading: boolean;
  fetchCount: number;
  cacheInfo: string;
  countdown: number | null;
  dataUpdatedAt: number;
  hasData: boolean;
  onFetch: () => void;
  onClearCache: () => void;
}

export function CacheControls({
  isLoading,
  fetchCount,
  cacheInfo,
  countdown,
  dataUpdatedAt,
  hasData,
  onFetch,
  onClearCache,
}: CacheControlsProps) {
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
        
        {hasData && (
          <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 text-center">
            React Query: ensureQueryData() | 
            Last Updated: {new Date(dataUpdatedAt).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}
