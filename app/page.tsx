import { fetchDataWithStrategy, CacheStrategy } from "@/lib/data";
import { CacheStrategySelector } from "./components/CacheStrategySelector";
import { CacheControls } from "./components/CacheControls";
import { DataDisplay } from "./components/DataDisplay";

interface PageProps {
  searchParams: Promise<{ strategy?: string; t?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const strategy = (params.strategy || "no-cache") as CacheStrategy;

  // Server-side data fetching with caching
  const data = await fetchDataWithStrategy(strategy);

  // Calculate cache information
  const now = Date.now();
  const apiTime = new Date(data.timestamp).getTime();

  // Determine if data was freshly fetched or served from cache
  // If API timestamp is recent (< 3 seconds), it was just generated = FRESH
  // If API timestamp is old, it's cached data from before = CACHED
  const apiAge = (now - apiTime) / 1000; // How old is the data from the API
  const isFresh = apiAge < 3; // Fresh if API data was generated within last 3 seconds

  // For display purposes
  const dataAge = apiAge;

  // Determine revalidation time for countdown
  let revalidateSeconds = 0;
  if (strategy === "revalidate-10") revalidateSeconds = 10;
  if (strategy === "revalidate-30") revalidateSeconds = 30;

  // Calculate countdown (needs to be done client-side for real-time updates)
  // Pass null initially, client component will handle it
  const countdown =
    revalidateSeconds > 0 ? revalidateSeconds - Math.floor(dataAge) : null;

  // Get cache info text
  const getCacheInfoText = () => {
    if (strategy === "no-cache") {
      return "No caching - always fetches fresh data";
    } else if (strategy === "force-cache") {
      return isFresh
        ? "Just cached - will never expire"
        : `Cached data (${dataAge.toFixed(1)}s old) - will never expire`;
    } else if (strategy === "revalidate-10" || strategy === "revalidate-30") {
      const maxAge = revalidateSeconds;
      if (isFresh) {
        return `Fresh data - will be cached for ${maxAge} seconds`;
      } else if (dataAge < maxAge) {
        return `Serving from cache (${dataAge.toFixed(1)}s old, max ${maxAge}s)`;
      } else {
        return `Cache expired (${dataAge.toFixed(1)}s old, max ${maxAge}s)`;
      }
    }
    return "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Next.js Caching Demo
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Server-Side Caching with Next.js Server Components
        </p>

        <CacheStrategySelector currentStrategy={strategy} />

        <CacheControls
          strategy={strategy}
          cacheInfo={getCacheInfoText()}
          countdown={countdown}
          dataAge={dataAge}
          fetchedAt={data.fetchedAt}
          apiTimestamp={data.timestamp}
        />

        <DataDisplay data={data} isFresh={isFresh} />
      </div>
    </div>
  );
}

// For static site generation (optional)
export function generateStaticParams() {
  return [
    { strategy: "no-cache" },
    { strategy: "force-cache" },
    { strategy: "revalidate-10" },
    { strategy: "revalidate-30" },
  ];
}
