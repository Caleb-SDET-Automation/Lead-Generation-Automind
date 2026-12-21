/**
 * Sync context/leadgen-context.md into the default workspace as a new version.
 * Usage: npx tsx scripts/sync-context.ts
 * Loads DATABASE_URL from .env.local or .env.
 */
import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.join(process.cwd(), ".env.local") });
config({ path: path.join(process.cwd(), ".env") });

if (process.env.POSTGRES_PRISMA_URL) {
  process.env.DATABASE_URL = process.env.POSTGRES_PRISMA_URL;
}

async function main() {
  const { saveContextVersion, ensureDefaultWorkspace } = await import(
    "../src/lib/workspace"
  );
  const { prisma } = await import("../src/lib/db");

  const file = path.join(process.cwd(), "context", "leadgen-context.md");
  const content = fs.readFileSync(file, "utf8");
  const ws = await ensureDefaultWorkspace();
  const saved = await saveContextVersion(
    ws.id,
    content,
    "company-docs-import",
  );
  console.log(
    `Synced context → workspace ${saved.workspaceId}, version ${saved.version} (${content.length} chars)`,
  );
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
