function WeatherSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="flex min-h-11 flex-col justify-center gap-2">
        <div className="h-3 w-3/4 max-w-48 rounded bg-neutral-200" />
        <div className="h-3 w-1/2 max-w-32 rounded bg-neutral-200" />
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-19 rounded-md bg-neutral-200" />
        ))}
      </div>
    </div>
  );
}

export default WeatherSkeleton;
