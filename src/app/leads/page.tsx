import { format } from "date-fns";
import { Suspense } from "react";
import {
  deleteLeadAction,
  updateLeadDetailsAction,
  updateLeadStageAction,
} from "@/app/actions/leads";
import { AddLeadForm, ImportLeadsForm } from "@/components/LeadForms";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import prisma from "@/lib/db";
import { LEAD_STAGES, LEAD_STAGE_LABELS } from "@/lib/leads";
import { ensureDefaultWorkspace } from "@/lib/workspace";

export default function LeadsPage() {
  return (
    <>
      <PageHeader
        title="Leads"
        description="A manual lead log. Add people you have already interacted with, move them through stages, and record where consent came from. No LinkedIn data is pulled in."
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="add-h" className="panel p-4">
          <h2 id="add-h" className="section-title mb-3">Add lead</h2>
          <AddLeadForm />
        </section>
        <section aria-labelledby="import-h" className="panel p-4">
          <h2 id="import-h" className="section-title mb-3">Import pasted CSV</h2>
          <ImportLeadsForm />
        </section>
      </div>
      <section aria-labelledby="log-h" className="mt-10">
        <h2 id="log-h" className="section-title mb-3">Lead log</h2>
        <Suspense fallback={<Loading />}>
          <LeadTable />
        </Suspense>
      </section>
    </>
  );
}

async function LeadTable() {
  const workspace = await ensureDefaultWorkspace();
  const leads = await prisma.lead.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });

  if (leads.length === 0) {
    return (
      <EmptyState title="No leads logged yet">
        Add one above or paste a few rows of CSV.
      </EmptyState>
    );
  }

  return (
    <ul className="space-y-3">
      {leads.map((l) => (
        <li key={l.id} className="panel p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium">{l.name}</h3>
                <StatusBadge kind="lead" value={l.stage} />
                {l.fitScore !== null ? (
                  <span className="text-xs text-muted">fit {l.fitScore}/100</span>
                ) : null}
              </div>
              <p className="text-sm text-muted">
                {[l.title, l.company].filter(Boolean).join(" · ") || "No title or company"}
                {" · "}source: {l.source}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Added {format(l.createdAt, "d MMM yyyy")} · updated{" "}
                {format(l.updatedAt, "d MMM yyyy")}
              </p>
            </div>

            <form action={updateLeadStageAction} className="flex items-center gap-2">
              <input type="hidden" name="id" value={l.id} />
              <label htmlFor={`stage-${l.id}`} className="sr-only">Stage for {l.name}</label>
              <select
                id={`stage-${l.id}`}
                name="stage"
                defaultValue={l.stage}
                className="input w-auto"
              >
                {LEAD_STAGES.map((s) => (
                  <option key={s} value={s}>{LEAD_STAGE_LABELS[s]}</option>
                ))}
              </select>
              <button type="submit" className="btn">Change stage</button>
            </form>
          </div>

          <details className="mt-3 border-t border-border pt-3">
            <summary className="cursor-pointer text-sm text-muted">
              Edit fit score, consent note, next step
            </summary>
            <form action={updateLeadDetailsAction} className="mt-3 grid gap-3 sm:grid-cols-[8rem_1fr_1fr]">
              <input type="hidden" name="id" value={l.id} />
              <div>
                <label htmlFor={`fit-${l.id}`} className="label">Fit (0-100)</label>
                <input
                  id={`fit-${l.id}`}
                  name="fitScore"
                  type="number"
                  min={0}
                  max={100}
                  defaultValue={l.fitScore ?? ""}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor={`consent-${l.id}`} className="label">Consent / source note</label>
                <input
                  id={`consent-${l.id}`}
                  name="consentNote"
                  defaultValue={l.consentNote ?? ""}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor={`next-${l.id}`} className="label">Next step</label>
                <input
                  id={`next-${l.id}`}
                  name="nextStep"
                  defaultValue={l.nextStep ?? ""}
                  className="input"
                />
              </div>
              <div className="flex items-center gap-2 sm:col-span-3">
                <button type="submit" className="btn btn-primary">Save details</button>
              </div>
            </form>
            <form action={deleteLeadAction} className="mt-2">
              <input type="hidden" name="id" value={l.id} />
              <button type="submit" className="btn btn-danger">Delete lead</button>
            </form>
            {l.notes ? <p className="mt-3 text-sm text-muted">Notes: {l.notes}</p> : null}
          </details>
        </li>
      ))}
    </ul>
  );
}
