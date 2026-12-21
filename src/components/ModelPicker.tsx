"use client";

import { useMemo, useState } from "react";
import type { ProviderAvailability } from "@/lib/ai/keys";

export function ModelPicker({
  providers,
  defaultProviderId,
  defaultModelId,
  preferredTier,
}: {
  providers: ProviderAvailability[];
  defaultProviderId: string;
  defaultModelId?: string;
  preferredTier?: ("standard" | "light")[];
}) {
  const configured = providers.filter((p) => p.configured);
  const initialProvider =
    configured.find((p) => p.id === defaultProviderId)?.id ??
    configured[0]?.id ??
    providers[0]?.id ??
    "anthropic";

  const [providerId, setProviderId] = useState<string>(initialProvider);

  const models = useMemo(() => {
    const p = providers.find((x) => x.id === providerId);
    if (!p) return [];
    if (!preferredTier?.length) return p.models;
    const preferred = p.models.filter((m) => preferredTier.includes(m.tier));
    return preferred.length ? preferred : p.models;
  }, [providers, providerId, preferredTier]);

  const initialModel =
    (defaultModelId && models.some((m) => m.id === defaultModelId)
      ? defaultModelId
      : models[0]?.id) ?? "";

  const [modelId, setModelId] = useState(initialModel);

  const onProviderChange = (next: string) => {
    setProviderId(next);
    const p = providers.find((x) => x.id === next);
    const nextModels = p?.models ?? [];
    const preferred = preferredTier?.length
      ? nextModels.filter((m) => preferredTier.includes(m.tier))
      : nextModels;
    setModelId((preferred[0] ?? nextModels[0])?.id ?? "");
  };

  if (!configured.length) {
    return (
      <div className="rounded-md border border-amber-300/80 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        No AI API keys configured. Add{" "}
        <code className="text-xs">ANTHROPIC_API_KEY</code>,{" "}
        <code className="text-xs">OPENAI_API_KEY</code>,{" "}
        <code className="text-xs">GOOGLE_AI_API_KEY</code>,{" "}
        <code className="text-xs">DEEPSEEK_API_KEY</code>, or{" "}
        <code className="text-xs">XAI_API_KEY</code> in Vercel /{" "}
        <code className="text-xs">.env</code>, then redeploy. Runs will use an
        offline mock until then.
        <input type="hidden" name="providerId" value={initialProvider} />
        <input type="hidden" name="modelId" value={initialModel} />
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="providerId" className="label">
          AI provider
        </label>
        <select
          id="providerId"
          name="providerId"
          className="input"
          value={providerId}
          onChange={(e) => onProviderChange(e.target.value)}
        >
          {providers.map((p) => (
            <option key={p.id} value={p.id} disabled={!p.configured}>
              {p.name}
              {!p.configured ? " (no key)" : ""}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="modelId" className="label">
          Model
        </label>
        <select
          id="modelId"
          name="modelId"
          className="input"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
