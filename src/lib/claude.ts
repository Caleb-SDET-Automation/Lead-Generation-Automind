/**
 * Back-compat shim. Prefer `@/lib/ai` for new code.
 */
export {
  runClaudeSkill,
  runSkillAi,
  SYSTEM_PROMPT,
  formatInputs,
  type AiRunResult as ClaudeResult,
  type RunSkillAiArgs as RunClaudeSkillArgs,
} from "./ai/run";

import { defaultModelFor, getProvider } from "./ai/catalog";
import { anyProviderConfigured, resolveDefaultProviderId } from "./ai/keys";

export function hasApiKey(): boolean {
  return anyProviderConfigured();
}

export function getModel(tier: "standard" | "light" = "standard"): string {
  const provider = getProvider(resolveDefaultProviderId())!;
  return defaultModelFor(provider, tier).id;
}
