import fs from "node:fs";
import path from "node:path";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/PageHeader";

const POLICY_PATH = path.join(process.cwd(), "docs", "ai-use-policy.md");

// Read once at module load; the file is part of the repo, not request data.
const policy = fs.existsSync(POLICY_PATH)
  ? fs.readFileSync(POLICY_PATH, "utf8").replace(/^#\s.*\r?\n/, "")
  : "# AI Use Policy\n\n_docs/ai-use-policy.md is missing._";

export default function PolicyPage() {
  return (
    <>
      <PageHeader
        title="AI use policy"
        description="Rendered from docs/ai-use-policy.md. Edit the file to change it."
      />
      <div className="panel p-6">
        <Markdown source={policy} />
      </div>
    </>
  );
}
