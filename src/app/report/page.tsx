import Link from "next/link";
import {
  addMonths,
  endOfMonth,
  format,
  isValid,
  parse,
  startOfMonth,
} from "date-fns";
import { io } from "next/cache";
import { Suspense } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import prisma from "@/lib/db";
import { formatTokens } from "@/lib/format";
import {
  FUNNEL_STAGES,
  LEAD_STAGES,
  LEAD_STAGE_LABELS,
} from "@/lib/leads";
import { ensureDefaultWorkspace } from "@/lib/workspace";

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <>
      <PageHeader
        title="Monthly report"
        description="Funnel numbers computed from the lead log, stage history, post stats, and run usage. Nothing here is estimated by a model."
      />
      <Suspense fallback={<Loading />}>
        <ReportContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ReportContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await io();
  const sp = await searchParams;
  const rawMonth = Array.isArray(sp.month) ? sp.month[0] : sp.month;
  const now = new Date();
  const parsedMonth = rawMonth ? parse(rawMonth, "yyyy-MM", now) : now;
  const base = isValid(parsedMonth) ? parsedMonth : now;
  const from = startOfMonth(base);
  const to = endOfMonth(base);
  const range = { gte: from, lte: to };
  const prev = format(addMonths(from, -1), "yyyy-MM");
  const next = format(addMonths(from, 1), "yyyy-MM");

  const workspace = await ensureDefaultWorkspace();
  const wid = workspace.id;

  const [postStats, leadsCreated, events, runs, approved, stageGroups] =
    await Promise.all([
      prisma.postStat.findMany({ where: { workspaceId: wid, date: range } }),
      prisma.lead.count({ where: { workspaceId: wid, createdAt: range } }),
      prisma.stageEvent.findMany({
        where: { workspaceId: wid, createdAt: range },
        select: { leadId: true, toStage: true },
      }),
      prisma.run.aggregate({
        where: { workspaceId: wid, createdAt: range },
        _sum: { inputTokens: true, outputTokens: true },
        _count: { _all: true },
      }),
      prisma.draft.findMany({
        where: {
          workspaceId: wid,
          status: { in: ["Approved", "Used"] },
          approvedAt: range,
        },
        orderBy: { approvedAt: "desc" },
        take: 10,
      }),
      prisma.lead.groupBy({
        by: ["stage"],
        where: { workspaceId: wid },
        _count: { _all: true },
      }),
    ]);

  // Funnel: a lead counts toward every stage up to the furthest one it
  // reached this month (so skipping a stage doesn't break the funnel).
  const rank = new Map<string, number>(FUNNEL_STAGES.map((s, i) => [s, i]));
  const furthest = new Map<string, number>();
  const lostLeads = new Set<string>();
  for (const e of events) {
    if (e.toStage === "lost") {
      lostLeads.add(e.leadId);
      continue;
    }
    const r = rank.get(e.toStage);
    if (r === undefined) continue;
    furthest.set(e.leadId, Math.max(furthest.get(e.leadId) ?? -1, r));
  }
  const funnel = FUNNEL_STAGES.map((stage, i) => ({
    stage,
    count: [...furthest.values()].filter((r) => r >= i).length,
  }));
  const booked = funnel.find((f) => f.stage === "booked")?.count ?? 0;

  const posts = {
    count: postStats.length,
    impressions: postStats.reduce((n, p) => n + p.impressions, 0),
    reactions: postStats.reduce((n, p) => n + p.reactions, 0),
    comments: postStats.reduce((n, p) => n + p.comments, 0),
    leads: postStats.reduce((n, p) => n + p.leadsAttributed, 0),
  };

  const tokens = (runs._sum.inputTokens ?? 0) + (runs._sum.outputTokens ?? 0);
  const stageCounts = new Map(stageGroups.map((g) => [g.stage, g._count._all]));
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count));

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Link href={`/report?month=${prev}`} className="btn" aria-label="Previous month">
          Prev
        </Link>
        <h2 className="min-w-36 text-center text-lg font-semibold">
          {format(from, "MMMM yyyy")}
        </h2>
        <Link href={`/report?month=${next}`} className="btn" aria-label="Next month">
          Next
        </Link>
      </div>

      <section aria-labelledby="funnel-h">
        <h2 id="funnel-h" className="section-title">Funnel (leads moving this month)</h2>
        <div className="panel mt-3 p-4">
          <ul className="space-y-2.5">
            {funnel.map((f) => (
              <li key={f.stage} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                <span>{LEAD_STAGE_LABELS[f.stage]}</span>
                <div className="h-3 rounded bg-surface-muted">
                  <div
                    className="h-3 rounded bg-brand"
                    style={{ width: `${(f.count / maxFunnel) * 100}%` }}
                  />
                </div>
                <span className="text-right font-medium tabular-nums">{f.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            {leadsCreated} lead{leadsCreated === 1 ? "" : "s"} logged this month ·{" "}
            {lostLeads.size} marked lost · counts are leads that reached each
            stage (or beyond) during the month.
          </p>
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="booked-h">
          <h2 id="booked-h" className="section-title">Booked and cost proxy</h2>
          <dl className="panel mt-3 divide-y divide-border text-sm">
            <Row label="Booked calls" value={String(booked)} strong />
            <Row label="Skill runs" value={String(runs._count._all)} />
            <Row label="Tokens used (in + out)" value={formatTokens(tokens)} />
            <Row
              label="Tokens per booked call"
              value={booked > 0 ? formatTokens(Math.round(tokens / booked)) : "n/a (no bookings)"}
            />
          </dl>
          <p className="mt-2 text-xs text-muted">
            Tokens are a proxy for spend; convert with your provider&apos;s
            current pricing.
          </p>
        </section>

        <section aria-labelledby="posts-h">
          <h2 id="posts-h" className="section-title">Posts</h2>
          {posts.count === 0 ? (
            <div className="mt-3">
              <EmptyState title="No post stats for this month">
                Post stats are optional and read from the PostStat table. Add
                rows by hand (for example in Prisma Studio) from your own
                LinkedIn analytics.
              </EmptyState>
            </div>
          ) : (
            <dl className="panel mt-3 divide-y divide-border text-sm">
              <Row label="Posts tracked" value={String(posts.count)} />
              <Row label="Impressions" value={formatTokens(posts.impressions)} />
              <Row label="Reactions" value={formatTokens(posts.reactions)} />
              <Row label="Comments" value={formatTokens(posts.comments)} />
              <Row label="Leads attributed" value={String(posts.leads)} />
            </dl>
          )}
        </section>
      </div>

      <section aria-labelledby="pipeline-h">
        <h2 id="pipeline-h" className="section-title">Pipeline right now (all time)</h2>
        <div className="panel mt-3 grid grid-cols-3 divide-x divide-y divide-border sm:grid-cols-6 sm:divide-y-0">
          {LEAD_STAGES.map((s) => (
            <div key={s} className="px-4 py-3">
              <div className="text-2xl font-semibold tabular-nums">{stageCounts.get(s) ?? 0}</div>
              <div className="mt-1 text-xs text-muted">{LEAD_STAGE_LABELS[s]}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="approved-h">
        <h2 id="approved-h" className="section-title">Recent approved drafts</h2>
        <div className="mt-3">
          {approved.length === 0 ? (
            <EmptyState title="No drafts approved this month" />
          ) : (
            <ul className="panel divide-y divide-border">
              {approved.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <span className="min-w-0 truncate font-medium">{d.title}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    <StatusBadge kind="draft" value={d.status} />
                    <span className="text-xs text-muted">
                      {d.approvedAt ? format(d.approvedAt, "d MMM") : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-lg font-semibold" : "font-medium"}`}>{value}</dd>
    </div>
  );
}
