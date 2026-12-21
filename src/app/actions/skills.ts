"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSkill } from "../../../skills/catalog";
import type { RunSkillState } from "@/lib/action-types";
import { redactEmailsAndPhones } from "@/lib/redact";
import { executeSkillRun, TokenCapError } from "@/lib/runner";
import { fieldErrorsFrom, firstIssue, formString } from "@/lib/zod-utils";

const MAX_FIELD_CHARS = 20_000;

export async function runSkillAction(
  _prev: RunSkillState,
  formData: FormData,
): Promise<RunSkillState> {
  const parsedNumber = z.coerce
    .number()
    .int()
    .min(1)
    .max(84)
    .safeParse(formString(formData, "skillNumber"));
  if (!parsedNumber.success) {
    return { status: "error", error: "Unknown skill." };
  }
  const skill = getSkill(parsedNumber.data);
  if (!skill) return { status: "error", error: "Unknown skill." };

  const shape: Record<string, z.ZodType<string>> = {};
  for (const f of skill.formFields) {
    let base = z
      .string()
      .trim()
      .max(MAX_FIELD_CHARS, `${f.label} is too long (max ${MAX_FIELD_CHARS} characters).`);
    if (f.type === "number") {
      base = base.refine((v) => v === "" || Number.isFinite(Number(v)), {
        message: `${f.label} must be a number.`,
      });
    }
    shape[f.name] = f.required
      ? base.refine((v) => v.length > 0, { message: `${f.label} is required.` })
      : base;
  }

  const raw: Record<string, string> = {};
  for (const f of skill.formFields) raw[f.name] = formString(formData, f.name);

  const parsed = z.object(shape).safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      error: firstIssue(parsed.error),
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const redact = formString(formData, "redact") === "on";
  const inputs: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    inputs[k] = redact ? redactEmailsAndPhones(v) : v;
  }

  const providerId = formString(formData, "providerId") || undefined;
  const modelId = formString(formData, "modelId") || undefined;

  try {
    const { run, draft } = await executeSkillRun({
      skillNumber: skill.number,
      inputs,
      providerId,
      modelId,
    });
    revalidatePath("/");
    revalidatePath("/drafts");
    revalidatePath(`/skills/${skill.number}`);
    return {
      status: "success",
      runId: run.id,
      draftId: draft.id,
      output: run.output,
      model: run.model,
      inputTokens: run.inputTokens,
      outputTokens: run.outputTokens,
      redacted: redact,
    };
  } catch (err) {
    if (err instanceof TokenCapError) {
      return { status: "error", error: err.message };
    }
    const message = err instanceof Error ? err.message : "Run failed.";
    return { status: "error", error: `Run failed: ${message}` };
  }
}
