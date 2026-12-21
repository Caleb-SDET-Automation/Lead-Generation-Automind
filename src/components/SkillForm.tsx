"use client";

import Link from "next/link";
import { useActionState } from "react";
import { runSkillAction } from "@/app/actions/skills";
import { formatTokens } from "@/lib/format";
import type { RunSkillState } from "@/lib/action-types";
import type { ProviderAvailability } from "@/lib/ai/keys";
import type { SkillMeta } from "../../skills/catalog";
import { Markdown } from "./Markdown";
import { ModelPicker } from "./ModelPicker";
import { SubmitButton } from "./SubmitButton";

export function SkillForm({
  skill,
  providers,
  defaultProviderId,
}: {
  skill: SkillMeta;
  providers: ProviderAvailability[];
  defaultProviderId: string;
}) {
  const [state, action] = useActionState<RunSkillState, FormData>(
    runSkillAction,
    null,
  );
  const fieldErrors = state?.status === "error" ? state.fieldErrors : undefined;

  return (
    <div className="space-y-6">
      <form action={action} className="space-y-4">
        <input type="hidden" name="skillNumber" value={skill.number} />

        <ModelPicker
          providers={providers}
          defaultProviderId={defaultProviderId}
          preferredTier={
            skill.modelTier === "light" ? ["light", "standard"] : ["standard", "light"]
          }
        />

        {skill.formFields.map((f) => {
          const err = fieldErrors?.[f.name];
          const id = `field-${f.name}`;
          return (
            <div key={f.name}>
              <label htmlFor={id} className="label">
                {f.label}
                {f.required ? <span className="text-danger"> *</span> : null}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  id={id}
                  name={f.name}
                  rows={5}
                  className="input"
                  placeholder={f.placeholder}
                  aria-invalid={err ? true : undefined}
                />
              ) : (
                <input
                  id={id}
                  name={f.name}
                  type={f.type === "number" ? "number" : "text"}
                  className="input max-w-xs"
                  placeholder={f.placeholder}
                  aria-invalid={err ? true : undefined}
                />
              )}
              {err ? <p className="mt-1 text-xs text-danger">{err}</p> : null}
            </div>
          );
        })}

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="redact" className="mt-1 accent-teal-700" />
          <span>
            Redact emails and phone numbers from my inputs before the run
            <span className="block text-xs text-muted">
              Context file text is sent as saved. Keep personal data out of it.
            </span>
          </span>
        </label>

        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Running skill...">Run skill</SubmitButton>
          <span className="text-xs text-muted">
            Output is saved as a Draft. Nothing is sent anywhere.
          </span>
        </div>
      </form>

      {state?.status === "error" ? (
        <div role="alert" className="alert-error">
          {state.error}
        </div>
      ) : null}

      {state?.status === "success" ? (
        <section aria-live="polite" className="panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="font-semibold">Result</h2>
            <p className="text-xs text-muted">
              {state.model} · {formatTokens(state.inputTokens)} in /{" "}
              {formatTokens(state.outputTokens)} out
              {state.redacted ? " · inputs redacted" : ""}
            </p>
          </div>
          <div className="mt-3">
            <Markdown source={state.output} />
          </div>
          <p className="mt-4 text-sm text-muted">
            Saved as a draft.{" "}
            <Link href="/drafts?status=Draft" className="link">
              Review and approve in Drafts
            </Link>{" "}
            before copying anything out.
          </p>
        </section>
      ) : null}
    </div>
  );
}
