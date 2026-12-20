import { draftStatusClass } from "@/lib/format";
import { leadStageLabel } from "@/lib/leads";
import type { SkillWave } from "../../skills/catalog";

const BASE =
  "inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap";

const LEAD_CLASSES: Record<string, string> = {
  new: "bg-slate-100 text-slate-700",
  contacted: "bg-sky-100 text-sky-900",
  qualified: "bg-teal-100 text-teal-900",
  booked: "bg-emerald-100 text-emerald-900",
  won: "bg-emerald-600 text-white",
  lost: "bg-rose-100 text-rose-900",
};

const WAVE_CLASSES: Record<SkillWave, string> = {
  A: "bg-teal-100 text-teal-900",
  B: "bg-slate-100 text-slate-700",
  C: "bg-slate-50 text-slate-500 border border-slate-200",
};

type Props =
  | { kind: "draft"; value: string }
  | { kind: "lead"; value: string }
  | { kind: "wave"; value: SkillWave };

export function StatusBadge(props: Props) {
  if (props.kind === "draft") {
    return (
      <span className={`${BASE} ${draftStatusClass(props.value)}`}>
        {props.value}
      </span>
    );
  }
  if (props.kind === "lead") {
    return (
      <span
        className={`${BASE} ${LEAD_CLASSES[props.value] ?? "bg-slate-100 text-slate-700"}`}
      >
        {leadStageLabel(props.value)}
      </span>
    );
  }
  return (
    <span className={`${BASE} ${WAVE_CLASSES[props.value]}`}>
      Wave {props.value}
    </span>
  );
}
