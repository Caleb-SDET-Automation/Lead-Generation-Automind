import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Suspense } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Markdown } from "@/components/Markdown";
import { SkillForm } from "@/components/SkillForm";
import { StatusBadge } from "@/components/StatusBadge";
import {
  listProviderAvailability,
  resolveDefaultProviderId,
} from "@/lib/ai/keys";
import prisma from "@/lib/db";
import { formatTokens } from "@/lib/format";
import { ensureDefaultWorkspace } from "@/lib/workspace";
import { getSkill } from "../../../../skills/catalog";

export default function SkillDetailPage({ params }: PageProps<"/skills/[number]">) {
  return (
    <Suspense fallback={<Loading />}>
      <SkillDetail params={params} />
    </Suspense>
  );
}

async function SkillDetail({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const n = Number(number);
  const skill = Number.isInteger(n) ? getSkill(n) : undefined;
  if (!skill) notFound();

  const workspace = await ensureDefaultWorkspace();
  const runs = await prisma.run.findMany({
    where: { workspaceId: workspace.id, skillNumber: skill.number },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  return (
    <div className="space-y-8">
      <div>
        <Link href="/skills" className="link text-sm">All skills</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="page-title">
            {String(skill.number).padStart(2, "0")} {skill.name}
          </h1>
          <StatusBadge kind="wave" value={skill.wave} />
        </div>
        <p className="page-sub">{skill.description}</p>
        <p className="mt-2 text-xs text-muted">
          {skill.department} · {skill.frequency} · {skill.modelTier} model tier ·
          reads Lead Gen Context v{workspace.context.version}
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="run-h">
          <h2 id="run-h" className="section-title mb-3">Run</h2>
          <SkillForm
            skill={skill}
            providers={listProviderAvailability()}
            defaultProviderId={resolveDefaultProviderId()}
          />
        </section>

        <aside aria-labelledby="last-h">
          <h2 id="last-h" className="section-title mb-3">Last outputs</h2>
          {runs.length === 0 ? (
            <EmptyState title="No runs for this skill yet" />
          ) : (
            <ul className="space-y-2">
              {runs.map((r) => (
                <li key={r.id} className="panel">
                  <details>
                    <summary className="cursor-pointer px-3 py-2 text-sm">
                      <span className="font-medium">
                        {formatDistanceToNow(r.createdAt, { addSuffix: true })}
                      </span>
                      <span className="block text-xs text-muted">
                        {r.model} · {formatTokens(r.inputTokens + r.outputTokens)} tokens · ctx v{r.contextVersion}
                      </span>
                    </summary>
                    <div className="border-t border-border px-3 py-3">
                      <Markdown source={r.output} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
