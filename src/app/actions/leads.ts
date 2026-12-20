"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { CreateLeadState, ImportLeadsState } from "@/lib/action-types";
import prisma from "@/lib/db";
import { LEAD_STAGES, parseLeadCsv } from "@/lib/leads";
import { ensureDefaultWorkspace } from "@/lib/workspace";
import { fieldErrorsFrom, firstIssue, formString } from "@/lib/zod-utils";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Max ${max} characters.`)
    .transform((v) => (v === "" ? null : v));

const optionalScore = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === "") return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > 100) {
      ctx.addIssue({ code: "custom", message: "Fit score must be a whole number from 0 to 100." });
      return z.NEVER;
    }
    return n;
  });

const createLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(200),
  company: optionalText(200),
  title: optionalText(200),
  source: z
    .string()
    .trim()
    .max(200)
    .transform((v) => v || "manual"),
  fitScore: optionalScore,
  stage: z.enum(LEAD_STAGES),
  consentNote: optionalText(1000),
  notes: optionalText(2000),
});

function revalidateLeadViews() {
  revalidatePath("/leads");
  revalidatePath("/report");
  revalidatePath("/");
}

export async function createLeadAction(
  _prev: CreateLeadState,
  formData: FormData,
): Promise<CreateLeadState> {
  const parsed = createLeadSchema.safeParse({
    name: formString(formData, "name"),
    company: formString(formData, "company"),
    title: formString(formData, "title"),
    source: formString(formData, "source"),
    fitScore: formString(formData, "fitScore"),
    stage: formString(formData, "stage") || "new",
    consentNote: formString(formData, "consentNote"),
    notes: formString(formData, "notes"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      error: firstIssue(parsed.error),
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const workspace = await ensureDefaultWorkspace();
  const d = parsed.data;
  await prisma.lead.create({
    data: {
      workspaceId: workspace.id,
      name: d.name,
      company: d.company,
      title: d.title,
      source: d.source,
      fitScore: d.fitScore,
      stage: d.stage,
      consentNote: d.consentNote,
      notes: d.notes,
      owner: workspace.ownerName,
      stageEvents: {
        create: {
          workspaceId: workspace.id,
          fromStage: "none",
          toStage: d.stage,
          note: "Lead created",
        },
      },
    },
  });
  revalidateLeadViews();
  return { status: "success", name: d.name };
}

const stageSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(LEAD_STAGES),
  note: optionalText(500),
});

export async function updateLeadStageAction(formData: FormData): Promise<void> {
  const parsed = stageSchema.safeParse({
    id: formData.get("id"),
    stage: formData.get("stage"),
    note: formString(formData, "note"),
  });
  if (!parsed.success) throw new Error("Invalid stage update.");

  const workspace = await ensureDefaultWorkspace();
  const lead = await prisma.lead.findFirst({
    where: { id: parsed.data.id, workspaceId: workspace.id },
  });
  if (!lead) throw new Error("Lead not found.");
  if (lead.stage === parsed.data.stage) return;

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: lead.id },
      data: { stage: parsed.data.stage },
    }),
    prisma.stageEvent.create({
      data: {
        workspaceId: workspace.id,
        leadId: lead.id,
        fromStage: lead.stage,
        toStage: parsed.data.stage,
        note: parsed.data.note,
      },
    }),
  ]);
  revalidateLeadViews();
}

const detailsSchema = z.object({
  id: z.string().min(1),
  fitScore: optionalScore,
  consentNote: optionalText(1000),
  nextStep: optionalText(500),
});

export async function updateLeadDetailsAction(formData: FormData): Promise<void> {
  const parsed = detailsSchema.safeParse({
    id: formData.get("id"),
    fitScore: formString(formData, "fitScore"),
    consentNote: formString(formData, "consentNote"),
    nextStep: formString(formData, "nextStep"),
  });
  if (!parsed.success) throw new Error(firstIssue(parsed.error));

  const workspace = await ensureDefaultWorkspace();
  const result = await prisma.lead.updateMany({
    where: { id: parsed.data.id, workspaceId: workspace.id },
    data: {
      fitScore: parsed.data.fitScore,
      consentNote: parsed.data.consentNote,
      nextStep: parsed.data.nextStep,
    },
  });
  if (result.count === 0) throw new Error("Lead not found.");
  revalidateLeadViews();
}

export async function deleteLeadAction(formData: FormData): Promise<void> {
  const id = z.string().min(1).safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid lead.");
  const workspace = await ensureDefaultWorkspace();
  await prisma.lead.deleteMany({
    where: { id: id.data, workspaceId: workspace.id },
  });
  revalidateLeadViews();
}

const MAX_IMPORT_ROWS = 500;
const importRowSchema = z.object({
  name: z.string().trim().min(1, "missing name").max(200),
  company: optionalText(200),
  title: optionalText(200),
  source: z
    .string()
    .trim()
    .max(200)
    .transform((v) => v || "csv-import"),
});

export async function importLeadsAction(
  _prev: ImportLeadsState,
  formData: FormData,
): Promise<ImportLeadsState> {
  if (formString(formData, "confirm") !== "on") {
    return {
      status: "error",
      error:
        "Confirm that you have a legitimate basis to store these contacts before importing.",
    };
  }
  const csv = formString(formData, "csv");
  if (csv.length > 200_000) {
    return { status: "error", error: "Paste is too large (max 200 KB)." };
  }
  const rows = parseLeadCsv(csv);
  if (rows.length === 0) {
    return { status: "error", error: "Paste at least one row: name,company,title,source" };
  }
  if (rows.length > MAX_IMPORT_ROWS) {
    return { status: "error", error: `Too many rows (max ${MAX_IMPORT_ROWS} per import).` };
  }

  const workspace = await ensureDefaultWorkspace();
  const existing = await prisma.lead.findMany({
    where: { workspaceId: workspace.id },
    select: { name: true, company: true },
  });
  const seen = new Set(
    existing.map((l) => `${l.name}|${l.company ?? ""}`.toLowerCase()),
  );

  const invalid: string[] = [];
  let skippedDuplicates = 0;
  const valid: z.infer<typeof importRowSchema>[] = [];

  for (const row of rows) {
    const parsed = importRowSchema.safeParse(row);
    if (!parsed.success) {
      invalid.push(`Row ${row.line}: ${firstIssue(parsed.error)}`);
      continue;
    }
    const key = `${parsed.data.name}|${parsed.data.company ?? ""}`.toLowerCase();
    if (seen.has(key)) {
      skippedDuplicates++;
      continue;
    }
    seen.add(key);
    valid.push(parsed.data);
  }

  if (valid.length > 0) {
    await prisma.$transaction(
      valid.map((d) =>
        prisma.lead.create({
          data: {
            workspaceId: workspace.id,
            name: d.name,
            company: d.company,
            title: d.title,
            source: d.source,
            owner: workspace.ownerName,
            consentNote: "Imported from pasted CSV. Confirm consent/source before outreach.",
            stageEvents: {
              create: {
                workspaceId: workspace.id,
                fromStage: "none",
                toStage: "new",
                note: "CSV import",
              },
            },
          },
        }),
      ),
    );
    revalidateLeadViews();
  }

  return {
    status: "success",
    imported: valid.length,
    skippedDuplicates,
    invalid: invalid.slice(0, 20),
  };
}
