import "dotenv/config";
import { ensureDefaultWorkspace } from "../src/lib/workspace";
import { prisma } from "../src/lib/db";

async function main() {
  const ws = await ensureDefaultWorkspace();
  console.log(
    `Workspace "${ws.name}" (${ws.id}) ready; context v${ws.context.version}.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
