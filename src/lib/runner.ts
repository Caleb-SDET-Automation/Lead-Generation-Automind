import type { Draft, Run } from "@prisma/client";
import { prisma } from "./db";
import { runSkillAi } from "./ai/run";
import { loadSkillMarkdown } from "./skills";
import { ensureDefaultWorkspace } from "./workspace";

export class TokenCapError extends Error {
  constructor(
    public tokensUsed: number,
    public tokenCap: number,
  ) {
    super(
      `Token cap reached: ${tokensUsed.toLocaleString("en-US")} of ${tokenCap.toLocaleString("en-US")} tokens used (100%). Raise the workspace token cap to run more skills.`,
    );
    this.name = "TokenCapError";
  }
}

export type ExecuteSkillRunArgs = {
  skillNumber: number;
  inputs: Record<string, string>;
  userName?: string;
  providerId?: string;
  modelId?: string;
};

export async function executeSkillRun({
  skillNumber,
  inputs,
  userName = "operator",
  providerId,
  modelId,
}: ExecuteSkillRunArgs): Promise<{ run: Run; draft: Draft }> {
  const skill = loadSkillMarkdown(skillNumber);
  const workspace = await ensureDefaultWorkspace();

  if (workspace.tokenCap > 0 && workspace.tokensUsed >= workspace.tokenCap) {
    throw new TokenCapError(workspace.tokensUsed, workspace.tokenCap);
  }

  const result = await runSkillAi({
    skillMarkdown: skill.raw,
    contextMarkdown: workspace.context.content,
    inputs,
    modelTier: skill.meta.modelTier,
    providerId,
    modelId,
  });

  const used = result.inputTokens + result.outputTokens;

  return prisma.$transaction(async (tx) => {
    const run = await tx.run.create({
      data: {
        workspaceId: workspace.id,
        skillId: skill.meta.id,
        skillNumber: skill.meta.number,
        skillName: skill.meta.name,
        contextVersion: workspace.context.version,
        inputsJson: JSON.stringify(inputs),
        output: result.text,
        model: `${result.provider}:${result.model}`,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        userName,
      },
    });
    const draft = await tx.draft.create({
      data: {
        workspaceId: workspace.id,
        runId: run.id,
        title: `${String(skill.meta.number).padStart(2, "0")} ${skill.meta.name}`,
        text: result.text,
        status: "Draft",
      },
    });
    await tx.workspace.update({
      where: { id: workspace.id },
      data: { tokensUsed: { increment: used } },
    });
    return { run, draft };
  });
}
