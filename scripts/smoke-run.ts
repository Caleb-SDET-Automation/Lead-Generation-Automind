import { executeSkillRun } from "../src/lib/runner";

async function main() {
  const result = await executeSkillRun({
    skillNumber: 8,
    inputs: {
      focusSegment: "B2B SaaS 20-100 employees",
      extraNotes: "Prioritize India-first buyers.",
    },
    userName: "smoke-test",
  });

  console.log("runId", result.run.id);
  console.log("draftId", result.draft.id);
  console.log("model", result.run.model);
  console.log("tokens", result.run.inputTokens, result.run.outputTokens);
  console.log("outputPreview:\n", result.run.output.slice(0, 500));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
