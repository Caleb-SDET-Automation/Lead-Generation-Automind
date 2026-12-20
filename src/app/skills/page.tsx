import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { DEPARTMENTS, FIRST_WEEK_ROUTE, SKILLS } from "../../../skills/catalog";

export default function SkillsPage() {
  return (
    <>
      <PageHeader
        title="Skills"
        description={`${SKILLS.length} skills across ${DEPARTMENTS.length} departments. Wave A skills are fully written and ready for the first week; Wave B and C are structured stubs.`}
      />
      <div className="space-y-8">
        {DEPARTMENTS.map((dept) => {
          const skills = SKILLS.filter((s) => s.departmentId === dept.id);
          return (
            <section key={dept.id} aria-labelledby={`dept-${dept.id}`}>
              <h2 id={`dept-${dept.id}`} className="section-title">
                {dept.name}
                <span className="ml-2 font-normal normal-case tracking-normal">
                  #{dept.range[0]}-{dept.range[1]}
                </span>
              </h2>
              <ul className="panel mt-2 divide-y divide-border">
                {skills.map((s) => (
                  <li key={s.number}>
                    <Link
                      href={`/skills/${s.number}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-muted"
                    >
                      <span className="w-7 shrink-0 text-sm tabular-nums text-muted">
                        {String(s.number).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-medium">{s.name}</span>
                        {(FIRST_WEEK_ROUTE as readonly number[]).includes(s.number) ? (
                          <span className="ml-2 text-xs text-brand">first week</span>
                        ) : null}
                        <span className="block truncate text-sm text-muted">
                          {s.description}
                        </span>
                      </span>
                      <StatusBadge kind="wave" value={s.wave} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
