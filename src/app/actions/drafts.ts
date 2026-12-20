"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/db";
import { DRAFT_STATUSES } from "@/lib/format";
import { ensureDefaultWorkspace } from "@/lib/workspace";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(DRAFT_STATUSES),
});

/** Allowed human-review transitions. Used is terminal. */
const TRANSITIONS: Record<string, readonly string[]> = {
  Draft: ["Approved"],
  Approved: ["Used", "Draft"],
  Used: [],
};

export async function updateDraftStatusAction(formData: FormData): Promise<void> {
  const parsed = schema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) throw new Error("Invalid draft update.");

  const workspace = await ensureDefaultWorkspace();
  const draft = await prisma.draft.findFirst({
    where: { id: parsed.data.id, workspaceId: workspace.id },
  });
  if (!draft) throw new Error("Draft not found.");

  const next = parsed.data.status;
  if (!(TRANSITIONS[draft.status] ?? []).includes(next)) {
    throw new Error(`Cannot move a ${draft.status} draft to ${next}.`);
  }

  const now = new Date();
  await prisma.draft.update({
    where: { id: draft.id },
    data:
      next === "Approved"
        ? { status: next, approver: workspace.ownerName, approvedAt: now }
        : next === "Used"
          ? { status: next, usedAt: now }
          : { status: next, approver: null, approvedAt: null },
  });

  revalidatePath("/drafts");
  revalidatePath("/report");
  revalidatePath("/");
}
