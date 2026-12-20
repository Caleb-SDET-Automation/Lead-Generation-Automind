import fs from "node:fs";
import path from "node:path";
import type { Context, PrismaClient, Workspace } from "@prisma/client";
import { prisma as defaultPrisma } from "./db";

export const CONTEXT_FILE = path.join(
  process.cwd(),
  "context",
  "leadgen-context.md",
);

export type WorkspaceWithContext = Workspace & { context: Context };

function readDefaultContext(): string {
  try {
    return fs.readFileSync(CONTEXT_FILE, "utf8");
  } catch {
    return "# Lead Gen Context\n\n_(No context file found. Edit this in Context settings.)_\n";
  }
}

export async function getLatestContext(
  workspaceId: string,
  db: PrismaClient = defaultPrisma,
): Promise<Context | null> {
  return db.context.findFirst({
    where: { workspaceId },
    orderBy: { version: "desc" },
  });
}

export async function saveContextVersion(
  workspaceId: string,
  content: string,
  editedBy: string,
  db: PrismaClient = defaultPrisma,
): Promise<Context> {
  const latest = await getLatestContext(workspaceId, db);
  return db.context.create({
    data: {
      workspaceId,
      content,
      editedBy,
      version: (latest?.version ?? 0) + 1,
    },
  });
}

/**
 * Creates the default workspace (from WORKSPACE_NAME) when none exists and
 * seeds context version 1 from context/leadgen-context.md when no contexts exist.
 */
export async function ensureDefaultWorkspace(
  db: PrismaClient = defaultPrisma,
): Promise<WorkspaceWithContext> {
  let workspace = await db.workspace.findFirst({ orderBy: { createdAt: "asc" } });
  if (!workspace) {
    workspace = await db.workspace.create({
      data: { name: process.env.WORKSPACE_NAME?.trim() || "Automind Infotech" },
    });
  }

  let context = await getLatestContext(workspace.id, db);
  if (!context) {
    context = await db.context.create({
      data: {
        workspaceId: workspace.id,
        version: 1,
        content: readDefaultContext(),
        editedBy: "seed",
      },
    });
  }

  return { ...workspace, context };
}
