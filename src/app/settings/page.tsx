import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { PageHeader } from "@/components/PageHeader";
import {
  listProviderAvailability,
  resolveDefaultProviderId,
} from "@/lib/ai/keys";

export default function SettingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SettingsBody />
    </Suspense>
  );
}

async function SettingsBody() {
  const providers = listProviderAvailability();
  const defaultId = resolveDefaultProviderId();
  const configured = providers.filter((p) => p.configured);

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI models"
        description="LeadDesk can call Claude, ChatGPT, Gemini, DeepSeek, and Grok. Add API keys as environment variables, then pick a provider and model on each skill run — similar to switching models in Cursor."
      />

      <section className="panel p-4">
        <h2 className="section-title">Status</h2>
        <p className="mt-2 text-sm text-muted">
          {configured.length
            ? `${configured.length} of ${providers.length} providers have keys. Default: ${providers.find((p) => p.id === defaultId)?.name ?? defaultId}.`
            : "No providers configured yet — skill runs will return an offline mock."}
        </p>
        <ul className="mt-4 divide-y divide-border">
          {providers.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-start justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted">
                  Models: {p.models.map((m) => m.label).join(" · ")}
                </p>
              </div>
              <span
                className={
                  p.configured
                    ? "rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-medium text-teal-900"
                    : "rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                }
              >
                {p.configured ? "Connected" : "No API key"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-4">
        <h2 className="section-title">How to connect keys</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li>
            Create keys at each vendor: Anthropic, OpenAI, Google AI Studio,
            DeepSeek, xAI.
          </li>
          <li>
            Add them in Vercel → Project → Environment Variables (Production +
            Preview), or in local <code className="text-xs">.env</code>:
          </li>
        </ol>
        <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs text-slate-100">
{`ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_AI_API_KEY=AIza...
DEEPSEEK_API_KEY=sk-...
XAI_API_KEY=xai-...
DEFAULT_AI_PROVIDER=anthropic`}
        </pre>
        <p className="mt-3 text-sm text-muted">
          Redeploy after changing Vercel env vars. You only need keys for the
          providers you want to use — leave the rest blank.
        </p>
      </section>
    </div>
  );
}
