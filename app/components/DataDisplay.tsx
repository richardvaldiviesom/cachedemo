import { ApiData } from '@/lib/data';

interface DataDisplayProps {
  data: ApiData;
  isFresh: boolean;
}

export function DataDisplay({ data, isFresh }: DataDisplayProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-700">
          Current Data
        </h2>
        {isFresh ? (
          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
            ✓ Fresh Data
          </span>
        ) : (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
            📦 Cached Data
          </span>
        )}
      </div>
      <div className="space-y-3">
        <div className="flex justify-between p-3 bg-gray-50 rounded">
          <span className="font-medium text-gray-700">Value:</span>
          <span className="text-2xl font-bold text-indigo-600">
            {data.value}
          </span>
        </div>
        <div className="flex justify-between p-3 bg-gray-50 rounded">
          <span className="font-medium text-gray-700">API Timestamp:</span>
          <span className="text-sm text-gray-600 font-mono">
            {new Date(data.timestamp).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between p-3 bg-gray-50 rounded">
          <span className="font-medium text-gray-700">Fetched At:</span>
          <span className="text-sm text-gray-600 font-mono">
            {new Date(data.fetchedAt).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between p-3 bg-gray-50 rounded">
          <span className="font-medium text-gray-700">Message:</span>
          <span className="text-sm text-gray-600">
            {data.message}
          </span>
        </div>
      </div>
    </div>
  );
}
