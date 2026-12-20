import { format } from "date-fns";
import { Suspense } from "react";
import { saveContextAction } from "@/app/actions/context";
import { ContextEditor } from "@/components/ContextEditor";
import { Loading } from "@/components/Loading";
import { PageHeader } from "@/components/PageHeader";
import { SubmitButton } from "@/components/SubmitButton";
import prisma from "@/lib/db";
import { ensureDefaultWorkspace } from "@/lib/workspace";

export default function ContextPage() {
  return (
    <>
      <PageHeader
        title="Lead Gen Context"
        description="Every skill reads this file. Each save creates a new version; runs record which version they used. Keep customer personal data out of it."
      />
      <Suspense fallback={<Loading />}>
        <ContextContent />
      </Suspense>
    </>
  );
}

async function ContextContent() {
  const workspace = await ensureDefaultWorkspace();
  const versions = await prisma.context.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { version: "desc" },
  });

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="edit-h">
        <h2 id="edit-h" className="sr-only">Edit context</h2>
        <ContextEditor
          initialContent={workspace.context.content}
          version={workspace.context.version}
        />
      </section>

      <aside aria-labelledby="hist-h">
        <h2 id="hist-h" className="section-title mb-3">Version history</h2>
        <ul className="panel divide-y divide-border">
          {versions.map((v) => (
            <li key={v.id}>
              <details>
                <summary className="cursor-pointer px-3 py-2 text-sm">
                  <span className="font-medium">v{v.version}</span>
                  {v.version === workspace.context.version ? (
                    <span className="ml-2 text-xs text-brand">current</span>
                  ) : null}
                  <span className="block text-xs text-muted">
                    {format(v.createdAt, "d MMM yyyy, HH:mm")} · {v.editedBy}
                  </span>
                </summary>
                <div className="border-t border-border px-3 py-3">
                  <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-xs text-muted">
                    {v.content}
                  </pre>
                  {v.version !== workspace.context.version ? (
                    <form action={restore} className="mt-3">
                      <input type="hidden" name="content" value={v.content} />
                      <SubmitButton className="btn" pendingLabel="Restoring...">
                        Restore as new version
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

async function restore(formData: FormData): Promise<void> {
  "use server";
  const result = await saveContextAction(null, formData);
  if (result?.status === "error") throw new Error(result.error);
}
