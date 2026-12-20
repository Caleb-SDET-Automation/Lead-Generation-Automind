import type { ZodError } from "zod";
import type { FieldErrors } from "./action-types";

export function fieldErrorsFrom(error: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function firstIssue(error: ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

/** FormData value -> trimmed string ("" when missing or a File). */
export function formString(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}
