"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { SaveContextState } from "@/lib/action-types";
import {
  ensureDefaultWorkspace,
  saveContextVersion,
} from "@/lib/workspace";
import { firstIssue, formString } from "@/lib/zod-utils";

const schema = z.object({
  content: z
    .string()
    .trim()
    .min(20, "Context looks empty. Add at least a few lines.")
    .max(60_000, "Context is too long (max 60,000 characters)."),
});

export async function saveContextAction(
  _prev: SaveContextState,
  formData: FormData,
): Promise<SaveContextState> {
  const parsed = schema.safeParse({ content: formString(formData, "content") });
  if (!parsed.success) {
    return { status: "error", error: firstIssue(parsed.error) };
  }

  const workspace = await ensureDefaultWorkspace();
  if (parsed.data.content === workspace.context.content.trim()) {
    return { status: "error", error: "No changes to save." };
  }

  const saved = await saveContextVersion(
    workspace.id,
    parsed.data.content + "\n",
    workspace.ownerName,
  );
  revalidatePath("/context");
  revalidatePath("/");
  return { status: "success", version: saved.version };
}
