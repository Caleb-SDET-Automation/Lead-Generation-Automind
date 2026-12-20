import Link from "next/link";
import { format } from "date-fns";
import { Suspense } from "react";
import { updateDraftStatusAction } from "@/app/actions/drafts";
import { CopyForLinkedInButton } from "@/components/CopyForLinkedInButton";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import prisma from "@/lib/db";
import { DRAFT_STATUSES, draftStatusLabel, isDraftStatus } from "@/lib/format";
import { ensureDefaultWorkspace } from "@/lib/workspace";

export default function DraftsPage({ searchParams }: PageProps<"/drafts">) {
  return (
    <>
      <PageHeader
        title="Drafts"
        description="Every skill run creates a draft. A human reviews it, approves it, and pastes it into LinkedIn by hand."
      />
      <div className="notice mb-6" role="note">
        <strong>Human in the loop.</strong> LeadDesk has no LinkedIn send, post,
        or connect button and never will. Copy is only available once a draft is
        Approved. After you post it yourself, mark it Used.
      </div>
      <Suspense fallback={<Loading />}>
        <DraftList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function DraftList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const filter = raw && isDraftStatus(raw) ? raw : null;

  const workspace = await ensureDefaultWorkspace();
  const [drafts, groups] = await Promise.all([
    prisma.draft.findMany({
      where: { workspaceId: workspace.id, ...(filter ? { status: filter } : {}) },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.draft.groupBy({
      by: ["status"],
      where: { workspaceId: workspace.id },
      _count: { _all: true },
    }),
  ]);
  const counts = new Map(groups.map((g) => [g.status, g._count._all]));
  const total = groups.reduce((n, g) => n + g._count._all, 0);

  const tabs: { label: string; href: string; active: boolean; count: number }[] = [
    { label: "All", href: "/drafts", active: !filter, count: total },
    ...DRAFT_STATUSES.map((s) => ({
      label: s,
      href: `/drafts?status=${s}`,
      active: filter === s,
      count: counts.get(s) ?? 0,
    })),
  ];

  return (
    <div className="space-y-4">
      <nav aria-label="Filter drafts by status" className="flex flex-wrap gap-1">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              t.active
                ? "bg-brand-soft text-brand-strong"
                : "text-muted hover:bg-surface-muted"
            }`}
          >
            {t.label} <span className="tabular-nums opacity-70">{t.count}</span>
          </Link>
        ))}
      </nav>

      {drafts.length === 0 ? (
        <EmptyState title={filter ? `No ${filter} drafts` : "No drafts yet"}>
          Run a skill from the{" "}
          <Link href="/skills" className="link">skills list</Link> to create one.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {drafts.map((d) => (
            <li key={d.id} className="panel">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium">{d.title}</h2>
                    <StatusBadge kind="draft" value={d.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {draftStatusLabel(d.status)} · created{" "}
                    {format(d.createdAt, "d MMM yyyy, HH:mm")}
                    {d.approver && d.approvedAt
                      ? ` · approved by ${d.approver} ${format(d.approvedAt, "d MMM")}`
                      : ""}
                    {d.usedAt ? ` · used ${format(d.usedAt, "d MMM")}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {d.status === "Draft" ? (
                    <StatusForm id={d.id} status="Approved" label="Approve" primary />
                  ) : null}
                  {d.status === "Approved" ? (
                    <>
                      <StatusForm id={d.id} status="Used" label="Mark Used" primary />
                      <StatusForm id={d.id} status="Draft" label="Back to Draft" />
                    </>
                  ) : null}
                  <CopyForLinkedInButton text={d.text} status={d.status} />
                </div>
              </div>
              <details className="border-t border-border">
                <summary className="cursor-pointer px-4 py-2 text-sm text-muted">
                  Show text
                </summary>
                <div className="px-4 pb-4">
                  <Markdown source={d.text} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusForm({
  id,
  status,
  label,
  primary,
}: {
  id: string;
  status: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <form action={updateDraftStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={primary ? "btn btn-primary" : "btn"}>
        {label}
      </button>
    </form>
  );
}
