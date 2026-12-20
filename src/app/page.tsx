import Link from "next/link";
import { Suspense } from "react";
import { formatDistanceToNow } from "date-fns";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { TokenMeter } from "@/components/TokenMeter";
import prisma from "@/lib/db";
import { DRAFT_STATUSES, formatTokens } from "@/lib/format";
import { LEAD_STAGES, LEAD_STAGE_LABELS } from "@/lib/leads";
import { ensureDefaultWorkspace } from "@/lib/workspace";
import { FIRST_WEEK_ROUTE, getSkill } from "../../skills/catalog";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Start with the first-week route, review drafts, and keep an eye on spend. Everything here is a draft for a human to approve and paste manually."
      />
      <Suspense fallback={<Loading />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

async function DashboardContent() {
  const workspace = await ensureDefaultWorkspace();
  const [recentRuns, draftGroups, leadGroups] = await Promise.all([
    prisma.run.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.draft.groupBy({
      by: ["status"],
      where: { workspaceId: workspace.id },
      _count: { _all: true },
    }),
    prisma.lead.groupBy({
      by: ["stage"],
      where: { workspaceId: workspace.id },
      _count: { _all: true },
    }),
  ]);

  const draftCounts = new Map(draftGroups.map((g) => [g.status, g._count._all]));
  const leadCounts = new Map(leadGroups.map((g) => [g.stage, g._count._all]));
  const totalLeads = leadGroups.reduce((n, g) => n + g._count._all, 0);
  const route = FIRST_WEEK_ROUTE.map((n) => getSkill(n)).filter(
    (s): s is NonNullable<typeof s> => !!s,
  );

  return (
    <div className="space-y-10">
      <section aria-labelledby="route-h">
        <h2 id="route-h" className="section-title">First-week route</h2>
        <ol className="panel mt-3 divide-y divide-border">
          {route.map((s, i) => (
            <li key={s.number} className="flex items-center gap-4 px-4 py-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-strong">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/skills/${s.number}`} className="link">
                  {String(s.number).padStart(2, "0")} {s.name}
                </Link>
                <p className="truncate text-sm text-muted">{s.description}</p>
              </div>
              <span className="hidden text-xs text-muted sm:block">{s.department}</span>
              <StatusBadge kind="wave" value={s.wave} />
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="tokens-h">
          <h2 id="tokens-h" className="section-title">Token usage vs cap</h2>
          <div className="panel mt-3 p-4">
            <TokenMeter used={workspace.tokensUsed} cap={workspace.tokenCap} />
            <p className="mt-3 text-xs text-muted">
              Workspace: {workspace.name} · context v{workspace.context.version}
            </p>
          </div>
        </section>

        <section aria-labelledby="drafts-h">
          <div className="flex items-baseline justify-between">
            <h2 id="drafts-h" className="section-title">Drafts by status</h2>
            <Link href="/drafts" className="link text-sm">Open drafts</Link>
          </div>
          <div className="panel mt-3 grid grid-cols-3 divide-x divide-border">
            {DRAFT_STATUSES.map((s) => (
              <Link
                key={s}
                href={`/drafts?status=${s}`}
                className="px-4 py-3 hover:bg-surface-muted"
              >
                <div className="text-2xl font-semibold tabular-nums">
                  {draftCounts.get(s) ?? 0}
                </div>
                <div className="mt-1"><StatusBadge kind="draft" value={s} /></div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="leads-h">
        <div className="flex items-baseline justify-between">
          <h2 id="leads-h" className="section-title">
            Lead stages ({totalLeads} total)
          </h2>
          <Link href="/leads" className="link text-sm">Open lead log</Link>
        </div>
        <div className="panel mt-3 grid grid-cols-3 divide-x divide-y divide-border sm:grid-cols-6 sm:divide-y-0">
          {LEAD_STAGES.map((s) => (
            <div key={s} className="px-4 py-3">
              <div className="text-2xl font-semibold tabular-nums">
                {leadCounts.get(s) ?? 0}
              </div>
              <div className="mt-1 text-xs text-muted">{LEAD_STAGE_LABELS[s]}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="runs-h">
        <h2 id="runs-h" className="section-title">Recent runs</h2>
        <div className="mt-3">
          {recentRuns.length === 0 ? (
            <EmptyState title="No runs yet">
              Try the first-week route above, starting with{" "}
              <Link href={`/skills/${FIRST_WEEK_ROUTE[0]}`} className="link">
                ICP Builder
              </Link>
              .
            </EmptyState>
          ) : (
            <div className="panel overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Model</th>
                    <th className="text-right">Tokens</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRuns.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/skills/${r.skillNumber}`} className="link">
                          {String(r.skillNumber).padStart(2, "0")} {r.skillName}
                        </Link>
                      </td>
                      <td className="text-muted">{r.model}</td>
                      <td className="text-right tabular-nums">
                        {formatTokens(r.inputTokens + r.outputTokens)}
                      </td>
                      <td className="text-muted whitespace-nowrap">
                        {formatDistanceToNow(r.createdAt, { addSuffix: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
