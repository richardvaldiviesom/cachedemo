interface CountdownTimerProps {
  countdown: number | null;
}

export function CountdownTimer({ countdown }: CountdownTimerProps) {
  if (countdown === null || countdown <= 0) {
    return null;
  }

  return (
    <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
      <p className="text-sm text-yellow-800 text-center font-medium">
        ⏱️ Cache refreshes in: {countdown}s
      </p>
    </div>
  );
}
