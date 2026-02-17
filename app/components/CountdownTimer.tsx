interface CountdownTimerProps {
  countdown: number | null;
}

export function CountdownTimer({ countdown }: CountdownTimerProps) {
  if (countdown === null) {
    return null;
  }

  return (
    <div className={`p-4 rounded-lg border-2 transition-all ${
      countdown === 0 
        ? 'bg-green-50 border-green-400 animate-pulse' 
        : 'bg-yellow-50 border-yellow-300'
    }`}>
      <div className="text-center">
        {countdown === 0 ? (
          <div>
            <p className="text-lg font-bold text-green-700 mb-1">
              ✅ Ready to Refresh!
            </p>
            <p className="text-sm text-green-600">
              Cache has expired. Next click will fetch fresh data.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-600 mb-1">
              Cache expires in:
            </p>
            <p className="text-3xl font-bold text-indigo-600 font-mono">
              {countdown}s
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
