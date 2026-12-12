export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-surface-container-high rounded-lg" />
      <div className="h-10 w-full bg-surface-container-high rounded-xl" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-16 w-full bg-surface-container-high rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 bg-surface-container-high rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 bg-surface-container-high rounded-xl" />
        <div className="h-24 bg-surface-container-high rounded-xl" />
        <div className="h-24 bg-surface-container-high rounded-xl" />
      </div>
      <div className="h-64 w-full bg-surface-container-high rounded-xl" />
    </div>
  );
}

export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-5 max-w-2xl animate-pulse">
      <div className="h-8 w-48 bg-surface-container-high rounded-lg" />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-28 bg-surface-container-high rounded" />
          <div className="h-11 w-full bg-surface-container-high rounded-xl" />
        </div>
      ))}
      <div className="h-11 w-36 bg-surface-container-high rounded-xl" />
    </div>
  );
}
