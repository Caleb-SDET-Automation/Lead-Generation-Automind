export type AiProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "deepseek"
  | "xai";

export type AiModelOption = {
  id: string;
  label: string;
  tier: "standard" | "light";
};

export type AiProviderDef = {
  id: AiProviderId;
  name: string;
  shortName: string;
  envKeys: string[];
  /** OpenAI-compatible base URL when not Anthropic/native Gemini */
  openaiBaseUrl?: string;
  models: AiModelOption[];
};

export const AI_PROVIDERS: AiProviderDef[] = [
  {
    id: "anthropic",
    name: "Claude (Anthropic)",
    shortName: "Claude",
    envKeys: ["ANTHROPIC_API_KEY"],
    models: [
      { id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5", tier: "standard" },
      { id: "claude-opus-4-5", label: "Claude Opus 4.5", tier: "standard" },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5", tier: "light" },
    ],
  },
  {
    id: "openai",
    name: "ChatGPT (OpenAI)",
    shortName: "ChatGPT",
    envKeys: ["OPENAI_API_KEY"],
    models: [
      { id: "gpt-4.1", label: "GPT-4.1", tier: "standard" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini", tier: "light" },
      { id: "gpt-4o", label: "GPT-4o", tier: "standard" },
      { id: "o4-mini", label: "o4-mini", tier: "light" },
    ],
  },
  {
    id: "google",
    name: "Gemini (Google)",
    shortName: "Gemini",
    envKeys: ["GOOGLE_AI_API_KEY", "GEMINI_API_KEY"],
    openaiBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    models: [
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", tier: "standard" },
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", tier: "light" },
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash", tier: "light" },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    shortName: "DeepSeek",
    envKeys: ["DEEPSEEK_API_KEY"],
    openaiBaseUrl: "https://api.deepseek.com",
    models: [
      { id: "deepseek-chat", label: "DeepSeek Chat (V3)", tier: "standard" },
      { id: "deepseek-reasoner", label: "DeepSeek Reasoner (R1)", tier: "standard" },
    ],
  },
  {
    id: "xai",
    name: "Grok (xAI)",
    shortName: "Grok",
    envKeys: ["XAI_API_KEY"],
    openaiBaseUrl: "https://api.x.ai/v1",
    models: [
      { id: "grok-3", label: "Grok 3", tier: "standard" },
      { id: "grok-3-mini", label: "Grok 3 Mini", tier: "light" },
      { id: "grok-2-latest", label: "Grok 2", tier: "standard" },
    ],
  },
];

export function getProvider(id: string): AiProviderDef | undefined {
  return AI_PROVIDERS.find((p) => p.id === id);
}

export function findModel(
  providerId: string,
  modelId: string,
): AiModelOption | undefined {
  return getProvider(providerId)?.models.find((m) => m.id === modelId);
}

export function defaultModelFor(
  provider: AiProviderDef,
  tier: "standard" | "light" = "standard",
): AiModelOption {
  return (
    provider.models.find((m) => m.tier === tier) ??
    provider.models[0]!
  );
}
