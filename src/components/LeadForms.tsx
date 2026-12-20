"use client";

import { useActionState, useEffect, useRef } from "react";
import { createLeadAction, importLeadsAction } from "@/app/actions/leads";
import type { CreateLeadState, ImportLeadsState } from "@/lib/action-types";
import { LEAD_STAGES, LEAD_STAGE_LABELS } from "@/lib/leads";
import { SubmitButton } from "./SubmitButton";

export function AddLeadForm() {
  const [state, action] = useActionState<CreateLeadState, FormData>(
    createLeadAction,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.status === "success") formRef.current?.reset();
  }, [state]);
  const fe = state?.status === "error" ? state.fieldErrors : undefined;

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="lead-name" className="label">
          Name <span className="text-danger">*</span>
        </label>
        <input id="lead-name" name="name" required className="input" />
        {fe?.name ? <p className="mt-1 text-xs text-danger">{fe.name}</p> : null}
      </div>
      <div>
        <label htmlFor="lead-company" className="label">Company</label>
        <input id="lead-company" name="company" className="input" />
      </div>
      <div>
        <label htmlFor="lead-title" className="label">Title</label>
        <input id="lead-title" name="title" className="input" />
      </div>
      <div>
        <label htmlFor="lead-source" className="label">Source</label>
        <input
          id="lead-source"
          name="source"
          className="input"
          placeholder="e.g. post comment, event, referral"
        />
      </div>
      <div>
        <label htmlFor="lead-stage" className="label">Stage</label>
        <select id="lead-stage" name="stage" defaultValue="new" className="input">
          {LEAD_STAGES.map((s) => (
            <option key={s} value={s}>{LEAD_STAGE_LABELS[s]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="lead-fit" className="label">Fit score (0-100)</label>
        <input
          id="lead-fit"
          name="fitScore"
          type="number"
          min={0}
          max={100}
          step={1}
          className="input"
        />
        {fe?.fitScore ? <p className="mt-1 text-xs text-danger">{fe.fitScore}</p> : null}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="lead-consent" className="label">Consent / source note</label>
        <input
          id="lead-consent"
          name="consentNote"
          className="input"
          placeholder="How did this person reach you? e.g. replied to my post, asked for the checklist"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="lead-notes" className="label">Notes</label>
        <textarea id="lead-notes" name="notes" rows={2} className="input" />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <SubmitButton pendingLabel="Adding...">Add lead</SubmitButton>
        {state?.status === "success" ? (
          <span role="status" className="text-sm text-ok">Added {state.name}.</span>
        ) : null}
        {state?.status === "error" ? (
          <span role="alert" className="text-sm text-danger">{state.error}</span>
        ) : null}
      </div>
    </form>
  );
}

export function ImportLeadsForm() {
  const [state, action] = useActionState<ImportLeadsState, FormData>(
    importLeadsAction,
    null,
  );

  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="lead-csv" className="label">
          Paste CSV: name,company,title,source
        </label>
        <textarea
          id="lead-csv"
          name="csv"
          rows={6}
          className="input font-mono text-[0.82rem]"
          placeholder={"name,company,title,source\nPriya Nair,Northwind Ops,COO,event list\nSam Cole,Fieldstone,Head of Growth,referral"}
        />
        <p className="mt-1 text-xs text-muted">
          Header row optional. Comma or tab separated. Max 500 rows. Duplicates
          (same name and company) are skipped. Paste only; nothing is fetched
          from LinkedIn.
        </p>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="confirm" className="mt-1 accent-teal-700" />
        <span>
          I have a legitimate basis to store these contacts and will review
          consent before any outreach.
        </span>
      </label>
      <div className="flex items-center gap-3">
        <SubmitButton pendingLabel="Importing...">Import leads</SubmitButton>
      </div>
      {state?.status === "error" ? (
        <div role="alert" className="alert-error">{state.error}</div>
      ) : null}
      {state?.status === "success" ? (
        <div role="status" className="alert-ok">
          Imported {state.imported} lead{state.imported === 1 ? "" : "s"}
          {state.skippedDuplicates ? `, skipped ${state.skippedDuplicates} duplicate(s)` : ""}
          {state.invalid.length ? `, ${state.invalid.length} invalid row(s)` : ""}.
          {state.invalid.length ? (
            <ul className="mt-1 list-disc pl-5">
              {state.invalid.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
