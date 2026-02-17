import { ApiData } from '../hooks/useCacheData';

interface DataDisplayProps {
  currentData: ApiData | null;
  previousData: ApiData | null;
}

export function DataDisplay({ currentData, previousData }: DataDisplayProps) {
  const hasChanged = currentData && previousData && 
    (currentData.value !== previousData.value);

  if (!currentData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 text-center">
        <p className="text-gray-600 mb-2">
          Select a caching strategy and click &quot;Fetch Data&quot; to begin
        </p>
        <p className="text-sm text-gray-500">
          This demo uses React Query&apos;s built-in caching with different staleTime values
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Current Data Display */}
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
    </>
  );
}
