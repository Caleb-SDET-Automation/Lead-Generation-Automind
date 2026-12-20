export function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="space-y-3" role="status" aria-label={label}>
      <div className="h-4 w-1/3 animate-pulse rounded bg-surface-muted" />
      <div className="h-24 animate-pulse rounded bg-surface-muted" />
      <div className="h-24 animate-pulse rounded bg-surface-muted" />
    </div>
  );
}
