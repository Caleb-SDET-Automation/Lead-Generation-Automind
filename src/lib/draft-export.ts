import type { DraftStatus } from "./format";

/**
 * Human-in-the-loop gate: text may only be copied out for LinkedIn once a
 * human has approved it. There is no send/post integration anywhere.
 */
export function canCopyForLinkedIn(status: string): boolean {
  return status === ("Approved" satisfies DraftStatus) || status === ("Used" satisfies DraftStatus);
}

/** Strips common markdown so the text pastes cleanly into LinkedIn. */
export function toLinkedInPlainText(markdown: string): string {
  return markdown
    .replace(/^>.*OFFLINE MOCK.*$/gim, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/(?<!\*)\*(?!\s)(.+?)\*(?!\*)/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
