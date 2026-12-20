export const DRAFT_STATUSES = ["Draft", "Approved", "Used"] as const;
export type DraftStatus = (typeof DRAFT_STATUSES)[number];

export const DRAFT_STATUS_LABELS: Record<DraftStatus, string> = {
  Draft: "Draft - needs review",
  Approved: "Approved - ready to copy",
  Used: "Used - posted by a human",
};

export const DRAFT_STATUS_CLASSES: Record<DraftStatus, string> = {
  Draft: "bg-amber-100 text-amber-900",
  Approved: "bg-emerald-100 text-emerald-900",
  Used: "bg-slate-200 text-slate-700",
};

export function isDraftStatus(s: string): s is DraftStatus {
  return (DRAFT_STATUSES as readonly string[]).includes(s);
}

export function draftStatusLabel(status: string): string {
  return isDraftStatus(status) ? DRAFT_STATUS_LABELS[status] : status;
}

export function draftStatusClass(status: string): string {
  return isDraftStatus(status)
    ? DRAFT_STATUS_CLASSES[status]
    : "bg-slate-100 text-slate-700";
}

export function formatTokens(n: number): string {
  return n.toLocaleString("en-US");
}
