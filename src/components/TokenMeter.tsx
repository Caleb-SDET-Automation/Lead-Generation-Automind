import { formatTokens } from "@/lib/format";

export function TokenMeter({ used, cap }: { used: number; cap: number }) {
  const unlimited = cap <= 0;
  const pct = unlimited ? 0 : Math.min(100, (used / cap) * 100);
  const tone =
    pct >= 100 ? "bg-danger" : pct >= 80 ? "bg-warn" : "bg-brand";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium tabular-nums">{formatTokens(used)}</span>
        <span className="text-muted tabular-nums">
          {unlimited ? "no cap" : `of ${formatTokens(cap)} tokens`}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted ring-1 ring-border"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={unlimited ? undefined : cap}
        aria-valuenow={used}
        aria-label="Token usage"
      >
        <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
      {!unlimited ? (
        <p className="mt-1.5 text-xs text-muted">
          {pct.toFixed(1)}% of workspace cap used
          {pct >= 100 ? " - runs are blocked until the cap is raised." : ""}
        </p>
      ) : null}
    </div>
  );
}
