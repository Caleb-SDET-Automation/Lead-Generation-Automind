export const LEAD_STAGES = [
  "new",
  "contacted",
  "qualified",
  "booked",
  "won",
  "lost",
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const LEAD_STAGE_LABELS: Record<LeadStage, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  booked: "Booked",
  won: "Won",
  lost: "Lost",
};

/** Ordered funnel stages (lost is tracked separately). */
export const FUNNEL_STAGES = [
  "new",
  "contacted",
  "qualified",
  "booked",
  "won",
] as const satisfies readonly LeadStage[];

export function isLeadStage(s: string): s is LeadStage {
  return (LEAD_STAGES as readonly string[]).includes(s);
}

export function leadStageLabel(s: string): string {
  return isLeadStage(s) ? LEAD_STAGE_LABELS[s] : s;
}

/**
 * Minimal CSV parser: comma (or tab when pasted from a sheet) delimited,
 * double-quote escaping, quoted newlines. No external input is fetched.
 */
export function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  const pushCell = () => {
    row.push(cell);
    cell = "";
  };
  const pushRow = () => {
    pushCell();
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === delimiter) pushCell();
    else if (ch === "\n") pushRow();
    else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      pushRow();
    } else cell += ch;
  }
  pushCell();
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

export type LeadCsvRow = {
  line: number;
  name: string;
  company: string;
  title: string;
  source: string;
};

const HEADER_ALIASES: Record<string, keyof Omit<LeadCsvRow, "line">> = {
  name: "name",
  "full name": "name",
  company: "company",
  organization: "company",
  organisation: "company",
  title: "title",
  "job title": "title",
  role: "title",
  source: "source",
};

/** Parses pasted `name,company,title,source` rows. A header row is optional. */
export function parseLeadCsv(text: string): LeadCsvRow[] {
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed) return [];
  const firstLine = trimmed.split(/\r?\n/, 1)[0];
  const delimiter =
    firstLine.includes("\t") && !firstLine.includes(",") ? "\t" : ",";
  const records = parseCsv(trimmed, delimiter);
  if (records.length === 0) return [];

  const blank = (line: number): LeadCsvRow => ({
    line,
    name: "",
    company: "",
    title: "",
    source: "",
  });

  const headerCells = records[0].map((c) => c.trim().toLowerCase());
  if (headerCells.some((c) => HEADER_ALIASES[c] === "name")) {
    const mapped = headerCells.map((c) => HEADER_ALIASES[c]);
    return records.slice(1).map((cells, i) => {
      const out = blank(i + 2);
      mapped.forEach((field, idx) => {
        if (field) out[field] = (cells[idx] ?? "").trim();
      });
      return out;
    });
  }

  return records.map((cells, i) => ({
    line: i + 1,
    name: (cells[0] ?? "").trim(),
    company: (cells[1] ?? "").trim(),
    title: (cells[2] ?? "").trim(),
    source: (cells[3] ?? "").trim(),
  }));
}
