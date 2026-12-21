import { AI_PROVIDERS, type AiProviderId } from "./catalog";

function looksLikePlaceholder(value: string): boolean {
  return /^(your|sk-ant-\.\.\.|changeme|xxx|sk-\.\.\.|AIza\.\.\.)/i.test(value);
}

export function readEnvKey(names: string[]): string | null {
  for (const name of names) {
    const v = process.env[name]?.trim();
    if (v && !looksLikePlaceholder(v)) return v;
  }
  return null;
}

export function providerApiKey(providerId: AiProviderId): string | null {
  const def = AI_PROVIDERS.find((p) => p.id === providerId);
  if (!def) return null;
  return readEnvKey(def.envKeys);
}

export function isProviderConfigured(providerId: AiProviderId): boolean {
  return !!providerApiKey(providerId);
}

export type ProviderAvailability = {
  id: AiProviderId;
  name: string;
  shortName: string;
  configured: boolean;
  models: { id: string; label: string; tier: "standard" | "light" }[];
};

/** Safe for the client — never includes key values. */
export function listProviderAvailability(): ProviderAvailability[] {
  return AI_PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    shortName: p.shortName,
    configured: isProviderConfigured(p.id),
    models: p.models.map((m) => ({
      id: m.id,
      label: m.label,
      tier: m.tier,
    })),
  }));
}

export function anyProviderConfigured(): boolean {
  return AI_PROVIDERS.some((p) => isProviderConfigured(p.id));
}

export function resolveDefaultProviderId(): AiProviderId {
  const fromEnv = process.env.DEFAULT_AI_PROVIDER?.trim().toLowerCase();
  if (fromEnv && AI_PROVIDERS.some((p) => p.id === fromEnv && isProviderConfigured(p.id as AiProviderId))) {
    return fromEnv as AiProviderId;
  }
  const first = AI_PROVIDERS.find((p) => isProviderConfigured(p.id));
  return first?.id ?? "anthropic";
}
