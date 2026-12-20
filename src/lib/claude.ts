import Anthropic from "@anthropic-ai/sdk";
import type { SkillTier } from "../../skills/catalog";

export type ClaudeResult = {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
};

export type RunClaudeSkillArgs = {
  skillMarkdown: string;
  contextMarkdown: string;
  inputs: Record<string, string>;
  modelTier?: SkillTier;
};

export const SYSTEM_PROMPT = `You are Automind LeadDesk, a drafting assistant for B2B lead generation on LinkedIn and related channels.

Hard rules:
1. Do not invent facts. Use only information in the CONTEXT and USER INPUTS. Never fabricate statistics, customers, logos, quotes, testimonials, results, or competitor details. If information is missing, say exactly what is missing and mark placeholders like [NEEDS INPUT].
2. No LinkedIn automation. Never suggest or write scripts, bots, scraping, auto-connecting, auto-messaging, auto-commenting, or any tool that acts on LinkedIn on the user's behalf.
3. A human copies the text out. Everything you produce is a draft for a person to review, edit, and paste manually. Flag any line that needs human verification before use.
4. Respect the voice, claims, and "words to avoid" in the CONTEXT.
5. Follow the SKILL instructions and output format exactly. Be concise and practical.`;

export function getModel(tier: SkillTier = "standard"): string {
  return tier === "light"
    ? process.env.CLAUDE_MODEL_LIGHT || "claude-haiku-4-5"
    : process.env.CLAUDE_MODEL || "claude-sonnet-4-5";
}

export function hasApiKey(): boolean {
  const k = process.env.ANTHROPIC_API_KEY?.trim();
  return !!k && !/^(your|sk-ant-\.\.\.|changeme|xxx)/i.test(k);
}

export function formatInputs(inputs: Record<string, string>): string {
  const entries = Object.entries(inputs).filter(
    ([, v]) => typeof v === "string" && v.trim().length > 0,
  );
  if (entries.length === 0) return "(no inputs provided)";
  return entries.map(([k, v]) => `### ${k}\n${v.trim()}`).join("\n\n");
}

function buildUserMessage(a: RunClaudeSkillArgs): string {
  return `<skill>\n${a.skillMarkdown}\n</skill>\n\n<context>\n${a.contextMarkdown}\n</context>\n\n<user_inputs>\n${formatInputs(a.inputs)}\n</user_inputs>\n\nProduce the skill output now. Remember: no invented facts, no LinkedIn automation, human copies text out.`;
}

function estimateTokens(s: string): number {
  return Math.ceil(s.length / 4);
}

function offlineMock(a: RunClaudeSkillArgs, model: string): ClaudeResult {
  const skillName =
    /^name:\s*"?([^"\n]+)"?/m.exec(a.skillMarkdown)?.[1]?.trim() ??
    /^#\s+(.+)$/m.exec(a.skillMarkdown)?.[1]?.trim() ??
    "Skill";
  const company =
    /Name:\s*(.+)/.exec(a.contextMarkdown)?.[1]?.trim() ?? "your company";
  const provided = Object.entries(a.inputs).filter(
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

  const text = `> **OFFLINE MOCK** - ANTHROPIC_API_KEY is not set, so no model was called. This is a deterministic placeholder, not real AI output. Add a key to .env for real drafts.

## ${skillName} (draft for ${company})

### Inputs received
${inputLines}

### Suggested draft (placeholder)
1. **Opening:** Start from the buyer's own words in the context file, not a generic claim.
2. **Body:** Use one concrete, verifiable proof point from the Delivery proof section. [NEEDS INPUT: confirm the number before posting]
3. **Close:** One clear, low-pressure next step (e.g. invite a reply or a discovery call).

### Human checks before use
- Verify every fact against your own records; nothing here is generated from real data.
- Copy and paste manually. LeadDesk never posts, connects, or messages on LinkedIn.
- Remove any phrase listed under "Words to avoid" in the context.

_Mock model: ${model}_`;

  return {
    text,
    model: `offline-mock (${model})`,
    inputTokens: estimateTokens(buildUserMessage(a) + SYSTEM_PROMPT),
    outputTokens: estimateTokens(text),
  };
}

export async function runClaudeSkill(
  args: RunClaudeSkillArgs,
): Promise<ClaudeResult> {
  const model = getModel(args.modelTier);
  if (!hasApiKey()) return offlineMock(args, model);

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const response = await client.messages.create({
    model,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserMessage(args) }],
  });

  const text = response.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();

  return {
    text: text || "(Model returned no text.)",
    model: response.model ?? model,
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}
