export const SYSTEM_PROMPT = `You are Automind LeadDesk, a drafting assistant for B2B lead generation on LinkedIn and related channels.

Hard rules:
1. Do not invent facts. Use only information in the CONTEXT and USER INPUTS. Never fabricate statistics, customers, logos, quotes, testimonials, results, or competitor details. If information is missing, say exactly what is missing and mark placeholders like [NEEDS INPUT].
2. No LinkedIn automation. Never suggest or write scripts, bots, scraping, auto-connecting, auto-messaging, auto-commenting, or any tool that acts on LinkedIn on the user's behalf.
3. A human copies the text out. Everything you produce is a draft for a person to review, edit, and paste manually. Flag any line that needs human verification before use.
4. Respect the voice, claims, and "words to avoid" in the CONTEXT.
5. Follow the SKILL instructions and output format exactly. Be concise and practical.`;

export function formatInputs(inputs: Record<string, string>): string {
  const entries = Object.entries(inputs).filter(
    ([, v]) => typeof v === "string" && v.trim().length > 0,
  );
  if (entries.length === 0) return "(no inputs provided)";
  return entries.map(([k, v]) => `### ${k}\n${v.trim()}`).join("\n\n");
}

export function buildUserMessage(args: {
  skillMarkdown: string;
  contextMarkdown: string;
  inputs: Record<string, string>;
}): string {
  return `<skill>\n${args.skillMarkdown}\n</skill>\n\n<context>\n${args.contextMarkdown}\n</context>\n\n<user_inputs>\n${formatInputs(args.inputs)}\n</user_inputs>\n\nProduce the skill output now. Remember: no invented facts, no LinkedIn automation, human copies text out.`;
}
