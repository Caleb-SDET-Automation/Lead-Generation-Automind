"use client";

import { useActionState } from "react";
import { saveContextAction } from "@/app/actions/context";
import type { SaveContextState } from "@/lib/action-types";
import { SubmitButton } from "./SubmitButton";

export function ContextEditor({
  initialContent,
  version,
}: {
  initialContent: string;
  version: number;
}) {
  const [state, action] = useActionState<SaveContextState, FormData>(
    saveContextAction,
    null,
  );

  return (
    <form action={action} className="space-y-3" key={version}>
      <label htmlFor="context-content" className="label">
        Lead Gen Context (Markdown) · editing from v{version}
      </label>
      <textarea
        id="context-content"
        name="content"
        defaultValue={initialContent}
        rows={26}
        spellCheck
        className="input font-mono text-[0.82rem] leading-relaxed"
      />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingLabel="Saving...">Save as new version</SubmitButton>
        {state?.status === "success" ? (
          <span role="status" className="text-sm text-ok">
            Saved as v{state.version}.
          </span>
        ) : null}
      </div>
      {state?.status === "error" ? (
        <div role="alert" className="alert-error">
          {state.error}
        </div>
      ) : null}
    </form>
  );
}
