import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import type { SkillTier } from "../../../skills/catalog";
import {
  AI_PROVIDERS,
  defaultModelFor,
  findModel,
  getProvider,
  type AiProviderId,
} from "./catalog";
import {
  anyProviderConfigured,
  isProviderConfigured,
  providerApiKey,
  resolveDefaultProviderId,
} from "./keys";
import { SYSTEM_PROMPT, buildUserMessage, formatInputs } from "./prompt";

export type AiRunResult = {
  text: string;
  model: string;
  provider: AiProviderId | "offline";
  inputTokens: number;
  outputTokens: number;
};

export type RunSkillAiArgs = {
  skillMarkdown: string;
  contextMarkdown: string;
  inputs: Record<string, string>;
  modelTier?: SkillTier;
  providerId?: string;
  modelId?: string;
};

function estimateTokens(s: string): number {
  return Math.ceil(s.length / 4);
}

function pickProviderAndModel(args: RunSkillAiArgs): {
  providerId: AiProviderId;
  modelId: string;
} {
  const tier = args.modelTier ?? "standard";
  let providerId = (args.providerId?.trim() ||
    resolveDefaultProviderId()) as AiProviderId;

  if (!getProvider(providerId) || !isProviderConfigured(providerId)) {
    providerId = resolveDefaultProviderId();
  }

  const provider = getProvider(providerId)!;
  let modelId = args.modelId?.trim() || "";
  if (!modelId || !findModel(providerId, modelId)) {
    const envModel =
      tier === "light"
        ? process.env.AI_MODEL_LIGHT?.trim()
        : process.env.AI_MODEL?.trim();
    if (envModel && findModel(providerId, envModel)) {
      modelId = envModel;
    } else if (providerId === "anthropic") {
      modelId =
        tier === "light"
          ? process.env.CLAUDE_MODEL_LIGHT?.trim() || "claude-haiku-4-5"
          : process.env.CLAUDE_MODEL?.trim() || "claude-sonnet-4-5";
      if (!findModel(providerId, modelId)) {
        modelId = defaultModelFor(provider, tier).id;
      }
    } else {
      modelId = defaultModelFor(provider, tier).id;
    }
  }

  return { providerId, modelId };
}

function offlineMock(args: RunSkillAiArgs, model: string): AiRunResult {
  const skillName =
    /^name:\s*"?([^"\n]+)"?/m.exec(args.skillMarkdown)?.[1]?.trim() ??
    /^#\s+(.+)$/m.exec(args.skillMarkdown)?.[1]?.trim() ??
    "Skill";
  const company =
    /Name:\s*(.+)/.exec(args.contextMarkdown)?.[1]?.trim() ?? "your company";
  const provided = Object.entries(args.inputs).filter(
    ([, v]) => typeof v === "string" && v.trim(),
  );
  const inputLines = provided.length
    ? provided
        .map(([k, v]) => {
          const one = v.trim().replace(/\s+/g, " ");
          return `- **${k}:** ${one.length > 160 ? one.slice(0, 157) + "..." : one}`;
        })
        .join("\n")
    : "- (no inputs provided)";

  const configured = AI_PROVIDERS.filter((p) =>
    isProviderConfigured(p.id),
  ).map((p) => p.shortName);

  const text = `> **OFFLINE MOCK** — No AI provider API key is configured, so no model was called. Add one or more keys in Vercel / \`.env\`: ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_AI_API_KEY, DEEPSEEK_API_KEY, XAI_API_KEY.

## ${skillName} (draft for ${company})

### Inputs received
${inputLines}

### Suggested draft (placeholder)
1. **Opening:** Start from the buyer's own words in the context file, not a generic claim.
2. **Body:** Use one concrete, verifiable proof point from the Delivery proof section. [NEEDS INPUT: confirm the number before posting]
3. **Close:** One clear, low-pressure next step (e.g. invite a reply or book via your Cal.diy link).

### Human checks before use
- Verify every fact against your own records; nothing here is generated from real data.
- Copy and paste manually. LeadDesk never posts, connects, or messages on LinkedIn.
- Remove any phrase listed under "Words to avoid" in the context.

_Configured providers: ${configured.length ? configured.join(", ") : "none"} · Mock model: ${model}_`;

  return {
    text,
    model: `offline-mock (${model})`,
    provider: "offline",
    inputTokens: estimateTokens(
      buildUserMessage(args) + SYSTEM_PROMPT,
    ),
    outputTokens: estimateTokens(text),
  };
}

async function runAnthropic(
  modelId: string,
  userMessage: string,
): Promise<AiRunResult> {
  const apiKey = providerApiKey("anthropic")!;
  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model: modelId,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });
  const text = response.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  return {
    text: text || "(Model returned no text.)",
    model: response.model ?? modelId,
    provider: "anthropic",
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}

async function runOpenAiCompatible(
  providerId: AiProviderId,
  modelId: string,
  userMessage: string,
): Promise<AiRunResult> {
  const def = getProvider(providerId)!;
  const apiKey = providerApiKey(providerId)!;
  const client = new OpenAI({
    apiKey,
    baseURL: def.openaiBaseUrl,
  });
  const response = await client.chat.completions.create({
    model: modelId,
    max_tokens: 4096,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
  });
  const text = response.choices[0]?.message?.content?.trim() || "";
  return {
    text: text || "(Model returned no text.)",
    model: response.model ?? modelId,
    provider: providerId,
    inputTokens: response.usage?.prompt_tokens ?? 0,
    outputTokens: response.usage?.completion_tokens ?? 0,
  };
}

async function runGeminiNative(
  modelId: string,
  userMessage: string,
): Promise<AiRunResult> {
  const apiKey = providerApiKey("google")!;
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelId,
    systemInstruction: SYSTEM_PROMPT,
  });
  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: userMessage }] }],
    generationConfig: { maxOutputTokens: 4096 },
  });
  const text = result.response.text()?.trim() || "";
  const usage = result.response.usageMetadata;
  return {
    text: text || "(Model returned no text.)",
    model: modelId,
    provider: "google",
    inputTokens: usage?.promptTokenCount ?? estimateTokens(userMessage),
    outputTokens: usage?.candidatesTokenCount ?? estimateTokens(text),
  };
}

export async function runSkillAi(args: RunSkillAiArgs): Promise<AiRunResult> {
  const { providerId, modelId } = pickProviderAndModel(args);

  if (!anyProviderConfigured() || !isProviderConfigured(providerId)) {
    return offlineMock(args, modelId);
  }

  const userMessage = buildUserMessage(args);

  if (providerId === "anthropic") {
    return runAnthropic(modelId, userMessage);
  }

  if (providerId === "google") {
    // Prefer OpenAI-compatible Gemini endpoint; fall back to native SDK.
    try {
      return await runOpenAiCompatible("google", modelId, userMessage);
    } catch {
      return runGeminiNative(modelId, userMessage);
    }
  }

  return runOpenAiCompatible(providerId, modelId, userMessage);
}

/** @deprecated Use runSkillAi — kept for older imports */
export async function runClaudeSkill(
  args: Omit<RunSkillAiArgs, "providerId" | "modelId">,
): Promise<AiRunResult> {
  return runSkillAi({ ...args, providerId: "anthropic" });
}

export { formatInputs, SYSTEM_PROMPT };
