export type FieldErrors = Record<string, string>;

export type RunSkillState =
  | null
  | { status: "error"; error: string; fieldErrors?: FieldErrors }
  | {
      status: "success";
      runId: string;
      draftId: string;
      output: string;
      model: string;
      inputTokens: number;
      outputTokens: number;
      redacted: boolean;
    };

export type SaveContextState =
  | null
  | { status: "error"; error: string }
  | { status: "success"; version: number };

export type CreateLeadState =
  | null
  | { status: "error"; error: string; fieldErrors?: FieldErrors }
  | { status: "success"; name: string };

export type ImportLeadsState =
  | null
  | { status: "error"; error: string }
  | {
      status: "success";
      imported: number;
      skippedDuplicates: number;
      invalid: string[];
    };
